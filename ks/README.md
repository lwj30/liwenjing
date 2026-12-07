# 快手 APP 页面仿写（高级网页设计 I 三级项目）

> 大连东软信息学院 · 《高级网页设计 I》三级项目
> 作者：李汶静　学号：24001011030
> 时间：2026-12-06

## 一、项目简介

本项目以「快手」移动端 APP 为原型，使用**原生 HTML5 + 原生 CSS3 + 原生 JavaScript（ES6+）** 完成一套包含 **14 个前台页面 + 1 个后台管理页面** 的移动端网站。

项目覆盖完整业务闭环：信息流浏览 → 频道/搜索 → 内容详情 → 登录注册 → 个人中心 → 后台内容/商品/用户管理。前后端分离：前端只做静态页面，数据与图片全部由独立部署的 Flask 后端接口提供（统一响应格式 `{code, message, data}`），数据存于后端 SQLite 数据库，后台增删改实时落库。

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
ks/
├── index.html          首页（一级）
├── follow.html         关注（二级）
├── category.html       同城（二级）
├── detail.html         内容详情（三级）
├── search.html         搜索
├── message.html        消息
├── profile.html        我的
├── setting.html        个人设置
├── login.html          登录
├── register.html       注册
├── admin.html          后台管理
├── shop.html           商城首页（一级）
├── goods.html          商品详情（三级）
├── drama.html          短剧播放（三级）
├── hot.html            热榜（二级）
├── css/
│   └── style.css       全局重置 + 公共组件 + 各页面布局 + 动效
├── js/
│   ├── common.js       fetch 封装 / 轻提示 / 数字格式化 / 抽屉 / 回到顶部
│   ├── api.js          统一接口层 + 登录鉴权 + 密码哈希 + 后台统计
│   ├── fx.js           登录/注册页 canvas 粒子动画
│   ├── ai.js           详情页 AI 智能摘要（本地演示 + 可选在线模型）
│   ├── login.js        登录校验与跳转
│   ├── register.js     注册校验与密码强度
│   ├── admin.js        后台三实体 CRUD / 搜索 / 分页 / 图表
│   ├── home.js         首页信息流渲染
│   ├── follow.js       关注页渲染
│   ├── category.js     同城页渲染 + 子分类筛选
│   ├── detail.js       详情页渲染 + 点赞 / 收藏 / 关注
│   ├── search.js       搜索页实时过滤
│   ├── message.js      消息页渲染 + 已读
│   ├── profile.js      个人主页渲染 + 登录态
│   ├── setting.js      设置页开关 / 退出登录
│   ├── shop.js         商城首页渲染
│   ├── goods.js        商品详情渲染
│   ├── hot.js          热榜渲染
│   └── drama.js        短剧渲染
├── ks-backend/         独立后端服务（Flask + SQLite，与 ks 目录平级存放）
│   ├── app.py          全部 REST 接口（统一响应 { code, message, data }）
│   ├── db.py           数据库建表脚本（6 张表，含多对多关联）
│   ├── seed.py         测试数据导入脚本
│   ├── ks.db           SQLite 数据库文件
│   ├── img/            图片资源（由 /api/img/ 接口返回）
│   └── test_api.py     接口测试脚本（32 项用例）
├── agents.md           AI / 开发协作约定
├── README.md           项目说明
├── 24001011030-李汶静-提示词记录.md
├── 24001011030-李汶静-接口文档.md
└── 24001011030-李汶静-数据库设计.md
```

## 四、技术架构

### 4.1 前端

- **HTML5**：语义化标签 `header / nav / main / section / article / figure / figcaption / footer`。
- **CSS3**：Flex 与 Grid 布局；不使用表格布局、不使用 float 布局；全局公共重置样式；公共组件样式复用。
- **JavaScript（ES6+）**：原生 `fetch`、Promise、async/await、Web Crypto SHA-256；无任何第三方库、无框架、无插件。
- **图标**：全部使用内联 SVG 与本地 SVG 文件，不引用任何在线 CDN。
- **命名规范**：CSS 类名与关键 JS 全局方法统一使用姓名拼音前缀 `li`（如 `.li_app`、`.li_card`、`liApi`、`liAuth`）。

### 4.2 数据层（前后端分离）

- 前端不存放任何数据与图片，页面数据通过 `liFetchJSON()` / `liApiRequest()` 请求 Flask 后端接口；
- 后端数据库为 SQLite（`ks-backend/ks.db`，6 张表），后台增删改实时写入数据库；
- 图片由后端图片接口 `/api/img/<文件名>` 返回，接口响应中的图片地址为后端绝对地址；
- 统一响应格式：`{ code, message, data }`。

### 4.3 登录与权限

- 登录成功签发 Base64 JSON token，7 天有效，保存在 `li_token_v1`；
- 密码使用 Web Crypto SHA-256 哈希存储，`file://` 下回退 FNV-1a；
- 后台页面调用 `liApi.adminAuth()`，未登录跳转 `login.html?redirect=admin.html`；
- 侧边栏与个人中心会显示当前登录账号。

