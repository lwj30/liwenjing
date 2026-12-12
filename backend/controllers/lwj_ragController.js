/*
 * 姓名：李汶静 | 学号：24001011030 | 时间：2026-11-25 | 大模型：Tencent Hunyuan Hy
 * 功能：RAG 知识库 —— TXT/MD 文件上传、内存检索、基于知识库的问答
 *       控制台会打印"发送给大模型的数据"和"接收自大模型的数据"
 */
const lwj_fs = require('fs');
const lwj_path = require('path');
const lwj_multer = require('multer');
const lwj_aiModel = require('../models/lwj_aiModel');

// ========== 知识库存储 ==========
// 内存中维护： [{ id, name, chunks: [string], uploadedAt }]
const lwj_knowledgeBases = [];

// ========== 文件上传 ==========
const lwj_uploadDir = lwj_path.join(__dirname, '..', 'uploads', 'knowledge');
if (!lwj_fs.existsSync(lwj_uploadDir)) {
  lwj_fs.mkdirSync(lwj_uploadDir, { recursive: true });
}
const lwj_storage = lwj_multer.diskStorage({
  destination: function (lwj_req, lwj_file, lwj_cb) { lwj_cb(null, lwj_uploadDir); },
  filename: function (lwj_req, lwj_file, lwj_cb) {
    const lwj_safeName = lwj_file.originalname.replace(/[^\w.\-\u4e00-\u9fa5]/g, '_');
    lwj_cb(null, Date.now() + '_' + lwj_safeName);
  }
});
const lwj_upload = lwj_multer({
  storage: lwj_storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (lwj_req, lwj_file, lwj_cb) {
    const lwj_ok = /\.(txt|md|csv|json)$/i.test(lwj_file.originalname);
    lwj_cb(lwj_ok ? null : new Error('仅支持 .txt / .md / .csv / .json 文件'), lwj_ok);
  }
});

// ========== 工具：文本分块 ==========
function lwj_chunkText(lwj_text, lwj_chunkSize) {
  lwj_chunkSize = lwj_chunkSize || 500;
  const lwj_lines = lwj_text.split(/\r?\n/);
  const lwj_chunks = [];
  let lwj_current = '';
  for (const lwj_line of lwj_lines) {
    if ((lwj_current + '\n' + lwj_line).length > lwj_chunkSize && lwj_current) {
      lwj_chunks.push(lwj_current.trim());
      lwj_current = lwj_line;
    } else {
      lwj_current = lwj_current ? (lwj_current + '\n' + lwj_line) : lwj_line;
    }
  }
  if (lwj_current.trim()) lwj_chunks.push(lwj_current.trim());
  return lwj_chunks;
}

// ========== 工具：关键词检索（简单 TF 匹配） ==========
// 同义词扩展词典（让检索更智能）
const lwj_SYNONYMS = {
  '项目': ['内容', '介绍', '详情', '简介'],
  '内容': ['项目', '介绍', '功能'],
  '介绍': ['项目', '内容', '详情'],
  '谁': ['作者', '姓名', '负责人', '学号'],
  '作者': ['谁', '姓名', '学号'],
  '姓名': ['作者', '谁'],
  '学号': ['作者', '谁', '编号'],
  '技术': ['栈', '框架', '实现'],
  '栈': ['技术', '框架'],
  '框架': ['技术', '栈'],
  '端口': ['网址', '地址', 'URL'],
  '地址': ['端口', '网址'],
  '后端': ['服务器', 'API', '接口'],
  '前端': ['页面', 'UI', '界面'],
  'AI': ['人工智能', '智能', '大模型'],
  '聊天': ['对话', '交互'],
  '客服': ['问答', '服务'],
  '知识': ['文档', '内容', '信息'],
  '如何': ['怎么', '怎样', '方法'],
  '怎么': ['如何', '怎样'],
  '什么': ['哪种', '哪些'],
  '哪些': ['什么'],
  'GitHub': ['代码', '仓库', '开源'],
  '代码': ['GitHub', '仓库']
};

function lwj_searchChunks(lwj_query, lwj_chunks, lwj_topK) {
  lwj_topK = lwj_topK || 3;
  // 1. 分词
  const lwj_rawWords = lwj_query.toLowerCase().split(/[\s，。？！,.;:!?的了是请问一下知道告诉我]/).filter(function (w) { return w.length >= 1; });
  // 2. 扩展同义词
  const lwj_expanded = new Set(lwj_rawWords);
  lwj_rawWords.forEach(function (w) {
    if (lwj_SYNONYMS[w]) {
      lwj_SYNONYMS[w].forEach(function (s) { lwj_expanded.add(s); });
    }
    // 反向：如果某个同义词的 key 包含这个词
    Object.keys(lwj_SYNONYMS).forEach(function (k) {
      if (lwj_SYNONYMS[k].indexOf(w) !== -1) lwj_expanded.add(k);
    });
  });
  const lwj_words = Array.from(lwj_expanded).filter(function (w) { return w.length >= 1; });

  const lwj_scored = lwj_chunks.map(function (lwj_chunk) {
    const lwj_lower = lwj_chunk.toLowerCase();
    let lwj_score = 0;
    lwj_words.forEach(function (lwj_w) {
      if (lwj_w.length >= 1 && lwj_lower.indexOf(lwj_w) !== -1) {
        lwj_score += lwj_w.length >= 2 ? lwj_w.length : 0.5;
      }
    });
    // 额外：如果问题里有高频关键词如"项目"，给包含"#"标题的 chunk 加分
    if (lwj_lower.indexOf('#') !== -1) lwj_score += 2;
    return { chunk: lwj_chunk, score: lwj_score };
  });
  lwj_scored.sort(function (a, b) { return b.score - a.score; });
  return lwj_scored.slice(0, lwj_topK).filter(function (x) { return x.score > 0; });
}

