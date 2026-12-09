// ==========================================================================
// 潮汐笔记 · TideLog —— 公共脚本
// 提供：主题切换、日期与文案工具、封面 / 卡片模板、滚动动效、页头状态
// 无依赖，直接以 <script defer> 引入。
// ==========================================================================

window.Tide = (function () {
  "use strict";

  const THEME_KEY = "tidelog.theme";
  const ACCENTS = ["teal", "amber", "violet", "ocean", "rose"];

  /* ---------------- 数据工具 ---------------- */

  function articles() {
    const list = Array.isArray(window.ARTICLES) ? window.ARTICLES.slice() : [];
    return list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function bySlug(slug) {
    return articles().find((item) => item.slug === slug) || null;
  }

  function dateParts(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!match) return { year: "——", month: 0, day: 0 };
    return { year: match[1], month: Number(match[2]), day: Number(match[3]) };
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  function formatDate(iso) {
    const d = dateParts(iso);
    return d.year + " 年 " + d.month + " 月 " + d.day + " 日";
  }

  function monthDay(iso) {
    const d = dateParts(iso);
    return { month: pad(d.month), day: pad(d.day) };
  }

  function readLabel(article) {
    const minutes = Number(article && article.readMinutes) || 5;
    return minutes + " 分钟";
  }

  function tagsOf(list) {
    const counts = new Map();
    list.forEach((article) => {
      (article.tags || []).forEach((tag) => {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "zh-CN"))
      .map((entry) => entry[0]);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function accentOf(article) {
    const accent = article && article.accent;
    return ACCENTS.indexOf(accent) >= 0 ? accent : "teal";
  }

  function articleUrl(article) {
    return "./post.html?slug=" + encodeURIComponent(article.slug);
  }

  /* ---------------- 模板 ---------------- */

  // 渐变封面：不使用任何图片资源，靠 data-accent 切换配色
  function cover(article, options) {
    const opts = options || {};
    const d = monthDay(article.date);
    const index = opts.index ? '<span class="cover__index">' + escapeHtml(opts.index) + "</span>" : "";
    const caption = opts.caption || (article.tags || []).join(" · ");
    return (
      '<div class="cover ' + (opts.className || "") + '" data-accent="' + accentOf(article) + '">' +
      index +
      '<span class="cover__date">' + d.month + "<small>/</small>" + d.day + "</span>" +
      '<span class="cover__caption">' + escapeHtml(caption) + "</span>" +
      "</div>"
    );
  }

  function metaLine(article) {
    const d = dateParts(article.date);
    return (
      '<span class="meta-date">' + d.month + " 月 " + d.day + " 日</span>" +
      '<span class="dot" aria-hidden="true"></span>' +
      "<span>" + readLabel(article) + "</span>"
    );
  }

  function tagChips(tags, accentFirst) {
    return (tags || [])
      .map(function (tag, i) {
        return '<span class="tag' + (accentFirst && i === 0 ? " tag--accent" : "") + '">' +
          escapeHtml(tag) + "</span>";
      })
      .join("");
  }

  // 首页网格卡片
  function card(article, index) {
    const delay = (index || 0) * 45;
    return (
      '<li class="grid__item" data-reveal style="transition-delay:' + delay + 'ms">' +
      '<a class="card" href="' + articleUrl(article) + '">' +
      cover(article, { className: "card__cover" }) +
      '<span class="card__body">' +
      '<span class="card__meta">' + metaLine(article) + "</span>" +
      '<span class="card__title">' + escapeHtml(article.title) + "</span>" +
      '<span class="card__excerpt">' + escapeHtml(article.excerpt || "") + "</span>" +
      '<span class="card__tags">' + tagChips(article.tags, true) + "</span>" +
      "</span>" +
      "</a>" +
      "</li>"
    );
  }

  // 首页大卡片
  function featured(article, rank) {
    const number = rank ? "NO." + String(rank).padStart(2, "0") : "FEATURED";
    return (
      '<a class="featured" href="' + articleUrl(article) + '">' +
      cover(article, { className: "featured__cover", index: number }) +
      '<span class="featured__body">' +
      '<span class="featured__kicker">' + escapeHtml((article.tags || [])[0] || "本期精选") + " · 本期精选</span>" +
      '<span class="featured__title">' + escapeHtml(article.title) + "</span>" +
      '<span class="featured__excerpt">' + escapeHtml(article.excerpt || "") + "</span>" +
      '<span class="card__meta">' + metaLine(article) + "</span>" +
      "</span>" +
      "</a>"
    );
  }

  /* ---------------- 主题 ---------------- */

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0e1013" : "#faf8f3");
    const button = document.querySelector("[data-theme-toggle]");
    if (button) {
      button.setAttribute("aria-pressed", isDark ? "true" : "false");
      button.setAttribute("aria-label", isDark ? "切换到浅色模式" : "切换到深色模式");
      button.setAttribute("title", isDark ? "切换到浅色模式" : "切换到深色模式");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (error) {
        /* file:// 或隐私模式下可能不可用，忽略即可 */
      }
    }
  }

  function initTheme() {
    applyTheme(currentTheme(), false);
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;
    button.addEventListener("click", function () {
      applyTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  }

  /* ---------------- 页面通用行为 ---------------- */

  function initHeader() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const sync = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
  }

  let revealObserver = null;

  function initReveal() {
    const nodes = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) {
        node.classList.add("is-visible");
      });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
      );
    }
    nodes.forEach(function (node) {
      if (!node.classList.contains("is-visible")) revealObserver.observe(node);
    });
  }

  function initFooter() {
    const year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  function initSearchShortcut() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const input = document.querySelector("[data-search-input]");
      if (!input) return;
      const target = event.target;
      const typing = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (typing) return;
      event.preventDefault();
      input.focus();
      input.select();
    });
  }

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    initTheme();
    initHeader();
    initFooter();
    initSearchShortcut();
    initReveal();
  });

  return {
    articles: articles,
    bySlug: bySlug,
    dateParts: dateParts,
    formatDate: formatDate,
    monthDay: monthDay,
    readLabel: readLabel,
    tagsOf: tagsOf,
    escapeHtml: escapeHtml,
    accentOf: accentOf,
    articleUrl: articleUrl,
    cover: cover,
    card: card,
    featured: featured,
    theme: currentTheme,
    applyTheme: applyTheme,
    initReveal: initReveal,
  };
})();

