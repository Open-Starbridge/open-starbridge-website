const header = document.querySelector("[data-header]");
const menu = document.querySelector("[data-menu]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const transitionGrid = document.querySelector("[data-transition-grid]");
const preloader = document.querySelector("[data-preloader]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const communityFormUrl = "https://ycnnjbcvm5b9.feishu.cn/share/base/form/shrcnN5HMUsjQIyz3xIe7S7Bhpd";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const pad = (value) => String(value).padStart(2, "0");
const openCommunityForm = () => {
  window.open(communityFormUrl, "_blank", "noopener,noreferrer");
};

document.body.classList.add("ready");

const createTransitionGrid = () => {
  if (!transitionGrid || transitionGrid.children.length) return;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < 96; index += 1) {
    const cell = document.createElement("span");
    const row = Math.floor(index / 12);
    const col = index % 12;
    cell.style.setProperty("--d", `${(row + (11 - col)) * 18}ms`);
    fragment.appendChild(cell);
  }

  transitionGrid.appendChild(fragment);
};

const playTransitionGrid = () => {
  if (!transitionGrid || prefersReducedMotion) return;
  transitionGrid.classList.remove("in", "out");
  void transitionGrid.offsetWidth;
  transitionGrid.classList.add("in");
  window.setTimeout(() => {
    transitionGrid.classList.remove("in");
    transitionGrid.classList.add("out");
  }, 620);
  window.setTimeout(() => transitionGrid.classList.remove("out"), 1400);
};

createTransitionGrid();

const runPreloader = () => {
  if (!preloader) return;
  const percent = preloader.querySelector("[data-preloader-percent]");
  const duration = prefersReducedMotion ? 250 : 2200;
  const start = performance.now();
  document.documentElement.style.overflow = "hidden";

  const finish = () => {
    percent.textContent = "100%";
    playTransitionGrid();
    preloader.classList.add("hide");
    window.setTimeout(() => {
      preloader.remove();
      document.documentElement.style.overflow = "";
    }, prefersReducedMotion ? 260 : 950);
  };

  const tick = (now) => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    percent.textContent = `${Math.round(eased * 100)}%`;
    if (progress < 1) {
      requestAnimationFrame(tick);
      return;
    }
    window.setTimeout(finish, prefersReducedMotion ? 0 : 360);
  };

  requestAnimationFrame(tick);
};

runPreloader();

const setHeaderState = () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
};

let lastScrollY = window.scrollY;
const updateHeaderVisibility = () => {
  const currentY = window.scrollY;
  const delta = Math.abs(currentY - lastScrollY);
  const nearBottom = window.innerHeight + currentY > document.documentElement.scrollHeight - 160;

  if (!document.body.classList.contains("menu-open") && delta > 28) {
    header.classList.toggle("hidden", currentY > lastScrollY && currentY > 760 && !nearBottom);
    lastScrollY = currentY;
  }

  setHeaderState();
};

setHeaderState();
window.addEventListener("scroll", updateHeaderVisibility, { passive: true });

menuToggle.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("open");
  document.body.classList.toggle("menu-open", isOpen);
  header.classList.remove("hidden");
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-label", "Open menu");
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    playTransitionGrid();
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }, prefersReducedMotion ? 0 : 280);
  });
});

const manifestoReader = document.querySelector("[data-manifesto-reader]");
const manifestoScroll = document.querySelector("[data-manifesto-scroll]");
const manifestoClose = document.querySelector("[data-manifesto-close]");
let manifestoFrame = null;
let manifestoLastTime = 0;
let manifestoEffectTimer = null;

const pulseManifestoScrollEffect = () => {
  if (!manifestoReader.classList.contains("open")) return;
  manifestoReader.classList.add("scrolling");
  window.clearTimeout(manifestoEffectTimer);
  manifestoEffectTimer = window.setTimeout(() => {
    manifestoReader.classList.remove("scrolling");
  }, 520);
};

const stopManifestoPlayback = () => {
  if (manifestoFrame) cancelAnimationFrame(manifestoFrame);
  manifestoFrame = null;
  manifestoLastTime = 0;
};

