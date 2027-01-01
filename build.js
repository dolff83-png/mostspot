#!/usr/bin/env node
/*
 * mostTool 정적 사이트 생성기 (외부 패키지 없음, Node 18 이상)
 *   node build.js        → dist/ 에 전체 사이트 생성 (Cloudflare Pages 출력 폴더)
 *   node build.js serve  → 생성 후 http://localhost:4000 에서 미리보기
 *
 * 데이터: data/site.config.js, data/categories.js, data/tools.js, data/pages.js
 * 도구 화면: src/tools/<slug>.html   도구 스크립트: src/assets/js/tools/<slug>.js
 * 영어(/en/): data/en/*.js 의 번역을 같은 구조에 덮어써서 만듦. 번역이 빠지면 빌드가 멈춤
 */
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const crypto = require("crypto");

const ROOT = __dirname;
const DIST = path.join(ROOT, "dist");
const SRC = path.join(ROOT, "src");

const site = require("./data/site.config.js");
const allCats = require("./data/categories.js");
const koTools = require("./data/tools.js");
const koPages = require("./data/pages.js");
const EN = {
  site: require("./data/en/site.js"),
  tools: require("./data/en/tools.js"),
  pages: require("./data/en/pages.js"),
  ui: require("./data/en/ui.js"),
};

/* ───────── 검사 ───────── */
const warnings = [];
const errors = [];
const slugs = new Set();
for (const t of koTools) {
  if (slugs.has(t.slug)) errors.push(`도구 slug 중복: ${t.slug}`);
  slugs.add(t.slug);
  if (!allCats.find((c) => c.id === t.cat)) errors.push(`${t.slug}: 없는 카테고리 ${t.cat}`);
  if (!fs.existsSync(path.join(SRC, "tools", t.slug + ".html"))) errors.push(`${t.slug}: src/tools/${t.slug}.html 없음`);
  if (!fs.existsSync(path.join(SRC, "assets/js/tools", t.slug + ".js"))) errors.push(`${t.slug}: src/assets/js/tools/${t.slug}.js 없음`);
  for (const r of t.related || []) if (!koTools.find((x) => x.slug === r)) errors.push(`${t.slug}: related 에 없는 도구 ${r}`);
  if (t.metaDesc.length > 160) warnings.push(`${t.slug}: 메타 설명이 160자를 넘습니다 (${t.metaDesc.length}자)`);
  const e = EN.tools[t.slug];
  const missing = ["name", "badge", "desc", "keywords", "title", "lead", "metaDesc", "howto", "sections", "faq"].filter((k) => !e || !e[k]);
  if (missing.length) errors.push(`${t.slug}: data/en/tools.js 에 영어 번역 없음 (${missing.join(", ")})`);
}
for (const c of allCats) if (!EN.site.cats[c.id]) errors.push(`카테고리 ${c.id}: data/en/site.js 에 영어 번역 없음`);
for (const p of koPages) if (!EN.pages.find((x) => x.slug === p.slug)) errors.push(`${p.slug}: data/en/pages.js 에 영어 번역 없음`);
if (!site.contactEmail) warnings.push("site.config.js 의 contactEmail 이 비어 있습니다. 문의 페이지에 연락처가 없으면 애드센스 심사에서 불리합니다.");
if (!site.operator) warnings.push("site.config.js 의 operator(운영자)가 비어 있습니다.");
if (!site.ads.client) warnings.push("site.config.js 의 ads.client 가 비어 있어 애드센스 코드와 ads.txt 를 만들지 않습니다.");
if (errors.length) {
  errors.forEach((e) => console.error("✗ " + e));
  process.exit(1);
}