/* ==========================================================================
   文章数据加载器
   data/articles.js 里给出 TIDE_ARTICLE_FILES 清单，这里按清单逐个注入
   <script> 加载，全部就绪后通知各页面渲染。这样新增文章只需要：
   加一个数据文件 + 在清单里加一行，不用碰 HTML。
   ========================================================================== */

(function () {
  "use strict";

  const Tide = window.Tide;
  if (!Tide) return;

  const files = Array.isArray(window.TIDE_ARTICLE_FILES)
    ? window.TIDE_ARTICLE_FILES.slice()
    : [];
  let pending = files.length;
  let finished = false;
  const queue = [];

  function finish() {
    if (finished) return;
    finished = true;
    const callbacks = queue.splice(0, queue.length);
    callbacks.forEach(function (callback) {
      try {
        callback();
      } catch (error) {
        console.error("[Tide] 页面渲染出错：", error);
      }
    });
  }

  // 页面脚本通过它拿到"数据已就绪"的时机
  Tide.onArticlesReady = function (callback) {
    if (finished) callback();
    else queue.push(callback);
  };

  if (!files.length) {
    finish();
    return;
  }

  // 兜底：某个数据文件一直不返回时，用已加载的部分先渲染，避免白屏
  window.setTimeout(function () {
    if (!finished) {
      console.warn("[Tide] 文章数据加载超时，先用已加载的内容渲染");
      finish();
    }
  }, 2500);

  files.forEach(function (src) {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.onload = function () {
      if (--pending <= 0) finish();
    };
    script.onerror = function () {
      console.error("[Tide] 文章数据加载失败：" + src);
      if (--pending <= 0) finish();
    };
    document.head.appendChild(script);
  });
})();
