# 潮汐笔记 · TideLog

一个纯静态的中文博客站点。没有框架、没有构建步骤、没有第三方依赖——双击 `index.html` 就能看。

## 快速预览

直接双击 `index.html`（`file://` 协议完全可用）。

想用本地服务器（某些浏览器对 `file://` 的剪贴板等能力有限制）：

```powershell
# 任选其一，在 tide-notes 目录里执行
python -m http.server 8080
# 然后访问 http://localhost:8080
```

## 目录结构

```
tide-notes/
├── index.html        首页：Hero、本期精选、标签筛选、搜索、全部文章
├── post.html         文章页：?slug=xxx 读取文章，含目录、阅读进度、上下篇
├── archive.html      归档页：按年份倒序平铺
├── about.html        关于页
├── 404.html          静态托管用的 404 页
├── assets/
│   ├── css/style.css 全部样式（设计变量 + 组件 + 响应式 + 打印样式）
│   └── js/
│       ├── site.js   公共脚本：主题、日期工具、封面/卡片模板、文章清单加载器
│       ├── home.js   首页：精选、筛选、搜索
│       ├── post.js   文章页：渲染、目录、进度条、复制链接、上下篇
│       └── archive.js 归档页：按年份分组
└── data/
    ├── articles.js   ★ 文章清单：新增文章只改这里（加一行路径）
    └── posts/
        ├── post-00.js ... post-06.js   一篇文章一个文件
```

> 维护只需要碰两处：`data/posts/` 里的文章文件、`data/articles.js` 里的清单。HTML 通常不用动。

## 新增一篇文章

1. 复制 `data/posts/post-00.js`，改名（例如 `post-07.js`）。字段说明：

   | 字段 | 说明 |
   | --- | --- |
   | `slug` | 文章地址里的唯一标识，小写英文短横线 |
   | `title` | 标题 |
   | `subtitle` | 副标题，显示在标题下方 |
   | `date` | 日期，`YYYY-MM-DD`，列表按它倒序 |
   | `tags` | 标签数组，第一个标签用强调色 |
   | `accent` | 封面配色：`teal` / `amber` / `violet` / `ocean` / `rose` |
   | `readMinutes` | 阅读时长（分钟），显示在卡片和文章页 |
   | `featured` | 设为 `true` 会出现在首页「本期精选」（建议只留一篇） |
   | `excerpt` | 摘要，70–120 字（首页卡片上显示 3 行） |
   | `body` | 正文 HTML 模板字符串，允许 `p h2 h3 blockquote ul ol li strong em a code pre hr` |

2. 在 `data/articles.js` 的 `TIDE_ARTICLE_FILES` 列表里加一行：

   ```js
   window.TIDE_ARTICLE_FILES = [
     "data/posts/post-00.js",
     // ...
     "data/posts/post-07.js",   // ← 新增这一行
   ];
   ```

   顺序不影响排序（渲染时按 `date` 倒序）。**不需要改任何 HTML 文件。**

3. 刷新页面即可。没有重新构建这一步。

> 注意：`body` 是模板字符串，正文里不要出现反引号 `` ` `` 和 `${`；需要展示代码时用 `<pre><code>` 包普通文字。

## 改文案与替换占位信息

- **站点名 / 副标题**：各页面 `<title>`、品牌区、Hero、`<footer>`。
- **作者名「林澈」**：`about.html` 正文、`assets/js/post.js`（文章页 meta 里写死的「林澈」）、页脚版权。
- **文章数据里的作者感**：`data/posts/*.js` 没有独立作者字段，署名统一由上面两处控制。
- **联系方式**：`about.html` 的「联系」卡片，把邮箱 / GitHub / RSS 换成自己的（目前是占位文本，刻意没有做成链接，避免死链）。
- **About 头像**：`about.html` 里 `.about-hero__avatar` 的「澈」字，可换成 `<img>` 或保留渐变方块。

## 功能清单

- 亮色 / 暗色主题：默认跟随系统，右上角可切换，选择存在 `localStorage`；也可用 `?theme=dark` 强制预览。
- 标签筛选 + 关键词搜索（标题、副标题、摘要、标签），快捷键 `/` 聚焦搜索框，`Esc` 清空。
- 文章页：根据 `<h2>` 自动生成目录、顶部阅读进度条、目录随滚动高亮、复制链接、上一篇 / 下一篇。
- 归档页：按年份分组，显示篇数、标签数与时间跨度。
- 响应式：1440 / 1024 / 768 / 390 宽度下均已验证。
- 可访问性：跳转链接、语义化地标、`aria-current`、`aria-pressed`、可见 focus 样式、`prefers-reduced-motion`。
- 打印：文章页隐藏导航 / 目录 / 进度条，正文转为适合打印的排版。
- 无外部请求：字体走系统栈，图标是内联 SVG，封面是 CSS 渐变，没有图片和统计脚本。

## 部署

把整个 `tide-notes/` 目录上传到任意静态托管即可（GitHub Pages、Cloudflare Pages、Netlify、对象存储、自己的 Nginx）。

- 若托管在子路径（如 `https://example.com/blog/`），当前相对路径 `./` 写法可以直接用。
- `404.html` 需要在托管平台设置成自定义 404 页（GitHub Pages / Cloudflare Pages 自动识别）。
- 若想要 SEO 更强的站点，可以后续补 `sitemap.xml` 和 `feed.xml`；这不影响现有功能。

## 已知取舍

- 文章数据是「每个文件 push 进全局数组，清单在 data/articles.js」：新增文章 = 新建一个数据文件 + 清单加一行，不需要改 HTML。好处是零构建、双击可用、单文件即单篇文章。
- 文章清单由 `site.js` 动态注入 `<script>` 加载，页面会等数据就绪再渲染（`file://` 和 http(s) 都实测可用）；若某个数据文件 404，会在控制台报错并用已加载的部分渲染，不会白屏。
- 列表 / 文章正文由 JS 渲染：禁用 JavaScript 时只能看到页面骨架（已加 `<noscript>` 提示）。要纯 HTML 内容，需要改成构建期生成。
- 没有评论、没有统计、没有分页。文章数量多（比如 100+）时，可以考虑写个小脚本自动生成 `<script>` 列表和归档页。
- 搜索框静止状态的描边只有 1.31:1，低于非文本控件建议的 3:1；键盘聚焦时会有 3px 强调色 ring。若在意这项，把 `--line`（输入框边框用色）换深一档即可。
- 封面是 CSS 渐变（无图片），小号元信息压在渐变上，最暗处背景已加 22% 的底部阴影，保证白色小字 ≥4.5:1。