/* ───────── 언어 ───────── */
// 한국어는 /, 영어는 /en/ 아래에 같은 구조로 만듦. 아래 값은 setLang() 이 언어마다 바꿔 끼움
const koCats = allCats.filter((c) => koTools.some((t) => t.cat === c.id)).map((c) => ({ ...c, full: `${c.name} 도구` })); // 도구가 있는 카테고리만 노출
let lang, P, tools, cats, pages, tagline, siteDesc, SEARCH_JSON, SEARCH_URL;
const T = (ko, en) => (lang === "en" ? en : ko);
const catOf = (id) => cats.find((c) => c.id === id);
const toolUrl = (t) => `${P}/${t.cat}/${t.slug}/`;
function setLang(l) {
  lang = l;
  P = T("", "/en");
  tools = T(koTools, koTools.map((t) => ({ ...t, ...EN.tools[t.slug] })));
  cats = T(koCats, koCats.map((c) => ({ ...c, ...EN.site.cats[c.id] })));
  pages = T(koPages, EN.pages);
  tagline = T(site.tagline, EN.site.tagline);
  siteDesc = T(site.description, EN.site.description);
  // 헤더 검색용 도구 목록 (처음 검색창을 쓸 때만 내려받음)
  SEARCH_JSON = JSON.stringify(tools.map((t) => ({ n: t.name, d: t.desc, k: t.keywords || "", c: catOf(t.cat).name, b: t.badge, u: toolUrl(t) })));
  SEARCH_URL = `${P}/search.json?v=${crypto.createHash("md5").update(SEARCH_JSON).digest("hex").slice(0, 8)}`;
}

// 도구 화면 HTML. 영어는 src/tools/en/<slug>.html 이 있으면 그것을, 없으면 ui.js 로 한국어 화면의 문구를 바꿔 씀
const HANGUL = /[가-힣]/;
// 새로고침하면 처음 상태가 되도록, 브라우저가 입력값을 되살리지 않게 함
const toolHtml = (slug) => toolSource(slug).replace(/<(input|select|textarea)\b(?![^>]*\bautocomplete=)/g, '<$1 autocomplete="off"');
function toolSource(slug) {
  if (lang === "ko") return read(`tools/${slug}.html`);
  if (fs.existsSync(path.join(SRC, `tools/en/${slug}.html`))) return read(`tools/en/${slug}.html`);
  const dict = { ...EN.ui._common, ...EN.ui[slug] };
  const tr = (text) => {
    const key = text.trim();
    if (!HANGUL.test(key)) return text;
    if (dict[key] === undefined) { errors.push(`${slug}: data/en/ui.js 에 영어 문구 없음 "${key}"`); return text; }
    return text.replace(key, () => dict[key]);
  };
  return read(`tools/${slug}.html`)
    .replace(/<b>[^<]*<\/b><small>([a-z]+)<\/small>/g, "<b>$1</b>") // 색상표: 한글 이름을 빼고 CSS 이름만
    .replace(/>([^<>]+)</g, (m, s) => `>${tr(s)}<`)
    .replace(/\b(aria-label|placeholder|title|alt)="([^"]*)"/g, (m, a, s) => `${a}="${tr(s)}"`);
}

/* ───────── 유틸 ───────── */
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const fdate = (iso) => {
  const [y, m, d] = iso.split("-");
  return T(`${y}년 ${+m}월 ${+d}일`, new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }));
};
const abs = (p) => site.url + p;
const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
const pubId = site.ads.client.replace(/^ca-/, "");

const hashes = {};
function asset(p) {
  // 파일 내용이 바뀌면 주소도 바뀌게 해서 오래된 캐시를 쓰지 않도록 함
  if (!hashes[p]) hashes[p] = crypto.createHash("md5").update(fs.readFileSync(path.join(SRC, p))).digest("hex").slice(0, 8);
  return `/${p}?v=${hashes[p]}`;
}

