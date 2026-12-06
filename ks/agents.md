# agents.md · 项目开发约定

> 项目：快手 APP 移动端仿写（《高级网页设计 I》三级项目）
> 作者：24001011030 李汶静
> 本文件用于约束后续参与本项目的 AI/开发者，保持代码风格与交付要求一致。

## 1. 技术栈边界

- 仅使用原生 **HTML5 + CSS3 + JavaScript（ES6+）**。
- 禁止引入任何第三方框架或库（Vue / React / jQuery / Bootstrap / Tailwind 等）。
- 禁止使用 CDN，所有图片、字体、脚本必须放在本地 `img/`、`css/`、`js/` 目录。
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
ks/
├── *.html            页面
├── css/style.css     全站唯一样式表
├── js/               页面脚本与公共模块
├── data/             JSON 数据与 file:// 降级备份
├── img/              本地图片资源
├── agents.md         本约定
├── README.md         项目说明
└── 24001011030-李汶静-*.md  交付文档
```

## 4. 数据与接口约定

- 页面数据必须来自 `data/*.json`，通过 `liFetchJSON()` 读取，不允许把列表数据硬编码进 HTML。
- 接口统一响应格式：

```js
{ code: 0, message: 'ok', data: {} }
```

- `code = 0` 表示成功；`401` 未登录；`1001` 未注册；`1002` 禁用；`1003` 密码错误；`1004` 手机号已注册；`404` 数据不存在。
- 后台增删改通过 `liApi.adminSave / adminDelete` 写入 `localStorage`，刷新后仍然生效。
- 新增字段时必须同步更新 `data/fallback.js`，保证 `file://` 直接打开也能渲染。

## 5. 登录与权限

- 登录成功后签发 token（Base64 JSON，7 天有效期），保存在 `localStorage` 的 `li_token_v1`。
- 密码不得明文存储，统一使用 `liHashPwd()`（SHA-256，`file://` 下回退 FNV-1a）。
- 后台 `admin.html` 必须调用 `liApi.adminAuth()`，未登录跳转 `login.html?redirect=admin.html`。
- 删除用户时禁止删除当前登录账号。

## 6. AI 能力约定

- AI 功能位于详情页（`js/ai.js`），默认本地演示模式，不依赖外网。
- 如需接入真实模型，只修改 `LI_AI_CONFIG` 的 `endpoint / apiKey / model`，不要改动 UI 结构。
- 在线调用失败必须自动回退本地演示，不允许出现空白或报错弹窗。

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
cd ks
python -m http.server 8790
# 打开 http://localhost:8790/index.html
```

演示账号：`13900000000 / admin123`（管理员）。

## 10. 验收自检清单

- [ ] 页面 ≥ 8 个（不含后台），含首页 / 列表 / 详情 / 登录 / 注册 / 我的。
- [ ] ≥ 5 个数据接口，含列表、详情、搜索，统一响应格式。
- [ ] ≥ 6 个 JS 效果，覆盖至少 3 类。
- [ ] ≥ 3 处动画，覆盖至少 2 类（canvas / transition / animation）。
- [ ] 登录注册可用、表单校验、登录态持久化、密码哈希。
- [ ] 后台 3 个实体均支持列表 / 搜索 / 分页 / 新增 / 编辑 / 删除。
- [ ] 后台图表数据来自统计接口，不是写死的静态数字。
- [ ] 至少 1 个 AI 能力，并说明用途、实现方式与效果。
- [ ] 所有资源本地化，无 CDN。
- [ ] 文件头注释、`li` 命名前缀、`agents.md` 齐全。