### 4.4 AI 能力

- 详情页「AI 智能摘要」：读取作品标题、作者、互动数据与热评，生成 2-3 句摘要；
- 默认**本地演示模式**，不联网也能演示；
- 在 `js/ai.js` 的 `LI_AI_CONFIG` 填入 `endpoint / apiKey / model` 后切换为在线大模型（兼容 OpenAI Chat Completions）；
- 在线调用失败自动回退本地演示，12 秒超时。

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
12. 登录页手机号与密码校验、密码显隐、回跳白名单。
13. 注册页手机号/昵称/密码/确认密码/协议校验、密码强度条。
14. 后台作品/商品/用户三实体切换、搜索、分页、新增、编辑、删除。
15. 后台登录鉴权拦截、退出登录。
16. 后台仪表盘统计卡与图表由 `liApi.adminStats()` 实时计算。
17. 详情页 AI 智能摘要生成与状态提示。
18. 登录/注册页 canvas 粒子动画。

## 六、数据接口（Flask 后端，统一响应 `{ code, message, data }`）

| 方法 | 接口 | 说明 |
| --- | --- | --- |
| GET | `/api/works` | 作品列表（page/size 分页 + kw 搜索） |
| GET | `/api/works/<id>` | 作品详情 |
| GET | `/api/goods`、`/api/goods/<id>` | 商品列表 / 详情 |
| GET | `/api/users`、`/api/users/<id>` | 用户列表 / 详情 |
| GET | `/api/comments?work_id=1` | 评论列表 |
| GET | `/api/page/<name>` | 页面展示数据（feed / hot / drama / search / shop / category / messages / detail / user 等） |
| GET | `/api/search?kw=` | 全局搜索（作品 + 商品） |
| GET | `/api/img/<文件名>` | 图片接口（前端全部图片由此获取） |
| POST | `/api/login`、`/api/register` | 登录 / 注册（密码 SHA-256 哈希在后端校验） |
| POST/PUT/DELETE | `/api/admin/<works\|goods\|users>` | 后台三实体增删改（需 Bearer token） |
| GET | `/api/admin/stats` | 仪表盘统计（分类 / 状态分布、近 7 天趋势） |
| POST | `/api/admin/reset` | 还原演示数据 |

接口测试脚本：`ks-backend/test_api.py`（32 项用例全部通过）；接口详情见 [24001011030-李汶静-接口文档.md](./24001011030-李汶静-接口文档.md)。

## 七、运行指南

由于页面数据与图片全部来自后端接口，需要先启动后端再访问前端：

**第一步：启动后端（Flask + SQLite，端口 8040）**

```bash
cd ks-backend
python seed.py     # 首次运行或需要还原演示数据时执行
python app.py
```

**第二步：启动前端（静态页面，端口 8030）**

```bash
cd ks
python -m http.server 8030
```

浏览器打开 <http://localhost:8030/index.html>。后端地址在 `js/common.js` 的 `LI_API_BASE` 中配置（默认 `http://127.0.0.1:8040`，后端部署到线上后改为线上地址）。

**在线访问（GitHub Pages）**

<https://lwj30.github.io/liwenjing/ks/index.html>

## 八、演示账号

| 角色 | 手机号 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | 13900000000 | admin123 | 可进入后台管理 |
| 普通用户 | 13800000000 | admin123 | 普通浏览 |
| 禁用账号 | 13700000000 | admin123 | 登录时提示账号被禁用 |

> 也可在注册页新建账号，注册后密码以哈希形式保存。

## 九、交付文档

| 文档 | 说明 |
| --- | --- |
| `agents.md` | 技术栈边界、命名规范、提交规范、验收清单 |
| `24001011030-李汶静-提示词记录.md` | 12 条关键提示词与产出记录 |
| `24001011030-李汶静-接口文档.md` | 统一响应、状态码、全部接口与示例 |
| `24001011030-李汶静-数据库设计.md` | 逻辑表结构、字段、localStorage 与测试数据 |

## 十、说明

- 页面图片全部由后端图片接口 `/api/img/` 返回，前端目录内不含任何图片与数据文件；不含带文字的截图图片。
- 所有页面标题均包含「学号 + 姓名」，每个 HTML / CSS / JS 文件头部包含作者信息。
- 后台图表使用本地 SVG / CSS 绘制，未引入任何 CDN 图表库。
- 项目保留完整的 Git 提交历史，提交信息遵循 Conventional Commits。