const ICONS = {
  pop: ["#2457F5", '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'],
  text: ["#1971C2", '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M12 8v9"/>'],
  calc: ["#7048E8", '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>'],
  image: ["#D9480F", '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>'],
  pdf: ["#C2255C", '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'],
  util: ["#2B8A3E", '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
  code: ["#0B7285", '<path d="M8 6l-6 6 6 6M16 6l6 6-6 6"/>'],
  test: ["#AE3EC9", '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 13l2 2 4-4"/>'],
};
const icon = (k, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${ICONS[k][0]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k][1]}</svg>`;
const SEARCH_ICON = (size) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;
const LINE = (body, cls = "") => `<svg aria-hidden="true"${cls ? ` class="${cls}"` : ""} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const badgeStyle = (c) => `style="--soft:${c.soft};--ink:${c.ink}"`; // 다크 모드에서 CSS 가 색을 바꿀 수 있게 변수로 넘김
function card(t, cls = "card") {
  const c = catOf(t.cat);
  if (cls === "rcard")
    return `<a href="${toolUrl(t)}" class="rcard"><span class="rbadge" aria-hidden="true" ${badgeStyle(c)}>${esc(t.badge)}</span><span><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></span></a>`;
  return `<a href="${toolUrl(t)}" class="card"><span class="badge" aria-hidden="true" ${badgeStyle(c)}>${esc(t.badge)}</span><span class="card-body"><span class="card-title">${esc(t.name)}</span><span class="card-desc">${esc(t.desc)}</span></span></a>`;
}

function adUnit(slotKey) {
  const slot = site.ads.slots[slotKey];
  if (!site.ads.client || !slot) return "";
  return `<div class="ad"><ins class="adsbygoogle" style="display:block" data-ad-client="${site.ads.client}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins><script>(adsbygoogle=window.adsbygoogle||[]).push({});</script></div>`;
}


/* ───────── 레이아웃 ───────── */
// 상단바 오른쪽: 언어 전환(같은 페이지의 다른 언어로 이동)과 화면 밝기 전환(동작은 site.js)
function headerTools(otherUrl) {
  const label = T("View in English", "한국어로 보기");
  const theme = T("다크 모드로 바꾸기", "Switch to dark mode");
  return `<div class="hset">
      <a href="${otherUrl}" class="hset-btn" id="lang-switch" lang="${T("en", "ko")}" hreflang="${T("en", "ko")}" aria-label="${label}" title="${label}">${LINE('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/>')}<span aria-hidden="true">${T("EN", "KO")}</span></a>
      <button type="button" class="hset-btn" id="theme-toggle" aria-label="${theme}" title="${theme}">${LINE('<path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z"/>', "i-moon")}${LINE('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', "i-sun")}</button>
    </div>`;
}

function header(activeCat, withSearch, otherUrl) {
  const logo = `<a href="${P}/" class="logo"><span class="logo-mark" aria-hidden="true">m</span><span class="logo-text">${esc(site.name)}</span></a>`;
  // 메인: 본문 탭이 지나가면 탭과 검색 버튼이 상단바에 나타남 (home.js가 탭을 채움)
  if (!withSearch)
    return `<header class="header" id="header">
  <div class="wrap">
    ${logo}
    <nav class="htabs" id="htabs" aria-label="${T("카테고리 바로가기", "Jump to category")}" inert></nav>
    <button type="button" class="hsearch-btn" id="hsearch-btn" aria-label="${T("도구 검색으로 이동", "Go to tool search")}" tabindex="-1">
      ${SEARCH_ICON(20)}
    </button>
    ${headerTools(otherUrl)}
  </div>
</header>`;
  // 그 밖의 페이지: 메인 상단바와 같은 모양으로 카테고리 탭과 검색 버튼이 늘 보임
  return `<header class="header" id="header">
  <div class="wrap">
    ${logo}
    <nav class="htabs" aria-label="${T("카테고리", "Categories")}">
      ${cats.map((c) => `<a href="${P}/${c.id}/" class="htab"${c.id === activeCat ? ' aria-current="page"' : ""}>${icon(c.icon, 16)}${esc(c.name)}</a>`).join("")}
    </nav>
    <button type="button" class="hsearch-btn" id="hsearch-toggle" aria-label="${T("도구 검색", "Search tools")}" aria-expanded="false" aria-controls="hsearch-panel">
      ${SEARCH_ICON(20)}
    </button>
    ${headerTools(otherUrl)}
  </div>
  <div class="hsearch-panel" id="hsearch-panel" hidden>
    <div class="wrap">
      <form class="hsearch" id="hsearch" role="search" action="${P}/" method="get" data-index="${SEARCH_URL}">
        ${SEARCH_ICON(18)}
        <label for="hq" class="sr-only">${T("도구 검색", "Search tools")}</label>
        <input id="hq" name="q" type="search" placeholder="${T("찾는 도구 이름을 입력하세요 (예: 글자수, 만 나이)", "Search for a tool (e.g. character, age)")}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hs-list" aria-autocomplete="list">
        <div class="hs-list" id="hs-list" role="listbox" aria-label="${T("검색 결과", "Search results")}" hidden></div>
      </form>
    </div>
  </div>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap">
    <nav class="fcats" aria-label="${T("전체 카테고리", "All categories")}">${cats.map((c) => `<a href="${P}/${c.id}/">${esc(c.name)}</a>`).join("")}</nav>
    <span>© ${new Date().getFullYear()} ${esc(site.name)} · ${T("모든 계산은 브라우저에서만 처리됩니다", "Everything runs in your browser")}</span>
    <nav aria-label="${T("사이트 정보", "Site information")}"><a href="${P}/about/">${T("소개", "About")}</a><a href="${P}/privacy/"><b>${T("개인정보처리방침", "Privacy Policy")}</b></a><a href="${P}/terms/">${T("이용약관", "Terms")}</a><a href="${P}/licenses/">${T("오픈소스 라이선스", "Licenses")}</a><a href="${P}/contact/">${T("문의", "Contact")}</a></nav>
  </div>
</footer>`;
}

function layout({ title, desc, urlPath, main, bodyAttrs = "", jsonld = [], scripts = [], noindex = false, activeCat = null, withSearch = true, fullTitle = false }) {
  const t = fullTitle ? title : `${title} | ${site.name}`;
  // urlPath 는 언어 접두사(/en)가 붙은 주소. 두 언어의 주소를 서로 연결함
  const koUrl = urlPath.slice(P.length), enUrl = "/en" + koUrl;
  const otherUrl = noindex ? T("/en/", "/") : T(enUrl, koUrl);
  const ads = site.ads.client
    ? `<meta name="google-adsense-account" content="${site.ads.client}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.ads.client}" crossorigin="anonymous"></script>`
    : "";
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(urlPath)}">
<link rel="alternate" hreflang="ko" href="${abs(koUrl)}">
<link rel="alternate" hreflang="en" href="${abs(enUrl)}">
<link rel="alternate" hreflang="x-default" href="${abs(koUrl)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(urlPath)}">
<meta property="og:locale" content="${T("ko_KR", "en_US")}">
<meta name="twitter:card" content="summary">
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ""}
${site.naverSiteVerification ? `<meta name="naver-site-verification" content="${esc(site.naverSiteVerification)}">` : ""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#2457F5">
<script>(function(){var t;try{t=JSON.parse(localStorage.getItem("mostspot:theme"))}catch(e){}if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset("assets/css/style.css")}">
${ads}
${jsonld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join("\n")}
</head>
<body${bodyAttrs ? " " + bodyAttrs : ""}>
${header(activeCat, withSearch, otherUrl)}
${main}
${footer()}
<script src="${asset("assets/js/site.js")}"></script>
${scripts.map((s) => (s.startsWith("<") ? s : `<script src="${asset(s)}"></script>`)).join("\n")}
</body>
</html>
`;
}

const crumbs = (items) => `<nav class="crumb" aria-label="${T("현재 위치", "Breadcrumb")}">${items
  .map((it, i) => (i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>` : `<a href="${it.url}">${esc(it.name)}</a>`))
  .join(" › ")}</nav>`;
const breadcrumbLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.url) })),
});

