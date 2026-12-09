// ==========================================================================
// 潮汐笔记 · TideLog —— 文章清单（唯一需要维护的文件之一）
//
// 新增一篇文章的完整步骤：
//   1. 在 data/posts/ 里新建一个 .js 文件，内容参考 post-00.js（复制改名即可）；
//   2. 把它的路径加到下面 TIDE_ARTICLE_FILES 列表里（一行）；
//   3. 保存，刷新页面就发布了。
// 不需要改任何 HTML 文件，也不存在"改漏某个页面"的问题。
// ==========================================================================

window.ARTICLES = window.ARTICLES || [];

window.TIDE_ARTICLE_FILES = [
  "data/posts/post-00.js",
  "data/posts/post-01.js",
  "data/posts/post-02.js",
  "data/posts/post-03.js",
  "data/posts/post-04.js",
  "data/posts/post-05.js",
  "data/posts/post-06.js",
];
