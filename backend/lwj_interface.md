<!-- 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-19 | 大模型：Tencent Hunyuan Hy -->
# 接口变更记录

> 本文件只追加，不覆盖已有内容。每次创建或修改接口后追加：接口路径 | HTTP 方法 | 请求参数（含示例） | 响应格式（含 JSON 示例） | 修改时间。

## 2026-11-19 新增接口

- 接口路径：`/api/health`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/health`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "服务正常",
    "data": { "lwj_database": true }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 修改接口

- 接口路径：`/api/health`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/health`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": { "lwj_database": true }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 新增接口

- 接口路径：`/api/database/defaults`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/database/defaults`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_user": "root",
      "lwj_password": "******",
      "lwj_host": "localhost",
      "lwj_name": "lwj_db"
    }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 新增接口

- 接口路径：`/api/database/connect`
- HTTP 方法：POST
- 请求参数：JSON（示例：`{ "lwj_user": "root", "lwj_password": "******" }`）
- 响应格式（成功）：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": { "lwj_connected": true }
  }
  ```
  响应格式（失败）：
  ```json
  {
    "code": 1,
    "msg": "数据库连接失败：Access denied for user 'xxx'",
    "data": { "lwj_connected": false }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 新增接口

- 接口路径：`/api/news`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/news`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_total": 9,
      "lwj_list": [
        {
          "lwj_id": 1,
          "lwj_title": "大模型代码生成在软件开发中的实践",
          "lwj_category": "人工智能",
          "lwj_summary": "介绍大模型辅助编码的典型流程。",
          "lwj_source": "技术观察",
          "lwj_publish_time": "2026-11-18T01:30:00.000Z",
          "lwj_link": "https://example.com/news/20261118-ai-code"
        }
      ]
    }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 新增接口

- 接口路径：`/api/gallery`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/gallery`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_total": 8,
      "lwj_list": [
        {
          "lwj_id": 1,
          "lwj_title": "神经网络可视化入门",
          "lwj_category": "人工智能",
          "lwj_description": "用节点与连线的形式理解神经网络的数据流动。",
          "lwj_image": "images/lwj_gallery_01.png",
          "lwj_source": "AI 实验室",
          "lwj_publish_time": "2026-11-18T02:00:00.000Z"
        }
      ]
    }
  }
  ```
- 修改时间：2026-11-19

## 2026-11-19 新增接口

- 接口路径：`/api/news/:lwj_id`
- HTTP 方法：GET
- 请求参数：路径参数 `lwj_id`（示例：`GET http://localhost:8030/api/news/1`）
- 响应格式（成功）：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_news": {
        "lwj_id": 1,
        "lwj_title": "大模型代码生成在软件开发中的实践",
        "lwj_category": "人工智能",
        "lwj_summary": "介绍大模型辅助编码的典型流程。",
        "lwj_source": "技术观察",
        "lwj_publish_time": "2026-11-18T01:30:00.000Z",
        "lwj_link": "news-detail.html?id=1"
      }
    }
  }
  ```
  响应格式（失败）：
  ```json
  { "code": 1, "msg": "未找到该新闻", "data": {} }
  ```
- 修改时间：2026-11-19

## 2026-11-25 新增接口 —— AI 聊天（硅基流动）

- 接口路径：`/api/ai/chat`
- HTTP 方法：POST
- 请求参数：JSON
  ```json
  // 方式 A：完整消息历史（多轮对话）
  {
    "lwj_messages": [
      { "role": "system", "content": "你是友好的中文 AI 助手" },
      { "role": "user", "content": "什么是 Node.js？" },
      { "role": "assistant", "content": "Node.js 是运行在浏览器外的 JS 运行时..." },
      { "role": "user", "content": "它和 Express 有什么关系？" }
    ]
  }

  // 方式 B：单条用户输入（内部自动补 system prompt）
  { "lwj_user_input": "什么是 Node.js？" }
  ```
- 响应格式（成功）：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_reply": "Node.js 是一个基于 Chrome V8 引擎的 JavaScript 运行时...",
      "lwj_model": "deepseek-ai/DeepSeek-V3"
    }
  }
  ```
  响应格式（失败）：
  ```json
  {
    "code": 1,
    "msg": "AI 服务暂不可用：API key 无效或余额不足",
    "data": {}
  }
  ```
- 修改时间：2026-11-25

- 接口路径：`/api/ai/info`
- HTTP 方法：GET
- 请求参数：无（示例：`GET http://localhost:8030/api/ai/info`）
- 响应格式：
  ```json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "model": "deepseek-ai/DeepSeek-V3",
      "apiKeyConfigured": true
    }
  }
  ```
- 修改时间：2026-11-25

## 2026-11-30 新增接口（视频生成）

- 接口路径：`/api/ai/video-submit`
- HTTP 方法：POST
- 请求参数（JSON）：
  `json
  {
    "lwj_topic": "农村赶海挖螃蟹，快手风格",
    "lwj_prompt": "",
    "lwj_duration": 5,
    "lwj_ratio": "9:16",
    "lwj_resolution": "480p"
  }
  `
  | 字段 | 类型 | 必填 | 说明 |
  |---|---|---|---|
  | lwj_topic | string | 是（和lwj_prompt二选一） | 视频主题，会自动补全为完整prompt |
  | lwj_prompt | string | 是（和lwj_topic二选一） | 完整视频描述prompt |
  | lwj_duration | number | 否 | 时长（秒），默认5，可选10 |
  | lwj_ratio | string | 否 | 比例，默认9:16（快手竖屏），可选16:9 |
  | lwj_resolution | string | 否 | 清晰度，默认480p，可选720p/1080p |
- 响应格式（成功）：
  `json
  {
    "code": 0,
    "msg": "任务已提交",
    "data": {
      "lwj_request_id": "o0k5uhnsg58g",
      "lwj_model": "MiniMaxAI/MiniMax-H3",
      "lwj_prompt": "Aerial shot of beautiful tropical beach..."
    }
  }
  `
- 响应格式（失败）：
  `json
  { "code": 1, "msg": "视频提交失败：错误信息", "data": {} }
  `
- 修改时间：2026-11-30

---

- 接口路径：`/api/ai/video-status`
- HTTP 方法：POST
- 请求参数（JSON）：
  `json
  { "lwj_request_id": "o0k5uhnsg58g" }
  `
  | 字段 | 类型 | 必填 | 说明 |
  |---|---|---|---|
  | lwj_request_id | string | 是 | video-submit 返回的任务 ID |
- 响应格式（四种状态）：
  `json
  {
    "code": 0,
    "msg": "ok",
    "data": {
      "lwj_status": "Succeed",
      "lwj_video_url": "https://s3.siliconflow.cn/temporary/...mp4?X-Amz-...",
      "lwj_cover_url": "",
      "lwj_inference_seconds": null,
      "lwj_request_id": "o0k5uhnsg58g"
    }
  }
  `
  **四种 lwj_status 值**：
  - `InQueue` — 排队中
  - `InProgress` — 生成中（平均 15-90 秒）
  - `Succeed` — 成功，lwj_video_url 有值
  - `Failed` — 失败
- 修改时间：2026-11-30