/* ───────── 페이지 ───────── */
const out = []; // [urlPath, html, sitemap 포함 여부, lastmod]
const latest = koTools.map((t) => t.updated).sort().pop();

// 메인
function homePage() {
  const popular = tools.filter((t) => t.pop).sort((a, b) => a.pop - b.pop);
  const LIMIT = 12;
  const data = {
    cats: Object.fromEntries(cats.map((c) => [c.id, { name: c.name, full: c.full, soft: c.soft, ink: c.ink }])),
    tools: tools.map((t) => ({ s: t.slug, n: t.name, d: t.desc, c: t.cat, b: t.badge, p: t.pop || 0, k: t.keywords || "", u: toolUrl(t) })),
    limit: LIMIT,
  };
  const main = `<main>
  <section class="hero">
    <h1>${T("무료 온라인 도구 모음", "Free Online Tools")}</h1>
    <p>${esc(tagline)}</p>
    <form class="search" role="search" action="${P}/" method="get">
      ${SEARCH_ICON(22)}
      <label for="q" class="sr-only">${T("도구 검색", "Search tools")}</label>
      <input id="q" name="q" type="search" placeholder="${T("예: 글자수, 만 나이, 평수, 사진 용량", "e.g. character, age, photo size")}" autocomplete="off">
      <button type="submit" class="btn btn-primary">${T("검색", "Search")}</button>
    </form>
  </section>

  <section class="wrap" style="padding-top:4px;padding-bottom:32px">
    <div class="tabs" role="tablist" aria-label="${T("카테고리", "Categories")}" id="tabs">
      <button type="button" role="tab" class="tab" data-cat="pop" aria-selected="true">${icon("pop")}${T("인기", "Popular")}</button>
      ${cats.map((c) => `<button type="button" role="tab" class="tab" data-cat="${c.id}" aria-selected="false">${icon(c.icon)}${esc(c.name)}</button>`).join("\n      ")}
    </div>
    <div class="list-head" id="list-top"><h2 id="heading">${T("지금 많이 쓰는 도구", "Popular tools")}</h2><span id="count">TOP ${Math.min(LIMIT, popular.length)}</span></div>
    <div class="grid" id="grid">${popular.slice(0, LIMIT).map((t) => card(t)).join("")}</div>
    <div class="all-link-wrap" id="all-wrap" hidden><a href="${P}/" class="all-link" id="all-link"></a></div>
    <p class="empty" id="empty" hidden>${T("찾는 도구가 없나요?", "Can't find what you need?")} <a href="${P}/contact/">${T("필요한 도구를 알려 주세요.", "Tell us which tool you want.")}</a></p>
  </section>

  <section class="wrap" id="recent-panel" style="padding-bottom:32px" aria-labelledby="recent-h" hidden>
    <div class="panel-soft">
      <h2 id="recent-h">${T("최근 사용한 도구", "Recently used")}</h2>
      <div class="pill-links" id="recent"></div>
    </div>
  </section>

  <section class="wrap" style="padding-bottom:64px" aria-labelledby="all-h">
    <div class="list-head"><h2 id="all-h">${T(`전체 도구 ${tools.length}개`, `All ${tools.length} tools`)}</h2></div>
    <div class="cat-overview">
      ${cats.map((c) => `<section>
        <h3><a href="${P}/${c.id}/">${esc(c.name)}</a></h3>
        <p>${esc(c.intro)}</p>
        <ul>${tools.filter((t) => t.cat === c.id).map((t) => `<li><a href="${toolUrl(t)}">${esc(t.name)}</a></li>`).join("")}</ul>
      </section>`).join("\n      ")}
    </div>
  </section>
</main>`;
  const jsonld = [
    { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: abs(P + "/"), inLanguage: lang, potentialAction: { "@type": "SearchAction", target: abs(P + "/?q={search_term_string}"), "query-input": "required name=search_term_string" } },
  ];
  out.push([P + "/", layout({
    title: `${site.name} · ${T("무료 계산기와 변환 도구 모음", "Free Online Calculators and Converters")}`, fullTitle: true, desc: siteDesc, urlPath: P + "/", main, jsonld,
    bodyAttrs: 'class="home"', withSearch: false,
    scripts: [`<script>window.MS_DATA=${json(data)}</script>`, "assets/js/home.js"],
  }), true, latest]);
}

