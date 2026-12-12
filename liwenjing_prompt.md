# liwenjing_prompt.md

> 本文档记录本次项目的开发提示词、实现要点与遇到的问题。持续追加，不覆盖。
> 作者：李汶静 · 学号：24001011030

---

## 2026-11-19 项目初始化 + 前后端 + 新闻图库

### 记录 1 — 初始化

- 提示词全文：

请初始化本项目：
1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页 index.html，包括姓名李汶静、学号24001011030、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
4、创建 readme.md，在根目录下，包括学号、姓名。

### 记录 2 — 打不开页面

- 提示词全文：打不开这个页面

### 记录 3 — 创建 bat 启动脚本

- 提示词全文：创建运行后台的bat文件，在根目录下。

### 记录 4 — 后端验证

- 提示词全文：
看到 Server running at http://localhost:8xxx 就算跑起来了。浏览器访问 http://localhost:8xxx/api/health 应返回 {"code":0,"msg":"ok","data":{...}} 格式的 JSON。是否能看到，然后我已经提交了此项目到github的 https://github.com/lwj30/liwenjing 仓库中，你可以检查一下

### 记录 5 — database.html

- 提示词全文：
创建 database.html 页面，输入用户名，密码，链接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root，密码25672234621。

### 记录 6 — 科技新闻列表

- 提示词全文：完成科技新闻列表页面，新闻的数据存在数据库表里。网页显示后端接口链接和数据内容。

### 记录 7 — 图文列表

- 提示词全文：完成图文列表，图片可以使用网络图片或创建图片，创建一个新的表，网页显示后端接口链接和数据内容。

### 记录 8 — 查看 MySQL 数据

- 提示词全文：我需要开启后端，然后在 MYSQL 里能看见

### 记录 9 — 科技新闻列表打不开

- 提示词全文：（截图反馈科技新闻列表打不开）

### 记录 10 — database.html 打不开

- 提示词全文：（截图反馈 database.html 打不开）

---

## 2026-11-23 AI 聊天 · 后端接口版

> 使用模型：DeepSeek-V4.1-Flash

### 一、原始提示词

```
sk-iagbcatolovgwxlgvakpmtlnxggdarufgxkxnpeeuezvfiy这个是新的key，现在让 Trae 写后端接口 /api/chat
接口要做三件事：收前端发来的 messages 数组 → 带上 Key 转发给硅基流动 → 把模型的回答原样返回给前端。

写聊天页面
一个输入框 + 一个发送按钮 + 一块消息区。发送后把"用户的话"先显示出来，再等接口返回追加"AI 的回答"，等待期间显示"正在思考…"。

多轮对话怎么实现
模型本身不记事。所谓"记得上文"，是因为每次请求都把之前的全部对话一起发过去。所以要维护一个 messages 数组，每轮把用户消息和 AI 回复都 push 进去。

测试 + 记录
先在页面上问"你好"，再问"我刚才问了什么"——能答上来，说明多轮对话通了。把这次用的提示词和遇到的问题记进 liwenjing_prompt.md。
```

### 二、本次产出的文件

| 文件 | 作用 |
|---|---|
| `server.js` | Node 原生 http 服务：实现 `POST /api/chat`，并静态托管项目根目录 |
| `chat-api.html` | 聊天页面：输入框 + 发送按钮 + 消息区 |
| `.env` | 本地密钥与参数配置（已加入 `.gitignore`，不提交仓库） |

### 三、接口设计

请求：
```json
POST /api/chat
{ "messages": [ { "role": "system", "content": "..." }, { "role": "user", "content": "你好" } ] }
```

后端做的事：
1. 解析请求体，校验 `messages` 是非空数组，最多取最近 40 条；
2. 带上 `Authorization: Bearer <Key>`，转发到 `https://api.siliconflow.cn/v1/chat/completions`；
3. 取出 `choices[0].message.content`，以 `{ reply, model, usage }` 原样返回给前端。

### 四、遇到的问题与解决

1. **Key 不能放在前端**：前端直连硅基流动会把 Key 暴露在源码里，所以 Key 放到后端 `.env`；
2. **静态页面无法直接跑后端**：必须先启动服务再访问；
3. **请求超时与重复提交**：加了 AbortController 60 秒超时，请求期间禁用按钮；
4. **中文与编码**：PowerShell 中文 JSON 必须用 UTF-8 编码。

---

## 2026-11-25 AI 聊天（Express 集成版 + 后端代理）

