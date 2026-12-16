# AGENT.md · 项目开发约定

> 项目：快手 APP 移动端仿写（《高级网页设计 I》三级项目）
> 作者：24001011030 李汶静
> 本文件用于约束后续参与本项目的 AI/开发者，保持代码风格与交付要求一致。

## 1. 技术栈边界

- 仅使用原生 **HTML5 + CSS3 + JavaScript（ES6+）**。
- 禁止引入任何第三方框架或库（Vue / React / jQuery / Bootstrap / Tailwind 等）。
- 禁止使用 CDN；脚本与样式放在本地 `frontend/js/`、`frontend/css/` 目录，页面数据全部由独立部署的 Flask 后端（`backend/`）通过接口提供，前端不存放任何数据文件（图片素材放在 `frontend/img/`）。
- 布局只允许 **Flex / Grid**；禁止 `<table>` 布局、禁止 `float` 布局。
- 不使用图片代替文字（不得出现带文字截图作为页面内容）。

## 2. 命名规范

- 所有 CSS 类名、关键 JS 全局变量/函数、逻辑数据表名统一带姓名拼音前缀 `li`：
  - CSS：`.li_app`、`.li_card`、`.li_admin_list`、`.li_ai_card`
  - JS：`liApi`、`liAuth`、`liFetchJSON`、`liHashPwd`、`liInitDrawer`
  - 逻辑表：`li_users`、`li_works`、`li_goods`（对应 `data/users.json` 等）
- 页面文件使用语义化英文小写：`index.html`、`detail.html`、`admin.html`。
- 每个 HTML / CSS / JS 文件头部必须包含作者、学号、时间与文件说明注释。

## 3. 目录约定

```
24001011030-李汶静-三级项目/
├── frontend/                     前端
│   ├── *.html                    页面
│   ├── css/style.css             全站唯一样式表
│   ├── js/                       页面脚本与公共模块
│   └── img/                      图片静态资源
├── backend/                      后端（Flask + SQLite，独立部署）
│   ├── app.py                    Flask 应用入口与蓝图注册
│   ├── config.py                 数据库、token、验证码与实体配置
│   ├── controllers/              REST 接口控制器（认证 / 内容 / 后台 / AI）
│   ├── services/                 业务逻辑（鉴权 / 内容 / 互动 / 后台统计 / AI）
│   ├── models/                   SQLite 建表、连接与 SQL 持久化操作
│   ├── data/                     测试数据 JSON
│   ├── img/                      图片资源备份
│   ├── seed.py                   测试数据导入
│   ├── ks.db                     SQLite 数据库
│   ├── requirements.txt          依赖清单
│   └── test_api.py               接口与鉴权回归测试脚本
├── README.md                     项目说明
├── agents.md                     本约定
├── start.bat                     一键启动前后端
├── 24001011030-李汶静-接口文档.md
├── 24001011030-李汶静-数据库设计.md
├── 24001011030-李汶静-提示词记录.md
└── 24001011030-李汶静-database.sql
```

## 4. 数据与接口约定

- 页面数据必须来自后端接口（`liFetchJSON()` / `liApiRequest()`，基地址 `LI_API_BASE`），不允许把列表数据硬编码进 HTML，前端不得存放数据文件与图片。
- 接口统一响应格式：

```js
{ code: 0, message: 'ok', data: {} }
```

- `code = 0` 表示成功；`401` 未登录；`403` 角色或数据权限不足；`1001` 未注册；`1002` 禁用；`1003` 密码错误；`1004` 手机号已注册；`1005` 不能删除当前登录账号；`1006` 账号不能登录该端；`1007` 验证码错误或过期；`404` 数据不存在。
- 后台增删改通过 `liApi.adminSave / adminDelete` 调用后端 `/api/admin/*` 接口写入 SQLite，前后端数据保持一致。
- 新增字段时必须同步更新 `backend/models/database.py` 表结构与 `backend/seed.py` 测试数据，保持接口字段一致。