// 카테고리
function categoryPage(c) {
  const list = tools.filter((t) => t.cat === c.id);
  const items = [{ name: T("홈", "Home"), url: P + "/" }, { name: c.name, url: `${P}/${c.id}/` }];
  const main = `<main class="wrap" style="padding-bottom:64px">
  ${crumbs(items)}
  <div class="title-row"><h1>${esc(c.full)}</h1><p>${esc(c.intro)}</p></div>
  <div class="grid">${list.map((t) => card(t)).join("")}</div>
  <div class="article" style="margin-top:24px">
    <section class="box"><h2>${T(`${esc(c.full)} 한눈에 보기`, `${esc(c.full)} at a glance`)}</h2><ul>${list.map((t) => `<li><a href="${toolUrl(t)}"><b>${esc(t.name)}</b></a>: ${esc(t.metaDesc)}</li>`).join("")}</ul></section>
  </div>
</main>`;
  out.push([`${P}/${c.id}/`, layout({
    title: c.title, desc: c.intro, urlPath: `${P}/${c.id}/`, main, activeCat: c.id,
    jsonld: [breadcrumbLd(items), { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: abs(toolUrl(t)), name: t.name })) }],
  }), true, list.map((t) => t.updated).sort().pop()]);
}

// 도구
function toolPage(t) {
  const c = catOf(t.cat);
  const items = [{ name: T("홈", "Home"), url: P + "/" }, { name: c.name, url: `${P}/${c.id}/` }, { name: t.name, url: toolUrl(t) }];
  let related = (t.related || []).map((s) => tools.find((x) => x.slug === s));
  if (related.length < 4) {
    const more = [...tools.filter((x) => x.cat === t.cat), ...tools.filter((x) => x.pop).sort((a, b) => a.pop - b.pop)];
    for (const x of more) if (related.length < 4 && x.slug !== t.slug && !related.includes(x)) related.push(x);
  }
  const main = `<main class="wrap">
  ${crumbs(items)}
  <div class="title-row"><h1>${esc(t.name)}</h1><p>${esc(t.lead)}</p></div>

  ${toolHtml(t.slug)}

  ${adUnit("toolTop")}

  <div class="article" style="margin-top:16px">
    <section class="box" aria-labelledby="howto-h">
      <h2 id="howto-h">${T(`${esc(t.name)} 사용 방법`, "How to use this tool")}</h2>
      <ol class="steps">${t.howto.map((h) => `<li>${h}</li>`).join("")}</ol>
    </section>
    ${t.sections.map((s, i) => `<section class="box" aria-labelledby="sec-${i}"><h2 id="sec-${i}">${esc(s.h)}</h2>${s.html}</section>`).join("\n    ")}
    <section class="box" aria-labelledby="faq-h">
      <h2 id="faq-h">${T("자주 묻는 질문", "Frequently asked questions")}</h2>
      ${t.faq.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${f.a}</p></details>`).join("\n      ")}
    </section>
  </div>

  ${adUnit("toolBottom")}

  <h2 class="section-title">${T("함께 쓰면 좋은 도구", "Related tools")}</h2>
  <div class="related">${related.map((r) => card(r, "rcard")).join("")}</div>
  <p class="updated">${T("마지막 확인", "Last checked")}: ${fdate(t.updated)} · ${T(`내용이 사실과 다르면 <a href="/contact/">알려 주세요</a>.`, `See something wrong? <a href="/en/contact/">Let us know</a>.`)}</p>
