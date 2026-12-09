// ==========================================================================
// 潮汐笔记 · 归档页
// ==========================================================================

(function () {
  "use strict";

  const Tide = window.Tide;
  if (!Tide) return;

  // 等 data/articles.js 清单里的文章全部加载完再渲染
  Tide.onArticlesReady(function () {
  const box = document.getElementById("archiveList");
  const metrics = document.getElementById("archiveMetrics");
  if (!box) return;

  const posts = Tide.articles();
  const tags = Tide.tagsOf(posts);
  const byYear = new Map();

  posts.forEach(function (post) {
    const year = String(post.date).slice(0, 4);
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(post);
  });

  const years = Array.from(byYear.keys()).sort(function (a, b) {
    return b.localeCompare(a);
  });

  if (metrics) {
    const earliest = posts.length ? String(posts[posts.length - 1].date).slice(0, 4) : "——";
    const latest = posts.length ? String(posts[0].date).slice(0, 4) : "——";
    const span = posts.length ? earliest + (earliest === latest ? "" : " — " + latest) : "——";
    metrics.innerHTML =
      "<span><strong>" + posts.length + "</strong> 篇笔记</span>" +
      "<span><strong>" + tags.length + "</strong> 个标签</span>" +
      "<span>时间跨度 <strong>" + Tide.escapeHtml(span) + "</strong> 年</span>";
  }

  if (!posts.length) {
    box.innerHTML =
      '<div class="empty" style="margin-top:32px">' +
      '<p class="empty__title">还没有文章</p>' +
      '<p class="empty__text">在 data/posts/ 里加一篇，然后刷新这里。</p>' +
      "</div>";
    return;
  }

  box.innerHTML = years
    .map(function (year) {
      const items = byYear.get(year);
      const rows = items
        .map(function (post) {
          const d = Tide.monthDay(post.date);
          const tagText = (post.tags || []).join(" · ");
          return (
            '<li><a class="archive-row" href="' + Tide.articleUrl(post) + '">' +
            '<span class="archive-row__date">' + d.month + "·" + d.day + "</span>" +
            '<span class="archive-row__title">' + Tide.escapeHtml(post.title) + "</span>" +
            '<span class="archive-row__tags">' + Tide.escapeHtml(tagText) + "</span>" +
            "</a></li>"
          );
        })
        .join("");

      return (
        '<section class="archive-year">' +
        '<div class="archive-year__head" data-reveal>' +
        '<span class="archive-year__num">' + year + "</span>" +
        '<span class="archive-year__count">' + items.length + " 篇</span>" +
        "</div>" +
        '<ul class="archive-list">' + rows + "</ul>" +
        "</section>"
      );
    })
    .join("");

  Tide.initReveal();
  });
})();