const playManifestoPlayback = (time) => {
  if (!manifestoReader.classList.contains("open")) {
    stopManifestoPlayback();
    return;
  }

  if (!manifestoLastTime) manifestoLastTime = time;
  const delta = time - manifestoLastTime;
  manifestoLastTime = time;
  manifestoScroll.scrollTop += delta * 0.018;
  pulseManifestoScrollEffect();

  const nearEnd = manifestoScroll.scrollTop + manifestoScroll.clientHeight >= manifestoScroll.scrollHeight - 2;
  if (nearEnd) {
    stopManifestoPlayback();
    return;
  }

  manifestoFrame = requestAnimationFrame(playManifestoPlayback);
};

const startManifestoPlayback = () => {
  stopManifestoPlayback();
  if (prefersReducedMotion) return;
  manifestoFrame = requestAnimationFrame(playManifestoPlayback);
};

const openManifestoReader = () => {
  if (!manifestoReader || !manifestoScroll) return;
  playTransitionGrid();
  menu.classList.remove("open");
  document.body.classList.remove("menu-open");
  menuToggle.setAttribute("aria-label", "Open menu");
  manifestoReader.classList.add("open");
  manifestoReader.setAttribute("aria-hidden", "false");
  document.body.classList.add("reader-open");
  document.documentElement.style.overflow = "hidden";
  manifestoScroll.scrollTop = 0;
  window.setTimeout(startManifestoPlayback, prefersReducedMotion ? 0 : 520);
};

const closeManifestoReader = () => {
  if (!manifestoReader) return;
  stopManifestoPlayback();
  manifestoReader.classList.remove("open");
  manifestoReader.classList.remove("scrolling");
  window.clearTimeout(manifestoEffectTimer);
  manifestoReader.setAttribute("aria-hidden", "true");
  document.body.classList.remove("reader-open");
  document.documentElement.style.overflow = "";
};

document.querySelectorAll("[data-manifesto-open]").forEach((button) => {
  button.addEventListener("click", (event) => {
    event.preventDefault();
    openManifestoReader();
  });
});

manifestoClose.addEventListener("click", closeManifestoReader);
manifestoReader.addEventListener("click", (event) => {
  if (event.target === manifestoReader) closeManifestoReader();
});
manifestoScroll.addEventListener("scroll", pulseManifestoScrollEffect, { passive: true });
["wheel", "touchstart", "keydown"].forEach((eventName) => {
  manifestoScroll.addEventListener(eventName, stopManifestoPlayback, { passive: true });
});

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[character];
  });

const splitText = (element) => {
  if (!element || element.dataset.splitApplied === "true") return;
  const tokens = element.textContent.trim().match(/\s+|[A-Za-z0-9-]+|[\u4e00-\u9fff]|[^\s]/g) || [];
  if (!tokens.length) return;
  const offsets = [-140, 90, -90, 150, 120, -120];

  element.innerHTML = tokens
    .map((token, index) => {
      if (/^\s+$/.test(token)) return token;
      const y = offsets[index % offsets.length];
      const delay = 40 + index * 34;
      return `<span class="split-word" style="--word-y:${y}%;--word-scale:.94;--word-delay:${delay}ms"><span>${escapeHtml(
        token,
      )}</span></span>`;
    })
    .join("");

  element.dataset.splitApplied = "true";
  element.classList.add("text-ready");
};

document.querySelectorAll("h1, h2, h3").forEach(splitText);

const revealSelectors = [
  ".intro .section-kicker",
  ".intro-grid > *",
  ".split-image",
  ".split-copy > *",
  ".season-copy > *",
  ".season-panel",
  ".benefits-heading > *",
  ".benefit-card",
  ".metric",
  ".investment-copy > *",
  ".investment-table",
  ".section-heading > *",
  ".home-tabs",
  ".home-card",
  ".gallery-copy > *",
  ".gallery-item",
  ".journal article",
  ".faq-intro > *",
  ".faq-item",
  ".contact > *",
];