</main>`;
  const strip = (h) => h.replace(/<[^>]+>/g, "");
  const jsonld = [
    breadcrumbLd(items),
    { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url: abs(toolUrl(t)), description: t.metaDesc, applicationCategory: "UtilitiesApplication", operatingSystem: "All", inLanguage: lang, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" }, dateModified: t.updated },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(f.a) } })) },
  ];
  out.push([toolUrl(t), layout({
    title: t.title, desc: t.metaDesc, urlPath: toolUrl(t), main, jsonld, activeCat: t.cat,
    bodyAttrs: `data-tool="${t.slug}"`,
    scripts: [...(t.scripts || []), `assets/js/tools/${t.slug}.js`],
  }), true, t.updated]);
}

// 소개·정책·문의
function docPage(p) {
  const items = [{ name: T("홈", "Home"), url: P + "/" }, { name: p.title, url: `${P}/${p.slug}/` }];
  const main = `<main class="wrap">
  ${crumbs(items)}
  <article class="box doc">
    <h1 style="margin:0 0 16px;font-size:28px">${esc(p.title)}</h1>
    ${p.body(site, tools, cats)}
  </article>
</main>`;
  out.push([`${P}/${p.slug}/`, layout({ title: p.title, desc: p.desc, urlPath: `${P}/${p.slug}/`, main, jsonld: [breadcrumbLd(items)] }), true, site.policyDate]);
}

function notFoundPage() {
  const main = `<main class="wrap" style="padding:56px 24px 72px;text-align:center">
  <h1 style="font-size:28px;margin:0 0 8px">${T("페이지를 찾을 수 없어요", "Page not found")}</h1>
  <p class="muted" style="margin:0 0 24px">${T("주소가 바뀌었거나 없는 페이지예요. 아래에서 찾는 도구를 골라 보세요.", "The address may have changed or the page may not exist. Try one of these tools.")}</p>
  <div class="grid" style="text-align:left;max-width:900px;margin:0 auto">${tools.filter((t) => t.pop).sort((a, b) => a.pop - b.pop).slice(0, 6).map((t) => card(t)).join("")}</div>
  <p style="margin-top:24px"><a href="${P}/" class="btn btn-primary">${T("홈으로", "Go to home")}</a></p>
