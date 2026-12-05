# 快手 APP 页面仿写（高级网页设计 I 期末项目）

> 大连东软信息学院 · 《高级网页设计 I》期末试题
> 作者：李汶静　学号：24001011030

## 一、项目简介

本项目以「快手」移动端 APP 为原型，使用**原生 HTML5 + 原生 CSS3 + 原生 JavaScript** 完成一套包含 9 个页面的静态网站（含后台管理），实现了信息流、频道、内容详情、搜索、消息、个人主页、设置与后台审核等完整业务闭环。

页面整体为 480px 移动端视口，配色与版式参考快手客户端：白底、黑色主文字、`#ff2d4d` 品牌红，卡片圆角 10px，双列瀑布流信息流。

## 二、页面清单（共 13 页）

| 层级 | 文件 | 页面说明 |
| --- | --- | --- |
| 一级 | `index.html` | 网站首页 · 发现频道双列瀑布流 |
| 二级 | `follow.html` | 关注频道 · 常看的人 + 关注流 |
| 二级 | `category.html` | 同城频道 · 城市 + 子分类网格 |
| 三级 | `detail.html` | 内容详情 · 视频播放区 + 评论区 |
| 三级 | `search.html` | 搜索页 · 热门搜索 + 实时过滤 |
| 三级 | `message.html` | 消息页 · 消息分类 + 会话列表 |
| 一级 | `profile.html` | 我的 · 个人资料 + 作品九宫格 |
| 二级 | `setting.html` | 个人设置 · 账号 / 通知 / 通用 |
| 后台 | `admin.html` | 后台管理 · 数据看板 + 内容审核 |
| 一级 | `shop.html` | 商城首页 · 搜索 + 分类入口 + 商品瀑布流 |
| 三级 | `goods.html` | 商品详情 · 价格 / 优惠券 / 规格 / 购买 |
| 三级 | `drama.html` | 短剧播放 · 播放区 + 选集 + 评论 |
| 二级 | `hot.html` | 热榜 · 榜单 + 推荐信息流 |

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
├── admin.html          后台管理
├── shop.html           商城首页（一级）
├── goods.html          商品详情（三级）
├── drama.html          短剧播放（三级）
├── hot.html            热榜（二级）
├── css/
│   └── style.css       全局重置 + 公共组件 + 各页面布局
├── js/
│   ├── common.js       fetch 封装 / 轻提示 / 数字格式化 / 回到顶部
│   ├── home.js         首页信息流渲染
│   ├── follow.js       关注页渲染
│   ├── category.js     同城页渲染 + 子分类筛选
│   ├── detail.js       详情页渲染 + 点赞 / 收藏 / 关注
│   ├── search.js       搜索页实时过滤
│   ├── message.js      消息页渲染 + 已读
│   ├── profile.js      个人主页渲染
│   ├── setting.js      设置页开关
│   ├── admin.js        后台管理筛选 / 审核
│   ├── shop.js         商城首页渲染
│   ├── goods.js        商品详情渲染
│   ├── hot.js          热榜渲染
│   └── drama.js        短剧渲染
├── data/               本地 mock 数据（JSON）
│   ├── feed.json       首页信息流
│   ├── feed-follow.json 关注流
│   ├── category.json   同城内容
│   ├── detail.json     内容详情
│   ├── comments.json   评论列表
│   ├── messages.json   消息列表
│   ├── works.json      个人作品
│   ├── admin.json      后台列表与统计
│   ├── search.json     搜索索引
│   ├── user.json       当前用户
│   ├── shop.json       商城商品
│   ├── goods.json      商品详情
│   ├── hot.json        热榜与推荐流
│   ├── drama.json      短剧信息与评论
│   └── fallback.js     本地数据备份（file:// 直接打开时的降级方案）
├── img/                本地图片资源（JPG / SVG）
└── README.md
```

## 四、技术架构

- **HTML5**：语义化标签 `header / nav / main / section / article / figure / figcaption / footer`。
- **CSS3**：Flex 与 Grid 布局；不使用表格布局、不使用 float 布局；全局公共重置样式；样式复用（卡片、作者行、按钮、列表等公共类）。
- **JavaScript（ES6+）**：原生 `fetch` 请求本地 mock 数据；无任何第三方库、无框架、无插件。
- **图标**：全部使用内联 SVG 与本地 SVG 文件，不引用任何在线 CDN。
- **命名规范**：所有布局选择器统一使用姓名拼音前缀 `li_`（如 `.li_app`、`.li_nav`、`.li_card`、`.li_feed`、`.li_author`）。

## 五、JavaScript 效果清单（共 15 个）

1. 首页 / 关注页信息流由 `fetch` 拉取 JSON 动态渲染（数据驱动）。
2. 详情页点赞按钮切换状态并实时更新计数。
3. 详情页收藏按钮切换状态并实时更新计数。
4. 详情页关注作者按钮切换（`+` ↔ `✓`）。
5. 评论区点赞：点击切换并在原有点赞数上增减。
6. 消息页点击会话，清除未读红点并同步减少角标。
7. 搜索页输入关键词实时过滤结果（200ms 防抖 + 关键词高亮）。
8. 后台管理按状态筛选列表，并支持「审核通过 / 下架」操作。
9. 设置页开关切换提示、清除缓存、退出登录提示。
10. 通用「回到顶部」悬浮按钮（滚动超过一屏后显示）。
11. 商城首页分类切换高亮，商品卡片点击跳转对应商品详情。
12. 商品详情根据 URL 参数 `?id=` 渲染不同商品，加入购物车 / 立即购买提示。
13. 短剧页选集按钮点击切换高亮并提示当前集数。
14. 热榜页分类标签切换与榜单数据渲染。
15. 点击左上角三条横线打开侧边栏抽屉，支持遮罩点击、关闭按钮与 Esc 键关闭。

## 六、数据接口（本地 mock，fetch 访问）

| 数据文件 | 使用页面 | 说明 |
| --- | --- | --- |
| `data/feed.json` | 首页 | 双列信息流数据 |
| `data/feed-follow.json` | 关注页 | 常看的人 + 关注流 |
| `data/category.json` | 同城页 | 城市、子分类、内容网格 |
| `data/detail.json` | 详情页 | 视频信息与互动数据 |
| `data/comments.json` | 详情页 | 评论列表 |
| `data/messages.json` | 消息页 | 消息分类与会话 |
| `data/works.json` | 我的 | 作品九宫格 |
| `data/admin.json` | 后台管理 | 统计与内容列表 |
| `data/search.json` | 搜索页 | 搜索索引、热门词、历史 |
| `data/user.json` | 我的 | 用户资料 |
| `data/shop.json` | 商城首页 | 分类与商品列表 |
| `data/goods.json` | 商品详情 | 6 个商品的详情数据 |
| `data/hot.json` | 热榜 | 榜单与推荐流 |
| `data/drama.json` | 短剧页 | 剧集信息与评论 |

## 七、运行指南

由于页面使用 `fetch` 读取本地 JSON，推荐通过本地服务器访问：

**方式一：直接双击（最省事）**

双击 `index.html` 即可预览。浏览器在 `file://` 下会拦截 `fetch`，此时页面自动回退到 `data/fallback.js` 中的同一份备份数据，功能不受影响。

**方式二：Python 内置服务器**

```bash
cd ks
python -m http.server 8080
```

浏览器打开 <http://localhost:8080/index.html>。

**方式三：VS Code Live Server**

安装 Live Server 插件，右键 `index.html` → Open with Live Server。

**方式四：在线访问（GitHub Pages）**

<https://lwj30.github.io/liwenjing/ks/index.html>

## 八、说明

- 页面图片均来自本地 `img/` 目录，未使用任何网络资源；不含带文字的截图图片。
- 所有页面标题均包含「学号 + 姓名」，页面顶部注释包含课程、作者信息。
- 项目已托管于 GitHub，保留完整的开发提交历史。
