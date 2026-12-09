// ==========================================================================
// 潮汐笔记 · 首页：精选、统计、标签筛选、搜索
// ==========================================================================

(function () {
  "use strict";

  const Tide = window.Tide;
  if (!Tide) return;

  // 等 data/articles.js 清单里的文章全部加载完再渲染
  Tide.onArticlesReady(function () {
  const grid = document.getElementById("postGrid");
  if (!grid) return;

  const ALL_TAG = "全部";
  const featuredSection = document.getElementById("featuredSection");
  const featuredSlot = document.getElementById("featuredSlot");
  const chipsBox = document.getElementById("tagChips");
  const searchInput = document.getElementById("q");
  const resultCount = document.getElementById("resultCount");
  const heroMeta = document.getElementById("heroMeta");
  const heroLatest = document.getElementById("heroLatest");

  const posts = Tide.articles();
  const featuredPost = posts.find(function (post) {
    return post.featured;
  }) || posts[0] || null;
  const tags = Tide.tagsOf(posts);

  let activeTag = ALL_TAG;
  let keyword = "";

  /* ---------- 顶部统计与「最新一篇」 ---------- */

  function renderHero() {
    if (!heroMeta) return;
    const latest = posts[0];
    const updated = latest ? Tide.formatDate(latest.date) : "——";
    heroMeta.innerHTML =
      "<span>已发布 <b>" + posts.length + "</b> 篇</span>" +
      '<span class="dot" aria-hidden="true"></span>' +
      "<span><b>" + tags.length + "</b> 个标签</span>" +
      '<span class="dot" aria-hidden="true"></span>' +
      "<span>更新于 " + Tide.escapeHtml(updated) + "</span>";

    if (!heroLatest || !latest) return;
    heroLatest.hidden = false;
    heroLatest.setAttribute("href", Tide.articleUrl(latest));
    heroLatest.innerHTML =
      '<span class="hero__latest-label">最新一篇</span>' +
      '<span class="hero__latest-title">' + Tide.escapeHtml(latest.title) + "</span>" +
      '<span class="hero__latest-arrow">阅读全文' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" /></svg>' +
      "</span>";
  }

  /* ---------- 精选大卡片 ---------- */

  function renderFeatured() {
    if (!featuredSection || !featuredSlot || !featuredPost) return;
    featuredSection.hidden = false;
    const rank = posts.indexOf(featuredPost) + 1;
    featuredSlot.innerHTML = Tide.featured(featuredPost, rank);
  }

  /* ---------- 筛选 ---------- */

  function buildChips() {
    if (!chipsBox) return;
    const names = [ALL_TAG].concat(tags);
    chipsBox.innerHTML = names
      .map(function (name) {
        return (
          '<li><button class="chip" type="button" data-tag="' + Tide.escapeHtml(name) +
          '" aria-pressed="' + (name === activeTag) + '">' + Tide.escapeHtml(name) + "</button></li>"
        );
      })
      .join("");

    chipsBox.addEventListener("click", function (event) {
      const button = event.target.closest("[data-tag]");
      if (!button) return;
      activeTag = button.getAttribute("data-tag");
      Array.prototype.forEach.call(chipsBox.querySelectorAll(".chip"), function (chip) {
        chip.setAttribute("aria-pressed", String(chip === button));
      });
      renderList();
    });
  }

  function matches(post) {
    if (activeTag !== ALL_TAG && (post.tags || []).indexOf(activeTag) === -1) return false;
    if (!keyword) return true;
    const haystack = [post.title, post.subtitle, post.excerpt, (post.tags || []).join(" ")]
      .join(" ")
      .toLowerCase();
    return haystack.indexOf(keyword) >= 0;
  }

  function renderList() {
    const filtering = activeTag !== ALL_TAG || keyword !== "";
    let pool = posts.filter(matches);

    // 未筛选时，精选文章在大卡片里出现，网格里就不重复
    if (!filtering && featuredPost) {
      pool = pool.filter(function (post) {
        return post !== featuredPost;
      });
    }

    if (featuredSection) featuredSection.hidden = filtering || !featuredPost;

    if (!pool.length) {
      const isSearch = keyword !== "";
      grid.innerHTML =
        '<li class="empty">' +
        '<p class="empty__title">' + (isSearch ? "没有找到匹配的文章" : "这个标签下暂时是空的") + "</p>" +
        '<p class="empty__text">换一个关键词，或者看全部文章。</p>' +
        '<button class="empty__reset" type="button" data-reset>清除筛选</button>' +
        "</li>";
      resultCount.textContent = "0 篇";
      const reset = grid.querySelector("[data-reset]");
      if (reset) reset.addEventListener("click", function () {
        resetAll();
      });
    } else {
      grid.innerHTML = pool.map(function (post, index) {
        return Tide.card(post, index);
      }).join("");
      resultCount.textContent = (filtering ? "筛选出 " : "共 ") + pool.length + " 篇";
    }

    Tide.initReveal();
  }

  function resetAll() {
    activeTag = ALL_TAG;
    keyword = "";
    if (searchInput) searchInput.value = "";
    Array.prototype.forEach.call(document.querySelectorAll("#tagChips .chip"), function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-tag") === ALL_TAG));
    });
    renderList();
  }

  /* ---------- 搜索 ---------- */

  let timer = 0;
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      window.clearTimeout(timer);
      const value = searchInput.value;
      timer = window.setTimeout(function () {
        keyword = value.trim().toLowerCase();
        renderList();
      }, 120);
    });
    searchInput.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        searchInput.value = "";
        keyword = "";
        renderList();
        searchInput.blur();
      }
    });
  }

  /* ---------- 启动 ---------- */

  renderHero();
  renderFeatured();
  buildChips();
  renderList();
  });
})();