document.querySelectorAll(revealSelectors.join(",")).forEach((element, index) => {
  element.dataset.reveal = "";
  element.style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 70}ms`);
});

document.querySelector(".hero-media").dataset.parallax = "";
document.querySelector(".split-image").dataset.parallax = "";
document.querySelector(".contact").dataset.parallax = "";

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in-view");
      revealObserver.unobserve(entry.target);
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -8% 0px",
  },
);

document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

const counter = document.querySelector("[data-range-counter], [data-count-counter]");
let counterHasRun = false;

const animateCounter = () => {
  if (!counter || counterHasRun || prefersReducedMotion) return;
  counterHasRun = true;
  const target = Number(counter.dataset.target);
  const min = Number(counter.dataset.min);
  const max = Number(counter.dataset.max);
  const startTime = performance.now();
  const duration = 1200;

  const tick = (now) => {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);

    if (Number.isFinite(target)) {
      counter.textContent = `${Math.round(target * eased)}`;
    } else {
      counter.textContent = `${Math.round(min * eased)}-${Math.round(max * eased)}%`;
    }

    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

if (counter) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        animateCounter();
        counterObserver.disconnect();
      }
    },
    { threshold: 0.6 },
  );

  counterObserver.observe(counter);
}

let ticking = false;
const parallaxItems = document.querySelectorAll("[data-parallax]");
const horizontalSection = document.querySelector("[data-horizontal]");
const horizontalTrack = document.querySelector("[data-horizontal-track]");
const benefitCards = document.querySelectorAll("[data-benefit-card]");

const updateParallax = () => {
  if (prefersReducedMotion) return;
  const viewportHeight = window.innerHeight;

  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const centerOffset = rect.top + rect.height / 2 - viewportHeight / 2;
    const amount = clamp(centerOffset * -0.035, -28, 28);
    const scale = item.classList.contains("hero-media") ? 1.03 : 1;
    item.style.setProperty("--parallax-y", `${amount}px`);
    item.style.setProperty("--parallax-scale", scale);
  });

  if (horizontalSection && horizontalTrack && window.innerWidth > 900) {
    const start = horizontalSection.offsetTop;
    const distance = horizontalSection.offsetHeight - window.innerHeight;
    const progress = clamp((window.scrollY - start) / distance, 0, 1);
    const maxShift = Math.max(horizontalTrack.scrollWidth - window.innerWidth + 172, 0);
    horizontalTrack.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;

    benefitCards.forEach((card, index) => {
      const wave = Math.sin(progress * Math.PI * 2 + index * 0.8);
      card.style.setProperty("--card-y", `${wave * 28}px`);
      card.style.setProperty("--card-r", `${wave * 2.6}deg`);
    });
  }

  ticking = false;
};

const updateHorizontalByPointer = (event) => {
  if (!horizontalSection || !horizontalTrack || window.innerWidth <= 900) return;
  const progress = clamp(event.clientX / window.innerWidth, 0, 1);
  const maxShift = Math.max(horizontalTrack.scrollWidth - window.innerWidth + 172, 0);
  horizontalTrack.style.transform = `translate3d(${-progress * maxShift}px, 0, 0)`;

  benefitCards.forEach((card, index) => {
    const wave = Math.sin(progress * Math.PI * 2 + index * 0.8);
    card.style.setProperty("--card-y", `${wave * 28}px`);
    card.style.setProperty("--card-r", `${wave * 2.6}deg`);
  });
};

const requestParallax = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(updateParallax);
};

updateParallax();
window.addEventListener("scroll", requestParallax, { passive: true });
window.addEventListener("resize", requestParallax);

const setVisualClass = (element, prefix, className) => {
  Array.from(element.classList)
    .filter((name) => name.startsWith(prefix) && name !== "home-image")
    .forEach((name) => element.classList.remove(name));
  element.classList.add(className);
};

const seasonData = {
  summer: {
    title: "用一场黑客松把想法做成原型",
    body: "围绕 AI 工具、校园场景、公益议题和开源项目组队协作，在有限时间内完成 Demo、文档和真实反馈",
    visual: "visual-hackathon",
  },
  autumn: {
    title: "从第一个 issue 到第一次 PR",
    body: "通过 workshop 和真实项目带大家理解 GitHub 协作、文档贡献、代码评审和开源社区规则",
    visual: "visual-open-source",
  },
  winter: {
    title: "让想法进入真实验证和资源链接",
    body: "联动企业、投资机构、孵化器、社区和媒体，为早期项目提供验证、曝光与合作入口",
    visual: "visual-incubation",
  },
};

const seasonImage = document.querySelector("[data-season-image]");
const seasonTitle = document.querySelector("[data-season-title]");
const seasonBody = document.querySelector("[data-season-body]");

document.querySelectorAll("[data-season]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.classList.contains("active")) return;
    const season = seasonData[button.dataset.season];
    const panel = button.closest(".season-panel");

    document.querySelectorAll("[data-season]").forEach((tab) => tab.classList.remove("active"));
    button.classList.add("active");
    panel.classList.add("switching");

    window.setTimeout(() => {
      setVisualClass(seasonImage, "visual-", season.visual);
      seasonTitle.dataset.splitApplied = "false";
      seasonTitle.textContent = season.title;
      splitText(seasonTitle);
      seasonTitle.classList.add("in-view");
      seasonBody.textContent = season.body;
      panel.classList.remove("switching");
    }, 180);
  });
});

const homeData = {
  student: {
    label: "Stage 01",
    title: "溺水者",
    body: "正在寻找方向的人，或者经历过挫折、需要外界帮助的人",
    area: "寻找方向",
    sleeps: "帮助 + 支点",
    price: "看见出口",
    visuals: ["home-student-a", "home-student-b", "home-student-c"],
  },
  contributor: {
    label: "Stage 02",
    title: "自救者",
    body: "开始主动行动的人，有自己的想法但是没有资源的人",
    area: "主动行动",
    sleeps: "路径 + 资源",
    price: "开始上岸",
    visuals: ["home-contributor-a", "home-contributor-b", "home-contributor-c"],
  },
  partner: {
    label: "Stage 03",
    title: "上岸者",
    body: "拥有经验和资源，并愿意帮助他人的人，需要人员去实现想法",
    area: "经验资源",
    sleeps: "星光 + 共创",
    price: "照亮他人",
    visuals: ["home-partner-a", "home-partner-b", "home-partner-c"],
  },
};

const homeImage = document.querySelector("[data-home-image]");
const homeLabel = document.querySelector("[data-home-label]");
const homeTitle = document.querySelector("[data-home-title]");
const homeBody = document.querySelector("[data-home-body]");
const homeArea = document.querySelector("[data-home-area]");
const homeSleeps = document.querySelector("[data-home-sleeps]");
const homePrice = document.querySelector("[data-home-price]");
const homeCurrent = document.querySelector("[data-home-current]");
const homeTotal = document.querySelector("[data-home-total]");
const homeVisual = document.querySelector("[data-drag-home]");
let activeHome = "student";
let activeHomeImage = 0;

const renderHomeImage = () => {
  const home = homeData[activeHome];
  homeImage.classList.add("home-image");
  homeImage.style.transform = "scale(1.06)";
  homeImage.style.opacity = "0";

  window.setTimeout(() => {
    homeImage.classList.add("home-image");
    setVisualClass(homeImage, "home-", home.visuals[activeHomeImage]);
    homeCurrent.textContent = pad(activeHomeImage + 1);
    homeTotal.textContent = pad(home.visuals.length);
    homeImage.style.opacity = "";
    homeImage.style.transform = "";
  }, 160);
};

const showHomeImage = (direction) => {
  const visuals = homeData[activeHome].visuals;
  activeHomeImage = (activeHomeImage + direction + visuals.length) % visuals.length;
  renderHomeImage();
};

document.querySelector("[data-home-prev]").addEventListener("click", () => showHomeImage(-1));
document.querySelector("[data-home-next]").addEventListener("click", () => showHomeImage(1));

document.querySelectorAll("[data-home]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.classList.contains("active")) return;
    const home = homeData[button.dataset.home];
    const card = document.querySelector(".home-card");

    activeHome = button.dataset.home;
    activeHomeImage = 0;
    document.querySelectorAll("[data-home]").forEach((tab) => tab.classList.remove("active"));
    button.classList.add("active");
    card.classList.add("switching");

    window.setTimeout(() => {
      homeLabel.textContent = home.label;
      homeTitle.dataset.splitApplied = "false";
      homeTitle.textContent = home.title;
      splitText(homeTitle);
      homeTitle.classList.add("in-view");
      homeBody.textContent = home.body;
      homeArea.textContent = home.area;
      homeSleeps.textContent = home.sleeps;
      homePrice.textContent = home.price;
      renderHomeImage();
      card.classList.remove("switching");
    }, 180);
  });
});

renderHomeImage();

let lastDragAt = 0;

const initDragScroll = (element) => {
  if (!element) return;
  let pointerDown = false;
  let startX = 0;
  let startScroll = 0;

  element.addEventListener("pointerdown", (event) => {
    pointerDown = true;
    startX = event.clientX;
    startScroll = element.scrollLeft;
    element.classList.add("dragging");
    element.setPointerCapture(event.pointerId);
  });

  element.addEventListener("pointermove", (event) => {
    if (!pointerDown) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 6) lastDragAt = Date.now();
    element.scrollLeft = startScroll - delta;
  });

  const end = () => {
    pointerDown = false;
    element.classList.remove("dragging");
  };

  element.addEventListener("pointerup", end);
  element.addEventListener("pointercancel", end);
  element.addEventListener("pointerleave", end);
};

initDragScroll(document.querySelector("[data-drag-gallery]"));

let homeDragStart = 0;
homeVisual.addEventListener("pointerdown", (event) => {
  homeDragStart = event.clientX;
  homeVisual.classList.add("dragging");
});
homeVisual.addEventListener("pointerup", (event) => {
  const distance = event.clientX - homeDragStart;
  homeVisual.classList.remove("dragging");
  if (Math.abs(distance) > 46) showHomeImage(distance < 0 ? 1 : -1);
});
homeVisual.addEventListener("pointerleave", () => homeVisual.classList.remove("dragging"));

document.querySelectorAll(".faq-item").forEach((item, index) => {
  item.querySelector("[data-faq-number]").textContent = pad(index + 1);
  item.addEventListener("click", () => item.classList.toggle("open"));
});

const lightbox = document.querySelector("[data-lightbox-panel]");
const lightboxCaption = document.querySelector("[data-lightbox-caption]");
const closeLightbox = document.querySelector("[data-lightbox-close]");

document.querySelectorAll("[data-lightbox]").forEach((item) => {
  item.addEventListener("click", () => {
    if (Date.now() - lastDragAt < 180) return;
    lightboxCaption.textContent = item.dataset.lightbox;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });
});

const closePreview = () => {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
};

closeLightbox.addEventListener("click", closePreview);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closePreview();
});

const modal = document.querySelector("[data-modal]");
const openModal = () => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("menu-open");
};
const closeModal = () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("menu-open");
};

document.querySelectorAll("[data-modal-open]").forEach((button) => {
  button.addEventListener("click", () => {
    playTransitionGrid();
    openCommunityForm();
  });
});
document.querySelector("[data-modal-close]").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closePreview();
    closeManifestoReader();
  }
});

document.querySelectorAll(".lead-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector("button");
    const original = button.textContent;
    playTransitionGrid();
    openCommunityForm();
    button.textContent = "已打开";
    window.setTimeout(() => {
      button.textContent = original;
      event.currentTarget.reset();
      if (form.classList.contains("modal-form")) closeModal();
    }, 1400);
  });
});

const tip = document.querySelector("[data-floating-tip]");
let tipX = 0;
let tipY = 0;
let renderedTipX = 0;
let renderedTipY = 0;
let tipVisible = false;
let tipFrame = null;

const renderTip = () => {
  renderedTipX += (tipX - renderedTipX) * 0.16;
  renderedTipY += (tipY - renderedTipY) * 0.16;
  tip.style.left = `${renderedTipX}px`;
  tip.style.top = `${renderedTipY}px`;
  tipFrame = tipVisible ? requestAnimationFrame(renderTip) : null;
};

document.querySelectorAll("[data-drag-gallery], [data-drag-home], [data-horizontal]").forEach((area) => {
  area.addEventListener("pointerenter", () => {
    if (window.innerWidth < 900) return;
    tip.textContent = area.hasAttribute("data-horizontal") ? "鼠标移动切换" : "拖动切换";
    tipVisible = true;
    tip.classList.add("show");
    if (!tipFrame) tipFrame = requestAnimationFrame(renderTip);
  });
  area.addEventListener("pointermove", (event) => {
    tipX = event.clientX;
    tipY = event.clientY;
    if (area.hasAttribute("data-horizontal")) updateHorizontalByPointer(event);
  });
  area.addEventListener("pointerleave", () => {
    tipVisible = false;
    tip.classList.remove("show");
  });
});

document.querySelectorAll("[data-magnetic], .button").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    if (prefersReducedMotion) return;
    const rect = button.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.18;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.18;
    button.style.transform = `translate(${x}px, ${y}px)`;
  });
  button.addEventListener("pointerleave", () => {
    button.style.transform = "";
  });
});

if (!tipVisible) tip.classList.remove("show");
