# -*- coding: utf-8 -*-
# ============================================================
# 项目：快手 APP 移动端网站（高级网页设计 I 三级项目）
# 作者：24001011030 李汶静
# 时间：2026-12-12
# 文件：services/ai.py  大模型代理服务（智谱 AI · GLM-4-Flash）
# 说明：
#   1. 密钥只从环境变量读取，前端永远不接触密钥；
#   2. 使用标准库 urllib 调用，无需新增第三方依赖；
#   3. 每个 IP 每小时限额调用，避免公开站点被恶意刷额度；
#   4. 返回内容包含品牌、真实模型名、耗时、token 用量，
#      便于课程截图证明「调用成功 + 品牌 + 模型」。
# ============================================================

import json
import threading
import time
import urllib.error
import urllib.request

from config import (AI_API_KEY, AI_BRAND, AI_ENDPOINT, AI_MODEL,
                    AI_RATE_LIMIT, AI_TIMEOUT)
from services.errors import ServiceError

_hits = {}
_hits_lock = threading.Lock()


def status():
    """前端用它判断是否已接入真实模型（不返回密钥）。"""
    return {'enabled': bool(AI_API_KEY), 'brand': AI_BRAND, 'model': AI_MODEL}


def _check_rate(ip):
    now = time.time()
    with _hits_lock:
        record = _hits.get(ip)
        if not record or now - record['start'] > 3600:
            _hits[ip] = {'start': now, 'count': 1}
            return
        if record['count'] >= AI_RATE_LIMIT:
            raise ServiceError(1010, 'AI 调用过于频繁，请稍后再试')
        record['count'] += 1


def _read_messages(body):
    messages = body.get('messages')
    if not isinstance(messages, list) or not messages:
        raise ServiceError(400, '缺少对话内容')
    cleaned = []
    for item in messages[:6]:
        if not isinstance(item, dict):
            continue
        role = str(item.get('role') or 'user')
        content = str(item.get('content') or '').strip()
        if role not in ('system', 'user', 'assistant') or not content:
            continue
        cleaned.append({'role': role, 'content': content[:4000]})
    if not cleaned:
        raise ServiceError(400, '对话内容为空')
    return cleaned


def chat(body, ip='unknown'):
    """转发到智谱开放平台，返回模型回复与调用证据。"""
    if not AI_API_KEY:
        raise ServiceError(1008, '服务端未配置大模型密钥')

    _check_rate(ip)
    messages = _read_messages(body)
    try:
        temperature = float(body.get('temperature', 0.7))
    except (TypeError, ValueError):
        temperature = 0.7
    temperature = min(max(temperature, 0.0), 1.0)

    payload = json.dumps({
        'model': AI_MODEL,
        'temperature': temperature,
        'messages': messages,
    }, ensure_ascii=False).encode('utf-8')

    request = urllib.request.Request(AI_ENDPOINT, data=payload, method='POST')
    request.add_header('Content-Type', 'application/json')
    request.add_header('Authorization', 'Bearer ' + AI_API_KEY)

    started = time.time()
    try:
        with urllib.request.urlopen(request, timeout=AI_TIMEOUT) as response:
            data = json.loads(response.read().decode('utf-8'))
    except urllib.error.HTTPError as err:
        detail = ''
        try:
            detail = json.loads(err.read().decode('utf-8')).get('error', {}).get('message', '')
        except (ValueError, AttributeError):
            detail = ''
        raise ServiceError(1009, '大模型调用失败：' + (detail or ('HTTP %s' % err.code)))
    except urllib.error.URLError as err:
        raise ServiceError(1009, '大模型网络不可达：' + str(err.reason))
    except TimeoutError:
        raise ServiceError(1009, '大模型响应超时')
    except ValueError:
        raise ServiceError(1009, '大模型返回格式异常')

    choice = (data.get('choices') or [{}])[0]
    text = ((choice.get('message') or {}).get('content') or '').strip()
    if not text:
        raise ServiceError(1009, '大模型返回内容为空')

    return {
        'text': text,
        'brand': AI_BRAND,
        'model': data.get('model') or AI_MODEL,
        'requestId': data.get('id') or data.get('request_id') or '',
        'usage': data.get('usage') or None,
        'ms': int((time.time() - started) * 1000),
    }
