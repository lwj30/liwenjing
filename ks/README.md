# 快手短视频 APP 网页复刻

《高级网页设计 I》期末项目，使用原生 HTML、CSS、JavaScript 制作的移动端短视频应用多页原型。页面数据通过本地 JSON Mock 接口读取，所有页面、脚本、样式和图片素材均保存在项目目录中。

> 提交前必须把页面标题中的“学号待填写”“姓名待填写”改为本人真实信息。当前选择器和函数使用 `xing_` 前缀；请将 `xing` 全局替换为本人姓氏拼音，满足课程命名要求。

## 页面

- `index.html`：首页作品信息流，支持加载更多、点赞、收藏。
- `category.html`：作品分类栏目，支持原生 Tab 筛选。
- `detail.html?id=w01`：作品详情、互动和评论弹窗。
- `profile.html`：创作者主页及用户作品。
- `setting.html`：个人设置表单与字段校验。
- `admin.html`：作品管理、确认下架、用户管理入口。
- `search.html`：按标题、创作者和分类搜索。
- `message.html`：消息列表。

## 技术架构

- HTML：每个页面独立，使用语义化标签和 Flex/Grid 布局，无表格布局。
- CSS：`css/style.css`，原生响应式样式；自定义选择器以 `xing_` 开头。
- JavaScript：`js/app.js`，原生 ES6+，使用 `fetch` 读取本地 JSON。
- Mock 数据：`data/` 下的 JSON 文件。
- 静态素材：`images/` 下的纯矢量 SVG，不使用网络图片、CDN、外部字体或第三方 CSS/JS 库。

## 本地接口

| 页面用途 | 本地接口 | 使用方式 |
| --- | --- | --- |
| 首页作品列表 | `data/works.json` | `fetch('data/works.json')` |
| 栏目作品分类 | `data/categories.json` | `fetch('data/categories.json')` 并结合作品列表筛选 |
| 作品详情 | `data/details.json` | `fetch('data/details.json')`，结合 URL 参数 `id` 读取详情文案 |
| 用户个人信息 | `data/user.json` | `fetch('data/user.json')` |
| 评论列表 | `data/comments.json` | `fetch('data/comments.json')` |

详情页同时读取作品基础信息、独立详情文案与评论列表。所有接口都是静态站点兼容的本地 JSON 文件，不依赖服务端查询参数。

## 运行

不要直接双击 HTML 文件，因为浏览器会限制 `file://` 页面使用 `fetch`。在项目根目录启动任意本地静态 HTTP 服务，例如：

```powershell
python -m http.server 8000
```

然后访问 <http://localhost:8000/>。也可使用 VS Code Live Server 等本地静态服务扩展；项目本身没有运行时依赖。

## 命名和提交前检查

1. 将所有 HTML `<title>` 中的“学号待填写”“姓名待填写”替换为真实学号和姓名。
2. 在 HTML、CSS、JavaScript 中将 `xing` 前缀替换为本人姓氏拼音，确认所有 class/id、变量和函数命名符合课程要求。
3. 本地逐页检查导航、分类筛选、点赞/收藏、加载更多、表单校验、弹窗和侧边菜单。
4. 按课程要求创建 GitHub/Gitee 公共仓库，推送真实开发过程中的提交。建议提交信息使用 `feat: add local mock feed`、`feat: implement category filtering`、`docs: add setup guide` 等语义化格式。当前目录未初始化 Git，也未连接个人远程仓库；公开发布和个人提交历史需要使用者自己的账号完成。