// ========== Controller ==========
function lwj_uploadFile(lwj_req, lwj_res) {
  lwj_upload.single('lwj_file')(lwj_req, lwj_res, function (lwj_err) {
    if (lwj_err) {
      return lwj_res.status(400).json({ code: 1, msg: lwj_err.message, data: {} });
    }
    if (!lwj_req.file) {
      return lwj_res.status(400).json({ code: 1, msg: '请选择要上传的文件', data: {} });
    }
    try {
      const lwj_text = lwj_fs.readFileSync(lwj_req.file.path, 'utf-8');
      const lwj_chunks = lwj_chunkText(lwj_text);
      const lwj_kb = {
        id: 'kb_' + Date.now(),
        name: lwj_req.file.originalname,
        size: lwj_req.file.size,
        chunks: lwj_chunks,
        uploadedAt: new Date().toISOString()
      };
      lwj_knowledgeBases.push(lwj_kb);
      console.log('[RAG] 知识库已上传:', lwj_kb.name, '分块数:', lwj_chunks.length);
      lwj_res.json({
        code: 0, msg: 'ok',
        data: { id: lwj_kb.id, name: lwj_kb.name, chunks: lwj_chunks.length, size: lwj_kb.size }
      });
    } catch (lwj_e) {
      lwj_res.status(500).json({ code: 1, msg: '文件解析失败：' + lwj_e.message, data: {} });
    }
  });
}

function lwj_listKB(lwj_req, lwj_res) {
  lwj_res.json({
    code: 0, msg: 'ok',
    data: lwj_knowledgeBases.map(function (kb) {
      return { id: kb.id, name: kb.name, chunks: kb.chunks.length, size: kb.size, uploadedAt: kb.uploadedAt };
    })
  });
}

function lwj_deleteKB(lwj_req, lwj_res) {
  const lwj_id = lwj_req.params.id;
  const lwj_idx = lwj_knowledgeBases.findIndex(function (kb) { return kb.id === lwj_id; });
  if (lwj_idx === -1) return lwj_res.status(404).json({ code: 1, msg: '知识库不存在', data: {} });
  lwj_knowledgeBases.splice(lwj_idx, 1);
  lwj_res.json({ code: 0, msg: '已删除', data: {} });
}

async function lwj_qa(lwj_req, lwj_res) {
  try {
    const lwj_question = (lwj_req.body && lwj_req.body.lwj_question || '').trim();
    if (!lwj_question) return lwj_res.status(400).json({ code: 1, msg: '请输入问题', data: {} });
    if (lwj_knowledgeBases.length === 0) return lwj_res.status(400).json({ code: 1, msg: '请先上传知识库文件', data: {} });

    // 合并所有 chunks 做检索
    const lwj_allChunks = [];
    lwj_knowledgeBases.forEach(function (kb) {
      kb.chunks.forEach(function (c) { lwj_allChunks.push({ kb: kb.name, text: c }); });
    });
    const lwj_hits = lwj_searchChunks(lwj_question, lwj_allChunks.map(function (c) { return c.text; }), 3);

    let lwj_context;
    let lwj_isFallback = false;
    if (lwj_hits.length > 0) {
      lwj_context = lwj_hits.map(function (h) { return h.chunk; }).join('\n\n---\n\n');
    } else {
      // 检索 0 结果时，回退到所有 chunks（让 AI 自己从完整知识里找）
      lwj_context = lwj_allChunks.map(function (c) { return c.text; }).join('\n\n---\n\n');
      lwj_isFallback = true;
    }

    const lwj_messages = [
      { role: 'system', content: '你是一个基于知识库回答问题的助手。请仔细阅读下面提供的"知识库内容"，尽可能从中找到答案来回答用户的问题。如果知识库中确实没有相关内容，也请告诉用户知识库里有什么，引导用户换个问法。' },
      { role: 'user', content: '【知识库内容】\n' + lwj_context + '\n\n【问题】\n' + lwj_question + '\n\n请基于知识库内容回答问题，尽量准确完整。' }
    ];

    // ========== 控制台打印发送给大模型的数据 ==========
    console.log('\n========== [RAG] 发送给大模型 ==========');
    console.log('问题:', lwj_question);
    console.log('检索到的相关段落:', lwj_hits.length, '段');
    console.log('Context 长度:', lwj_context.length, '字符');
    console.log('System Prompt + User Prompt 已构建完成');
    console.log('==========================================\n');

    const lwj_result = await lwj_aiModel.lwj_callAI(lwj_messages, { provider: 'siliconflow' });

    // ========== 控制台打印大模型返回的数据 ==========
    console.log('\n========== [RAG] 接收自大模型 ==========');
    console.log('模型:', lwj_result.model);
    console.log('回复长度:', lwj_result.text.length, '字符');
    console.log('回复内容:', lwj_result.text);
    console.log('==========================================\n');

    lwj_res.json({
      code: 0, msg: 'ok',
      data: {
        lwj_answer: lwj_result.text,
        lwj_model: lwj_result.model,
        lwj_sourceChunks: lwj_hits.length,
        lwj_kbCount: lwj_knowledgeBases.length
      }
    });
  } catch (lwj_e) {
    console.error('[RAG ERROR]', lwj_e.message);
    lwj_res.status(500).json({ code: 1, msg: '知识库问答失败：' + lwj_e.message, data: {} });
  }
}

module.exports = { lwj_uploadFile, lwj_listKB, lwj_deleteKB, lwj_qa };
