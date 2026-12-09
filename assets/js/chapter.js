/* Chapter page — renders one chapter with its films first, then every plate. */
(() => {
  "use strict";

  const DATA = window.PORTFOLIO;
  if (!DATA) return;

  const categories = DATA.categories;
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("c");
  let categoryIndex = categories.findIndex((category) => category.id === requested);
  if (categoryIndex < 0) categoryIndex = 0;
  const category = categories[categoryIndex];

  const $ = (selector) => document.querySelector(selector);
  const pad = (value) => String(value).padStart(2, "0");
  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  const set = (selector, value) => {
    const node = $(selector);
    if (node) node.textContent = value;
  };

  document.title = `${category.title} — 郑铠妤 KAIYU`;
  document.body.dataset.chapter = category.id;

  set("#chapterKicker", `CHAPTER ${category.num} / ${category.en}`);
  set("#chapterCount", `${pad(categoryIndex + 1)} / ${pad(categories.length)}`);
  set("#chapterNum", category.num);
  set("#chapterTitle", category.title);
  set("#chapterHand", category.noteTitle);
  set("#chapterDesc", category.desc);
  set("#workCount", `${pad(category.plates.length)} PIECES`);

  const tags = $("#chapterTags");
  if (tags) {
    tags.innerHTML = category.tags
      .map(
        (tag) =>
          `<li tabindex="0" role="button" aria-pressed="false">${esc(tag)}</li>`
      )
      .join("");

    tags.addEventListener("click", (event) => {
      const tag = event.target.closest("li");
      if (!tag) return;
      const active = tag.classList.toggle("is-active");
      tag.setAttribute("aria-pressed", String(active));
      tag.classList.remove("is-poking");
      void tag.offsetWidth;
      tag.classList.add("is-poking");
      window.setTimeout(() => tag.classList.remove("is-poking"), 520);
      if (typeof navigator.vibrate === "function") navigator.vibrate(8);
    });

    tags.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const tag = event.target.closest("li");
      if (!tag) return;
      event.preventDefault();
      tag.click();
    });
  }

  const films = [];
  category.plates.forEach((plate, plateIndex) => {
    (plate.videos || []).forEach((video) => {
      films.push({ plate, video, plateIndex });
    });
  });

  const filmSection = $("#filmSection");
  const filmGrid = $("#filmGrid");
  if (filmSection && filmGrid) {
    if (films.length) {
      filmSection.hidden = false;
      const filmWord = films.length === 1 ? "FILM" : "FILMS";
      set("#filmCount", `${pad(films.length)} ${filmWord} / ${pad(category.plates.length)} PIECES`);
      filmGrid.innerHTML = films
        .map(
          ({ plate, video }, index) => `
            <article class="film-card">
              <div class="film-frame">
                <video controls playsinline preload="metadata" poster="${esc(video.poster)}"
                       aria-label="${esc(plate.title)} ${esc(video.label)}">
                  <source src="${esc(video.src)}" type="video/mp4">
                  你的浏览器不支持 HTML5 视频。
                </video>
              </div>
              <div class="film-meta">
                <span class="film-label">FILM ${pad(index + 1)} / ${esc(category.en)}</span>
                <h3>${esc(plate.title)} <small>${esc(video.label)}</small></h3>
                <p>${esc(plate.role)}${video.duration ? ` · ${esc(video.duration)}` : ""}</p>
              </div>
            </article>
          `
        )
        .join("");
    } else {
      filmSection.hidden = true;
    }
  }

  const workGrid = $("#workGrid");
  if (workGrid) {
    const workTotal = category.plates.length;
    workGrid.classList.toggle("is-even-grid", workTotal > 2 && workTotal % 2 === 0);
    workGrid.innerHTML = category.plates
      .map((plate, index) => {
        const isSite = Boolean(plate.site);
        const hasVideos = Array.isArray(plate.videos) && plate.videos.length > 0;
        const isImageFirst = hasVideos || Boolean(plate.imageFirst);
        const isSiteOnly = isSite && !isImageFirst;
        const showSiteBadge = isSite && !plate.hideSiteBadge;
        const cardHref = isSiteOnly ? esc(plate.site) : `assets/img/full/${esc(plate.id)}.webp?v=2`;
        const cardTarget = isSiteOnly ? ' target="_blank" rel="noopener"' : "";
        const siteBadge = showSiteBadge
          ? isImageFirst
            ? `<span class="site-badge site-badge--link" role="link" tabindex="0" data-site-url="${esc(plate.site)}">访问网站 ↗</span>`
            : '<span class="site-badge">访问网站 ↗</span>'
          : "";
        return `
          <a class="chapter-work${isSiteOnly ? " chapter-work--site" : ""}${showSiteBadge && isImageFirst ? " chapter-work--badge" : ""}" href="${cardHref}"${cardTarget}
             ${isSiteOnly ? "" : "data-lightbox"}
             data-title="${esc(plate.title)}"
             data-role="${esc(plate.role)}"
             data-index="${pad(index + 1)} / ${pad(category.plates.length)}"
             aria-label="${isSiteOnly ? "访问网站" : "查看大图"}：${esc(plate.title)}，${esc(plate.role)}">>
            <figure>
              <span class="chapter-work-photo">
                <img src="assets/img/wide/${esc(plate.id)}.webp?v=2"
                     srcset="assets/img/thumb/${esc(plate.id)}.webp?v=2 900w, assets/img/wide/${esc(plate.id)}.webp?v=2 1800w"
                     sizes="(max-width: 720px) 94vw, 1180px"
                     width="1800" height="636"
                     alt="${esc(plate.title)} — ${esc(plate.role)}"
                     loading="lazy" decoding="async">
                ${siteBadge}
              </span>
              <figcaption>
                <span class="work-index">${pad(index + 1)} / ${pad(category.plates.length)}</span>
                <span class="work-title"><b>${esc(plate.title)}</b><em>${esc(plate.role)}</em></span>
                <span class="work-open" aria-hidden="true">↗</span>
              </figcaption>
            </figure>
          </a>
        `;
      })
      .join("");
  }

  const siteSection = $("#siteSection");
  const siteGrid = $("#siteGrid");
  if (siteSection && siteGrid) {
    const seenSites = new Set();
    const sitePlates = category.plates.filter((plate) => {
      if (!plate.site || seenSites.has(plate.site)) return false;
      seenSites.add(plate.site);
      return true;
    });
    if (sitePlates.length) {
      siteSection.hidden = false;
      set("#siteCount", `${pad(sitePlates.length)} ${sitePlates.length === 1 ? "LINK" : "LINKS"}`);
      siteGrid.innerHTML = sitePlates
        .map(
          (plate, index) => `
            <a class="chapter-site-link" href="${esc(plate.site)}" target="_blank" rel="noopener">
              <span class="chapter-site-kicker">LIVE SITE ${pad(index + 1)} / ${esc(category.en)}</span>
              <strong>${esc(plate.title)}</strong>
              <span class="chapter-site-role">${esc(plate.role)}</span>
              <span class="chapter-site-url">${esc(plate.site.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span>
              <b>访问网站 ↗</b>
            </a>
          `
        )
        .join("");
    }
  }

  const prev = categories[(categoryIndex - 1 + categories.length) % categories.length];
  const next = categories[(categoryIndex + 1) % categories.length];
  const prevLink = $("#prevChapter");
  const nextLink = $("#nextChapter");
  if (prevLink) {
    prevLink.href = `chapter.html?c=${prev.id}`;
    const label = prevLink.querySelector("strong");
    if (label) label.textContent = prev.title;
  }
  if (nextLink) {
    nextLink.href = `chapter.html?c=${next.id}`;
    const label = nextLink.querySelector("strong");
    if (label) label.textContent = next.title;
  }

  const lightbox = $("#chapterLightbox");
  const lightboxImage = $("#chapterLightboxImage");
  const lightboxClose = $("#chapterLightboxClose");
  const lightboxIndex = $("#chapterLightboxIndex");
  const lightboxTitle = $("#chapterLightboxTitle");
  const lightboxPrev = $("#chapterLightboxPrev");
  const lightboxNext = $("#chapterLightboxNext");
  let lastTrigger = null;
  let lightboxZoom = 1;

  const setLightboxZoom = (next) => {
    if (!lightbox || !lightboxImage) return;
    const target = next < 1.02 ? 1 : next;
    lightboxZoom = Math.min(3.5, Math.max(1, target));
    lightboxImage.style.transform = `scale(${lightboxZoom})`;
    lightbox.classList.toggle("is-zoomed", lightboxZoom > 1.01);
  };

  const resetLightboxZoom = () => {
    lightboxZoom = 1;
    if (lightboxImage) {
      lightboxImage.style.transform = "";
      lightboxImage.style.transformOrigin = "center center";
    }
    lightbox?.classList.remove("is-zoomed");
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    if (lightboxImage) lightboxImage.src = "";
    resetLightboxZoom();
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  };

  const openLightbox = (link) => {
    if (!lightbox || !lightboxImage) return;
    const image = link.querySelector("img");
    const narrow = window.matchMedia("(max-width: 720px)").matches;
    lightboxImage.src = narrow ? link.href.replace("/full/", "/wide/") : link.href;
    lightboxImage.alt = image ? image.alt : "";
    if (lightboxIndex) lightboxIndex.textContent = link.dataset.index || "";
    if (lightboxTitle) {
      lightboxTitle.textContent = `${link.dataset.title || ""} — ${link.dataset.role || ""}`;
    }
    lastTrigger = link;
    resetLightboxZoom();
    lightbox.hidden = false;
    document.body.classList.add("lightbox-open");
    lightboxClose?.focus({ preventScroll: true });
  };

  if (workGrid && lightbox) {
    workGrid.addEventListener("click", (event) => {
      const badge = event.target.closest(".site-badge--link");
      if (badge) {
        event.preventDefault();
        event.stopPropagation();
        window.open(badge.dataset.siteUrl, "_blank", "noopener");
        return;
      }
      const link = event.target.closest("[data-lightbox]");
      if (!link) return;
      event.preventDefault();
      openLightbox(link);
    });

    workGrid.addEventListener("keydown", (event) => {
      const badge = event.target.closest(".site-badge--link");
      if (!badge || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      event.stopPropagation();
      window.open(badge.dataset.siteUrl, "_blank", "noopener");
    });
  }

  const stepLightbox = (direction) => {
    if (!lightbox || lightbox.hidden || !workGrid) return;
    const links = [...workGrid.querySelectorAll("[data-lightbox]")];
    if (!links.length) return;
    const current = lastTrigger ? links.indexOf(lastTrigger) : -1;
    const index = current >= 0 ? current : direction > 0 ? -1 : 0;
    const target = links[(index + direction + links.length) % links.length];
    if (!target) return;
    openLightbox(target);
    if (lightboxImage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      lightboxImage.animate(
        [{ opacity: 0.25 }, { opacity: 1 }],
        { duration: 180, easing: "ease-out" }
      );
    }
  };

  lightboxPrev?.addEventListener("click", () => stepLightbox(-1));
  lightboxNext?.addEventListener("click", () => stepLightbox(1));

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  lightbox?.addEventListener("wheel", (event) => {
    if (!lightbox || lightbox.hidden || !lightboxImage) return;
    event.preventDefault();

    const rect = lightboxImage.getBoundingClientRect();
    if (rect.width && rect.height) {
      const originX = Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
      const originY = Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100));
      lightboxImage.style.transformOrigin = `${originX}% ${originY}%`;
    }

    setLightboxZoom(lightboxZoom * (event.deltaY < 0 ? 1.14 : 0.88));
  }, { passive: false });

  lightboxImage?.addEventListener("dblclick", () => {
    setLightboxZoom(lightboxZoom > 1.01 ? 1 : 2);
  });

  let swipeStartX = null;
  lightbox?.addEventListener("touchstart", (event) => {
    if (!lightbox || lightbox.hidden || lightboxZoom > 1.01) return;
    if (event.touches.length !== 1 || event.target.closest("button, a, video")) return;
    swipeStartX = event.touches[0].clientX;
  }, { passive: true });

  lightbox?.addEventListener("touchend", (event) => {
    if (swipeStartX === null) return;
    const delta = event.changedTouches[0].clientX - swipeStartX;
    swipeStartX = null;
    if (Math.abs(delta) > 55) stepLightbox(delta < 0 ? 1 : -1);
  }, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Escape") {
      closeLightbox();
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      stepLightbox(event.key === "ArrowRight" ? 1 : -1);
    }
  });

  const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (coarsePointer) {
    const interactive = "a, button, [role='button'], .chapter-work, .site-experience-card, .chapter-pager-link";
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType && event.pointerType !== "touch") return;
      const target = event.target.closest(interactive);
      if (!target) return;

      if (typeof navigator.vibrate === "function") navigator.vibrate(12);

      const ring = document.createElement("span");
      ring.className = "tap-ring";
      ring.style.left = `${event.clientX}px`;
      ring.style.top = `${event.clientY}px`;
      document.body.appendChild(ring);
      ring.addEventListener("animationend", () => ring.remove(), { once: true });
    }, { passive: true });
  }
})();
