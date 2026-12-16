# 快手 APP 页面仿写（高级网页设计 I 三级项目）

> 大连东软信息学院 · 《高级网页设计 I》三级项目
> 作者：李汶静　学号：24001011030
> 时间：2026-12-06

## 一、项目简介

本项目以「快手」移动端 APP 为原型，使用**原生 HTML5 + 原生 CSS3 + 原生 JavaScript（ES6+）** 完成一套包含 **14 个前台页面 + 1 个后台管理页面** 的移动端网站。

项目覆盖完整业务闭环：信息流浏览 → 频道/搜索 → 内容详情 → 登录注册 → 个人中心 → 后台内容/商品/用户管理。前后端分离：**frontend/** 只做静态页面，页面数据全部由独立部署的 Flask 后端 **backend/** 接口提供（统一响应格式 `{code, message, data}`），数据存于后端 SQLite 数据库，后台增删改实时落库；图片等静态素材随前端一起部署。

页面整体为 480px 移动端视口，配色与版式参考快手客户端：白底、黑色主文字、`#ff2d4d` 品牌红，卡片圆角 10px，双列瀑布流信息流。

## 二、页面清单（共 15 页）

| 层级 | 文件 | 页面说明 |
| --- | --- | --- |
| 一级 | `index.html` | 网站首页 · 发现频道双列瀑布流 |
| 二级 | `follow.html` | 关注频道 · 常看的人 + 关注流 |
| 二级 | `category.html` | 同城频道 · 城市 + 子分类网格 |
| 三级 | `detail.html` | 内容详情 · 视频播放 + AI 智能摘要 + 评论区 |
| 三级 | `search.html` | 搜索页 · 热门搜索 + 实时过滤 |
| 三级 | `message.html` | 消息页 · 消息分类 + 会话列表 |
| 三级 | `chat.html` | 聊天页 · 私信会话详情 + 发送消息 |
| 三级 | `notice.html` | 互动通知 · 赞 / 评论 / 粉丝 / 系统分类切换 |
| 三级 | `publish.html` | 发布页 · 摄像头权限 + 拍照 + 草稿箱 |
| 一级 | `profile.html` | 我的 · 个人资料 + 作品九宫格 |
| 二级 | `setting.html` | 个人设置 · 账号 / 通知 / 通用 / 退出登录 |
| 登录 | `login.html` | 登录页 · 表单校验 + 密码显隐 + 登录态持久化 |
| 注册 | `register.html` | 注册页 · 手机号/昵称/密码校验 + 密码强度 |
| 一级 | `shop.html` | 商城首页 · 搜索 + 分类入口 + 商品瀑布流 |
| 三级 | `goods.html` | 商品详情 · 价格 / 优惠券 / 规格 / 购买 |
| 三级 | `drama.html` | 短剧播放 · 播放区 + 选集 + 评论 |
| 二级 | `hot.html` | 热榜 · 榜单 + 推荐信息流 |
| 后台 | `admin.html` | 后台管理 · 统计图表 + 三实体增删改查 |

## 三、目录结构

```
24001011030-李汶静-三级项目/
├── frontend/                    前端（原生 HTML5 + CSS3 + JavaScript）
│   ├── index.html               首页（一级）
│   ├── follow.html              关注（二级）
│   ├── category.html            同城（二级）
│   ├── detail.html              内容详情（三级）
│   ├── search.html              搜索
│   ├── message.html             消息
│   ├── chat.html                聊天（三级）
│   ├── notice.html              互动通知（三级）
│   ├── publish.html             发布 · 摄像头拍照（三级）
│   ├── profile.html             我的
│   ├── setting.html             个人设置
│   ├── login.html               登录
│   ├── register.html            注册
│   ├── shop.html                商城首页（一级）
│   ├── goods.html               商品详情（三级）
│   ├── drama.html               短剧播放（三级）
│   ├── hot.html                 热榜（二级）
│   ├── admin.html               后台管理（PC 端）
│   ├── css/
│   │   └── style.css            全局样式 + 公共组件 + 各页面布局 + 动效
│   ├── img/                     图片资源（封面 / 头像 / 商品图）
│   └── js/
│       ├── common.js            fetch 封装 / 轻提示 / 数字格式化 / 抽屉 / 回到顶部
│       ├── api.js               统一接口层 + 签名 token + 角色鉴权 + 后台统计
│       ├── fx.js                登录/注册页 canvas 粒子动画
│       ├── ai.js                大模型调用客户端（后端代理 + 调用记录 + 降级）
│       ├── ai-config.js         大模型代理地址与调用参数（不含密钥）
│       ├── ai-prompts.js        5 项 AI 功能的提示词模板
│       └── 各页面脚本             home / follow / category / detail / search /
│                                message / chat / notice / publish / profile /
│                                setting / login / register / shop / goods /
│                                drama / hot / admin
├── backend/                     后端（Flask + SQLite，独立部署）
│   ├── app.py                   Flask 应用入口与控制器蓝图注册
│   ├── config.py                数据库、token、验证码与实体集中配置
│   ├── controllers/             认证 / 内容 / 后台 / AI 接口控制器
│   ├── services/                鉴权、内容、互动、后台统计与 AI 业务层
│   ├── models/                  SQLite 建表、连接与 SQL 持久化层
│   ├── data/                    测试数据 JSON（seed.py 导入用）
│   ├── img/                     图片资源备份（前端已自带同名目录）
│   ├── seed.py                  测试数据导入脚本
│   ├── ks.db                    SQLite 数据库文件（7 张表）
│   ├── requirements.txt         后端依赖清单
│   └── test_api.py              接口与鉴权测试脚本（69 项用例）
├── README.md                    项目说明（本文件）
├── agents.md                    开发约定（技术栈边界 / 命名 / 提交规范）
├── start.bat                    一键启动前后端并打开浏览器
├── 24001011030-李汶静-接口文档.md
├── 24001011030-李汶静-数据库设计.md
├── 24001011030-李汶静-提示词记录.md
├── 24001011030-李汶静-database.sql   数据库建表与测试数据导出
└── 24001011030-李汶静-项目报告.docx / .pdf
```

## 四、技术架构

### 4.1 前端

- **HTML5**：语义化标签 `header / nav / main / section / article / figure / figcaption / footer`。
- **CSS3**：Flex 与 Grid 布局；不使用表格布局、不使用 float 布局；全局公共重置样式；公共组件样式复用。
- **JavaScript（ES6+）**：原生 `fetch`、Promise、async/await、Canvas 与 SVG；无任何第三方库、无框架、无插件。
- **图标**：全部使用内联 SVG 与本地 SVG 文件，不引用任何在线 CDN。
- **命名规范**：CSS 类名与关键 JS 全局方法统一使用姓名拼音前缀 `li`（如 `.li_app`、`.li_card`、`liApi`、`liAuth`）。

### 4.2 数据层（前后端分离）

- 前端不存放任何数据，页面数据全部通过 `liFetchJSON()` / `liApiRequest()` 请求 Flask 后端接口；
- 后端数据库为 SQLite（`backend/ks.db`，7 张表），后台增删改实时写入数据库；
- 图片为前端静态资源，统一存放在 `frontend/img/` 目录，接口返回 `img/xxx` 相对路径，由 `liNormalizeImg()` 统一归一（兼容历史绝对地址），后端 `/api/img/<文件名>` 接口保留作兼容；
- 统一响应格式：`{ code, message, data }`。

### 4.3 登录与权限

- 登录成功签发 `payload.signature` 双段 token，后端使用 HMAC-SHA256 验证签名，7 天有效，保存在 `li_token_v1`；
- 密码仅在后端进行 SHA-256 哈希与校验，数据库不保存明文；
- 登录、注册均需后端签发的一次性 4 位 SVG 图形验证码，5 分钟有效且不可重复使用；
- 前台仅允许 `user` 角色登录，后台入口仅允许 `admin` 角色登录，普通用户调用后台接口返回 `403`；
- 关注、消息、聊天、个人中心、设置页具有前端页面守卫，对应个人数据接口同时由后端鉴权；
- 点赞、收藏、关注和发表评论必须携带普通用户 token，后端从 token 确定用户身份，不再使用默认用户；
- 用户列表仅管理员可访问，用户详情仅本人或管理员可访问，所有用户响应均移除 `passwordHash`；
- 侧边栏与个人中心会显示当前登录账号。

### 4.4 AI 能力（智谱 AI · GLM-4-Flash 真实调用）

共 5 项真实大模型功能，提示词集中在 `js/ai-prompts.js`：

| 序号 | 功能 | 位置 | 任务键 |
| --- | --- | --- | --- |
| 1 | 视频内容摘要 | 详情页「生成摘要」 | `summary` |
| 2 | 评论观点提炼 | 详情页「评论观点」 | `commentInsight` |
| 3 | 搜索词智能联想 | 搜索页 | `searchIntent` |
| 4 | 商品卖点提炼 | 商品详情页 | `goodsSelling` |
| 5 | 运营数据解读 | 后台仪表盘 | `opsInsight` |

- **密钥安全**：前端不保存任何 API Key，统一调用自有后端代理 `/api/ai/chat`；密钥只存在服务器环境变量 `LI_AI_API_KEY`，因此代码可公开托管在 GitHub。
- **调用证据**：后端返回品牌、真实模型名、耗时与 token 用量，前端在 AI 卡片状态行展示，并写入 `localStorage.li_ai_trace_v1`，便于截图取证。
- **降级策略**：服务端未配置密钥或调用失败时，自动使用同任务的本地演示文案，页面不报错、不白屏。
- **限流保护**：按 IP 每小时最多 40 次，防止公开站点被刷额度。

### 4.5 动画

| 类型 | 实现位置 | 说明 |
| --- | --- | --- |
| Canvas | `js/fx.js` | 登录/注册页背景粒子上升动画，页面隐藏时暂停 |
| Transition | `css/style.css` | 卡片图片 hover 放大、按钮悬浮/按压、图表柱状高度过渡 |
| Animation | `css/style.css` | 列表入场 `liRise`、品牌呼吸点 `liBreath`、AI 光标闪烁 `liBlink` |

同时支持 `prefers-reduced-motion`，系统开启「减少动态效果」时关闭动画。

## 五、JavaScript 效果清单

1. 首页 / 关注页信息流由 `fetch` 拉取 JSON 动态渲染。
2. 详情页点赞、收藏、关注按钮状态切换并实时更新计数。
3. 评论区点赞：点击切换并增减数量。
4. 消息页点击会话清除未读红点并同步角标。
5. 搜索页输入关键词实时过滤（200ms 防抖 + 关键词高亮）。
6. 设置页开关切换、清除缓存。
7. 通用「回到顶部」悬浮按钮。
8. 商城分类切换高亮、商品卡片跳转。
9. 商品详情根据 `?id=` 渲染不同商品。
10. 短剧选集切换、热榜标签切换。
11. 左上角三条横线打开侧边栏抽屉（遮罩 / 关闭按钮 / Esc）。
12. 登录页手机号、密码、图形验证码校验，密码显隐、角色入口与安全回跳。
13. 注册页手机号/昵称/密码/确认密码/验证码/协议校验、密码强度条。
14. 后台作品/商品/用户三实体切换、搜索、分页、新增、编辑、删除。
15. 后台登录鉴权拦截、退出登录。
16. 后台仪表盘统计卡与图表由 `liApi.adminStats()` 实时计算。
17. 详情页 AI 智能摘要与评论观点提炼，真实调用智谱 GLM-4-Flash 并显示模型与耗时。
18. 登录/注册页 canvas 粒子动画。

## 六、数据接口（Flask 后端，统一响应 `{ code, message, data }`）

| 方法 | 接口 | 说明 |
| --- | --- | --- |
| GET | `/api/works` | 作品列表（page/size 分页 + kw 搜索） |
| GET | `/api/works/<id>` | 作品详情 |
| GET | `/api/goods`、`/api/goods/<id>` | 商品列表 / 详情 |
| GET | `/api/users`、`/api/users/<id>` | 用户列表（仅管理员）/ 本人或管理员详情，不返回密码哈希 |
| GET | `/api/comments?work_id=1` | 评论列表（公开） |
| GET | `/api/page/<name>` | 页面展示数据；feed-follow / messages / user 需普通用户登录 |
| GET | `/api/search?kw=` | 全局搜索（作品 + 商品） |
| GET | `/api/detail/<id>` | 统一内容详情（登录后叠加本人互动状态） |
| POST | `/api/interact` | 点赞 / 收藏 / 关注写入（需普通用户 token） |
| GET | `/api/interactions/<id>` | 当前登录用户的互动状态（需普通用户 token） |
| POST | `/api/comments` | 发表评论（需普通用户 token，身份取自 token） |
| GET | `/api/img/<文件名>` | 图片接口（前端默认使用本地 `img/`，此接口保留兼容） |
| GET | `/api/captcha` | 生成一次性 4 位 SVG 图形验证码 |
| GET | `/api/ai/status` | 大模型接入状态（是否可用、品牌、模型名） |
| POST | `/api/ai/chat` | 大模型代理调用（密钥在服务端，含品牌/模型/耗时/token 用量） |
| POST | `/api/login`、`/api/register` | 登录 / 注册（验证码校验 + 前后台角色隔离） |
| POST/PUT/DELETE | `/api/admin/<works\|goods\|users>` | 后台三实体增删改（仅管理员 token） |
| GET | `/api/admin/stats` | 仪表盘真实统计（仅管理员 token） |
| POST | `/api/admin/reset` | 还原演示数据（仅管理员 token） |

接口测试脚本：`backend/test_api.py`（69 项用例全部通过）；接口详情见 [24001011030-李汶静-接口文档.md](./24001011030-李汶静-接口文档.md)。

## 七、运行指南

页面数据全部来自后端接口，图片为前端本地静态资源，因此需要先启动后端再访问前端。

**方式一：一键启动（推荐）**

双击项目根目录的 `start.bat`，会自动打开两个命令行窗口（后端 8040、前端 8030）并弹出浏览器页面。

**方式二：手动启动**

第一步，启动后端（Flask + SQLite，端口 8040）：

```bash
cd backend
python seed.py     # 首次运行或需要还原演示数据时执行
python app.py
```

第二步，启动前端（静态页面，端口 8030）：

```bash
cd frontend
python -m http.server 8030
```

浏览器打开 <http://localhost:8030/index.html>。

**后端地址策略（js/common.js）**：默认使用本地后端 `http://127.0.0.1:8040`；若本地后端未启动，页面请求失败时会自动降级到线上备份地址，保证随时可演示。如需强制走线上，把 `LI_FORCE_REMOTE` 改为 `true` 即可。

**全栈互动说明**：普通用户登录后，详情页的点赞 / 收藏 / 关注写入后端 `li_interactions` 表，发表评论写入 `li_comments` 表，刷新页面后状态保留；未登录会被拦截到登录页。数据库由 `seed.py` 初始化，管理员可用后台「还原演示数据」按钮一键重置。

**在线访问（GitHub Pages）**

<https://lwj30.github.io/liwenjing/ks/index.html>

## 八、演示账号

| 角色 | 手机号 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | 13900000000 | admin123 | 仅后台登录入口，可管理作品 / 商品 / 用户 |
| 普通用户 | 13800000000 | admin123 | 前台用户端登录，可使用个人数据与互动功能 |
| 禁用账号 | 13700000000 | admin123 | 登录时提示账号被禁用 |

> 也可在注册页新建账号，注册后密码以哈希形式保存。

## 九、交付文档

| 文档 | 说明 |
| --- | --- |
| `agents.md` | 技术栈边界、命名规范、提交规范、验收清单 |
| `24001011030-李汶静-提示词记录.md` | 12 条关键提示词与产出记录 |
| `24001011030-李汶静-接口文档.md` | 统一响应、状态码、全部接口与示例 |
| `24001011030-李汶静-数据库设计.md` | 逻辑表结构、字段、localStorage 与测试数据 |
| `24001011030-李汶静-database.sql` | 7 张表的建表语句与测试数据导出，可直接导入 SQLite |
| `24001011030-李汶静-答辩稿.md` | 答辩汇报提纲、现场问答要点、提交物自检与数据库截图方法 |

## 十、说明

- 图片资源存放于前端 `img/` 目录，随前端一起部署，接口只返回 `img/xxx` 相对路径；不含带文字的截图图片。
- 所有页面标题均包含「学号 + 姓名」，每个 HTML / CSS / JS 文件头部包含作者信息。
- 后台图表使用本地 SVG / CSS 绘制，未引入任何 CDN 图表库。
- 项目保留完整的 Git 提交历史，提交信息遵循 Conventional Commits。