</main>`;
  out.push([P + "/404.html", layout({ title: T("페이지를 찾을 수 없어요", "Page not found"), desc: T("요청한 페이지를 찾을 수 없습니다.", "The requested page could not be found."), urlPath: P + "/404.html", main, noindex: true }), false]);
}

/* ───────── 생성 ───────── */
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    const a = path.join(from, e.name), b = path.join(to, e.name);
    e.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b);
  }
}
function write(rel, content) {
  const file = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

function build() {
  const searchFiles = [];
  for (const l of ["en", "ko"]) {
    setLang(l);
    homePage();
    cats.forEach(categoryPage);
    tools.forEach(toolPage);
    pages.forEach(docPage);
    notFoundPage();
    searchFiles.push([`${P}/search.json`, SEARCH_JSON]);
  }
  if (errors.length) {
    errors.forEach((e) => console.error("✗ " + e));
    process.exit(1);
  }
  fs.rmSync(DIST, { recursive: true, force: true });

  for (const [u, html] of out) write(u.endsWith(".html") ? u : path.join(u, "index.html"), html);
  copyDir(path.join(SRC, "assets"), path.join(DIST, "assets"));
  copyDir(path.join(SRC, "static"), DIST);

  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${out.filter((o) => o[2]).map(([u, , , m]) => `  <url><loc>${abs(u)}</loc>${m ? `<lastmod>${m}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
  searchFiles.forEach(([p, body]) => write(p, body));
  write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);
  if (pubId) write("ads.txt", `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);

  console.log(`✓ dist/ 생성: 페이지 ${out.length}개 (한국어·영어 각각 도구 ${tools.length}, 카테고리 ${cats.length}, 고정 ${pages.length}, 메인, 404)`);
  const hidden = allCats.filter((c) => !catOf(c.id)).map((c) => c.name);
  if (hidden.length) console.log(`· 도구가 없어 숨긴 카테고리: ${hidden.join(", ")}`);
  warnings.forEach((w) => console.warn("! " + w));
}

build();

/* ───────── 미리보기 서버 ───────── */
if (process.argv[2] === "serve") {
  const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".wasm": "application/wasm", ".ico": "image/x-icon" };
  http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let file = path.join(DIST, p);
    if (!file.startsWith(DIST)) return res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
      if (!p.endsWith("/")) return res.writeHead(301, { Location: p + "/" }).end();
      file = path.join(file, "index.html");
    }
    if (!fs.existsSync(file)) {
      res.writeHead(404, { "Content-Type": TYPES[".html"] });
      return res.end(fs.readFileSync(path.join(DIST, p.startsWith("/en/") ? "en/404.html" : "404.html")));
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(fs.readFileSync(file));
  }).listen(4000, () => console.log("→ http://localhost:4000"));
}
