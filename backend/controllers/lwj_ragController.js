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
function lwj_searchChunks(lwj_query, lwj_chunks, lwj_topK) {
  lwj_topK = lwj_topK || 3;
  const lwj_queryWords = lwj_query.toLowerCase().split(/[\s，。？！,.;:!?]+/).filter(Boolean);
  const lwj_scored = lwj_chunks.map(function (lwj_chunk) {
    const lwj_lower = lwj_chunk.toLowerCase();
    let lwj_score = 0;
    lwj_queryWords.forEach(function (lwj_w) {
      if (lwj_w.length >= 2 && lwj_lower.indexOf(lwj_w) !== -1) {
        lwj_score += lwj_w.length; // 长词匹配权重更高
      }
    });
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
    if (lwj_hits.length > 0) {
      lwj_context = lwj_hits.map(function (h) { return h.chunk; }).join('\n\n---\n\n');
    } else {
      lwj_context = lwj_allChunks.slice(0, 3).map(function (c) { return c.text; }).join('\n\n');
    }

    const lwj_messages = [
      { role: 'system', content: '你是一个基于知识库回答问题的助手。只根据下面提供的"知识库内容"回答，不要编造。如果知识库里找不到答案，就说"知识库中暂时没有相关信息"。' },
      { role: 'user', content: '【知识库内容】\n' + lwj_context + '\n\n【问题】\n' + lwj_question }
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
