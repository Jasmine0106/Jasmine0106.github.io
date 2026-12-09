// ==========================================================================
// 潮汐笔记 · 文章页
// 读取 ?slug=xxx，渲染标题 / 封面 / 正文 / 目录 / 上一篇下一篇 / 阅读进度
// ==========================================================================

(function () {
  "use strict";

  const Tide = window.Tide;
  if (!Tide) return;

  // 等 data/articles.js 清单里的文章全部加载完再渲染
  Tide.onArticlesReady(function () {
  const postEl = document.getElementById("post");
  const missingEl = document.getElementById("postMissing");
  if (!postEl) return;

  const params = new URLSearchParams(window.location.search);
  const requested = params.get("slug");
  const posts = Tide.articles();
  const post = requested ? Tide.bySlug(requested) : posts[0];

  /* ---------- 找不到文章 ---------- */

  if (!post) {
    if (missingEl) {
      missingEl.hidden = false;
      missingEl.innerHTML =
        '<div class="wrap">' +
        '<p class="notfound__code">404</p>' +
        '<h1 class="notfound__title">这篇笔记被潮水带走了</h1>' +
        '<p class="notfound__text">你打开的链接可能已经失效，也可能从来没有存在过。回首页看看还在的那些吧。</p>' +
        '<a class="btn" href="./index.html">返回首页</a>' +
        "</div>";
    }
    document.title = "笔记不存在 · 潮汐笔记";
    return;
  }

  const index = posts.indexOf(post);
  const newer = index > 0 ? posts[index - 1] : null; // 日期更晚（更新）的一篇
  const older = index < posts.length - 1 ? posts[index + 1] : null; // 日期更早的一篇

  /* ---------- 头部 ---------- */

  const tagMarkup = function (tags) {
    return (tags || [])
      .map(function (tag, i) {
        return '<span class="tag' + (i === 0 ? " tag--accent" : "") + '">' +
          Tide.escapeHtml(tag) + "</span>";
      })
      .join("");
  };

  document.title = post.title + " · 潮汐笔记";

  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute("content", post.excerpt || post.title);

  document.getElementById("postTags").innerHTML = tagMarkup(post.tags);
  document.getElementById("postTitle").textContent = post.title;

  const subtitle = document.getElementById("postSubtitle");
  if (post.subtitle) subtitle.textContent = post.subtitle;
  else subtitle.hidden = true;

  document.getElementById("postMeta").innerHTML =
    "<span>" + Tide.escapeHtml(Tide.formatDate(post.date)) + "</span>" +
    '<span class="dot" aria-hidden="true"></span>' +
    "<span>" + Tide.readLabel(post) + "阅读</span>" +
    '<span class="dot" aria-hidden="true"></span>' +
    "<span>林澈</span>";

  document.getElementById("postCoverSlot").innerHTML = Tide.cover(post, {
    className: "post-cover",
    index: "NO." + String(index + 1).padStart(2, "0"),
  });

  /* ---------- 正文与目录 ---------- */

  const body = document.getElementById("postBody");
  body.innerHTML = post.body || "<p>（这篇还没有正文。）</p>";

  const headings = Array.prototype.slice.call(body.querySelectorAll("h2"));
  const toc = document.getElementById("toc");
  const tocList = document.getElementById("tocList");
  const tocLinks = [];

  if (headings.length >= 2 && toc && tocList) {
    toc.hidden = false;
    tocList.innerHTML = headings
      .map(function (heading, i) {
        const id = "section-" + (i + 1);
        heading.id = id;
        return '<li><a class="toc__link" href="#' + id + '" data-toc="' + id + '">' +
          Tide.escapeHtml(heading.textContent) + "</a></li>";
      })
      .join("");
    Array.prototype.forEach.call(tocList.querySelectorAll(".toc__link"), function (link) {
      tocLinks.push(link);
    });
  }

  /* ---------- 页脚：标签、复制链接、上下篇 ---------- */

  const footTags = document.getElementById("postFootTags");
  footTags.innerHTML =
    '<span class="post-foot__label">标签</span>' +
    tagMarkup(post.tags) +
    '<button class="copy-btn" type="button" data-copy>' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="9" y="9" width="11" height="11" rx="2.5" />' +
    '<path d="M6.5 15H5.2A2.2 2.2 0 0 1 3 12.8V5.2A2.2 2.2 0 0 1 5.2 3h7.6A2.2 2.2 0 0 1 15 5.2V6.5" />' +
    "</svg>" +
    "<span>复制链接</span>" +
    "</button>";

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  function fallbackCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        ok ? resolve() : reject(new Error("copy failed"));
      } catch (error) {
        reject(error);
      }
    });
  }

  const copyBtn = footTags.querySelector("[data-copy]");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const label = copyBtn.querySelector("span");
      copyText(window.location.href).then(
        function () {
          copyBtn.classList.add("is-done");
          label.textContent = "已复制";
          window.setTimeout(function () {
            copyBtn.classList.remove("is-done");
            label.textContent = "复制链接";
          }, 1800);
        },
        function () {
          label.textContent = "复制失败";
          window.setTimeout(function () {
            label.textContent = "复制链接";
          }, 1800);
        }
      );
    });
  }

  function navItem(target, direction) {
    const label = direction === "newer" ? "较新一篇" : "较早一篇";
    if (!target) {
      return '<span class="post-nav__item post-nav__item--empty">' +
        (direction === "newer" ? "已经是最新的一篇" : "已经是最早的一篇") +
        "</span>";
    }
    const cls = direction === "older" ? " post-nav__item--next" : "";
    return '<a class="post-nav__item' + cls + '" href="' + Tide.articleUrl(target) + '">' +
      '<span class="post-nav__label">' + label + "</span>" +
      '<span class="post-nav__title">' + Tide.escapeHtml(target.title) + "</span>" +
      "</a>";
  }

  document.getElementById("postNav").innerHTML =
    navItem(newer, "newer") + navItem(older, "older");

  /* ---------- 阅读进度 + 目录高亮 ---------- */

  const progress = document.getElementById("progress");
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progress) progress.style.width = (ratio * 100).toFixed(2) + "%";

      if (tocLinks.length) {
        let activeIndex = -1;
        headings.forEach(function (heading, i) {
          if (heading.getBoundingClientRect().top <= 120) activeIndex = i;
        });
        tocLinks.forEach(function (link, i) {
          link.classList.toggle("is-active", i === activeIndex);
        });
      }
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- 显示 ---------- */

  postEl.hidden = false;
  });
})();