> 使用模型：Tencent Hunyuan Hy
> 关键改动：把 AI 聊天集成到现有 Express 后端（不再用独立 server.js），API key 只在后端 .env

### 提示词全文

使用硅基流动 API key 创建基本 AI 应用：AI 聊天
Api-key：sk-qnqyutyljehmypifvnpxcufaavcftrrctteowwpzxlqewjta

### 产出文件

| 文件 | 作用 |
|---|---|
| `backend/models/lwj_aiModel.js` | 用 Node.js 原生 https 调用硅基流动 API（无需新增依赖） |
| `backend/controllers/lwj_aiController.js` | Express 控制器 |
| `backend/routes/lwj_ai.js` | Express 路由：`POST /api/ai/chat`、`GET /api/ai/info` |
| `backend/.env` | 追加 `SILICONFLOW_API_KEY` 和 `SILICONFLOW_MODEL` |
| `frontend/chat.html` | 聊天页面（独立页面，canvas 背景） |
| `frontend/js/lwj_chat.js` | 聊天前端逻辑 |

### 架构要点

- **API Key 隔离**：Key 只存在 `backend/.env`（已在 `.gitignore`），前端永远看不到；
- **原生 https**：Node.js 内置模块，不装 axios 等新依赖；
- **历史裁剪**：后端只保留最近 6 轮对话，省 token；
- **前端通过 `lwj_fetchApi`**：GitHub Pages 无后端时自动降级 mock；
- **可选两种请求体**：完整 `lwj_messages` 数组，或单条 `lwj_user_input` 字符串。

---

## 2026-11-25 AI 聊天完整功能（后端 `/api/chat` + 前端聊天页 + 多轮验证）

> 使用模型：Tencent Hunyuan Hy
> 这是「端到端实测 + 提示词记录」的一次完整闭环

### 一、原始提示词（原文）

```
让 Trae 写后端接口 /api/chat
接口要做三件事：收前端发来的 messages 数组 → 带上 Key 转发给硅基流动 → 把模型的回答原样返回给前端。

写聊天页面
一个输入框 + 一个发送按钮 + 一块消息区。发送后把"用户的话"先显示出来，再等接口返回追加"AI 的回答"，等待期间显示"正在思考…"。

多轮对话怎么实现
模型本身不记事。所谓"记得上文"，是因为每次请求都把之前的全部对话一起发过去。所以要维护一个 messages 数组，每轮把用户消息和 AI 回复都 push 进去。

测试 + 记录
先在页面上问"你好"，再问"我刚才问了什么"——能答上来，说明多轮对话通了。
把这次用的提示词和遇到的问题记进 liwenjing_prompt.md。

调参数小抄：temperature 越高回答越发散（0.7 适合聊天，0.2 适合查资料）；max_tokens 限制回答长度，设太小会出现"话说到一半断了"。
```

### 二、实测结果（PowerShell 调 Express 接口）

**第一轮**：发送 `[{ role: 'system', ... }, { role: 'user', content: '你好' }]`
```json
{ "code": 0, "data": { "lwj_reply": "你好呀！很高兴见到你！有什么我可以帮你的吗？", "lwj_model": "deepseek-ai/DeepSeek-V4-Flash" } }
```

**第二轮**：带上完整历史（system + 你好 + AI回复 + 我刚才问了什么）
```json
{ "code": 0, "data": { "lwj_reply": "你刚才说的是"你好"，我回复了...", "lwj_model": "deepseek-ai/DeepSeek-V4-Flash" } }
```
✅ **多轮对话通过**：AI 准确回忆起上一轮用户输入。

### 三、后端接口清单

| 接口 | 方法 | 请求体 | 返回 |
|---|---|---|---|
| `/api/ai/chat` | POST | `{ lwj_messages: [...], lwj_user_input?: string }` | `{ code, msg, data: { lwj_reply, lwj_model } }` |
| `/api/ai/info` | GET | 无 | `{ code, data: { model, apiKeyConfigured } }` |

### 四、本次踩到的问题

1. **`.env` 变量不要加引号/反引号**：`SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1` 是对的，用反引号会导致值被当成字面符；
2. **模型名要跟 Key 实际权限对齐**：Key 能调 `DeepSeek-V4-Flash` 不代表能调 `DeepSeek-V3`；
3. **Key 泄露风险**：`.env` 必须在 `.gitignore`，不要在 PowerShell 历史、console.log、错误栈里打印完整 Key；
4. **GitHub Pages 无后端**：前端用 `lwj_fetchApi` 自动降级 mock，后端代理模式只在 Express 运行时可用。