## 5. 登录与权限

- 登录成功后签发 `payload.signature` 双段 token（HMAC-SHA256 签名，7 天有效期），保存在 `localStorage` 的 `li_token_v1`。
- 密码不得明文存储，统一在后端使用 SHA-256 哈希校验（`backend/services/auth.py`）。
- 登录与注册必须提交后端签发的一次性 4 位图形验证码；后端验证码 5 分钟有效且不可重复使用。
- 后台页面必须调用 `liApi.adminAuth()`，仅 `admin` 角色可进入；后台登录入口为 `login.html?redirect=admin.html&source=admin`。
- 管理员不能登录前台用户端，普通用户不能登录后台；关注、消息、聊天、个人中心、设置和互动写接口均要求普通用户登录。
- 用户列表仅管理员可访问，用户详情仅本人或管理员可访问，响应不得包含 `passwordHash`。
- 删除用户时禁止删除当前登录账号。

## 6. AI 能力约定

- 大模型统一使用智谱 AI `glm-4-flash`，走自有后端代理 `/api/ai/chat`。
- **前端禁止出现任何 API Key**；密钥只能来自服务器环境变量 `LI_AI_API_KEY`。
- 提示词统一写在 `js/ai-prompts.js`，每个功能一个任务键，含 `system / user / demo`。
- 每次真实调用必须记录品牌、模型名、耗时、token 用量，用于课程截图取证。
- 服务端未配置密钥或调用失败时，必须降级为本地演示，不允许空白或报错弹窗。
- 后端按 IP 限流，默认每小时 40 次。

## 7. 动效要求

- 至少包含 canvas、CSS transition、CSS animation 三类动效。
- 现有实现：登录/注册页 canvas 粒子、卡片图片 hover 过渡、列表入场与呼吸点关键帧。
- 必须尊重 `prefers-reduced-motion`，减少动态效果时关闭动画。

## 8. 提交规范

使用 Conventional Commits：

```
feat(auth): 新增登录注册与 token 持久化
feat(admin): 后台支持作品/商品/用户三实体增删改查
feat(ai): 详情页新增 AI 智能摘要（本地演示 + 在线模型）
docs(readme): 更新项目说明与接口文档
fix(css): 修复后台列表标题截断问题
```

每次提交只做一件事，提交信息使用中文描述，类型使用英文关键字。

## 9. 本地运行

```bash
cd backend
python seed.py
python app.py        # 后端（端口 8040）

cd ../frontend
python -m http.server 8030    # 前端（端口 8030）
# 打开 http://localhost:8030/index.html
```

也可以直接双击项目根目录的 `start.bat` 一键启动。

前台演示账号：`13800000000 / admin123`（普通用户）。
后台演示账号：`13900000000 / admin123`（管理员，仅后台入口）。

## 10. 验收自检清单

- [ ] 页面 ≥ 8 个（不含后台），含首页 / 列表 / 详情 / 登录 / 注册 / 我的。
- [ ] ≥ 5 个数据接口，含列表、详情、搜索，统一响应格式。
- [ ] ≥ 6 个 JS 效果，覆盖至少 3 类。
- [ ] ≥ 3 处动画，覆盖至少 2 类（canvas / transition / animation）。
- [ ] 登录注册可用、表单校验、图形验证码、签名 token、登录态持久化、密码哈希。
- [ ] 前后台角色隔离，个人页面与互动接口具有真实鉴权拦截。
- [ ] 后台 3 个实体均支持列表 / 搜索 / 分页 / 新增 / 编辑 / 删除。
- [ ] 后台图表数据来自统计接口，不是写死的静态数字。
- [ ] 至少 1 个 AI 能力，并说明用途、实现方式与效果。
- [ ] 所有资源本地化，无 CDN。
- [ ] 文件头注释、`li` 命名前缀、`AGENT.md` 齐全。
