#!/usr/bin/env node
/*
 * mostspot 정적 사이트 생성기 (외부 패키지 없음, Node 18 이상)
 *   node build.js        → dist/ 에 전체 사이트 생성 (Cloudflare Pages 출력 폴더)
 *   node build.js serve  → 생성 후 http://localhost:4000 에서 미리보기
 *
 * 데이터: data/site.config.js, data/categories.js, data/tools.js, data/pages.js
 * 도구 화면: src/tools/<slug>.html   도구 스크립트: src/assets/js/tools/<slug>.js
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
const tools = require("./data/tools.js");
const pages = require("./data/pages.js");

/* ───────── 검사 ───────── */
const warnings = [];
const errors = [];
const slugs = new Set();
for (const t of tools) {
  if (slugs.has(t.slug)) errors.push(`도구 slug 중복: ${t.slug}`);
  slugs.add(t.slug);
  if (!allCats.find((c) => c.id === t.cat)) errors.push(`${t.slug}: 없는 카테고리 ${t.cat}`);
  if (!fs.existsSync(path.join(SRC, "tools", t.slug + ".html"))) errors.push(`${t.slug}: src/tools/${t.slug}.html 없음`);
  if (!fs.existsSync(path.join(SRC, "assets/js/tools", t.slug + ".js"))) errors.push(`${t.slug}: src/assets/js/tools/${t.slug}.js 없음`);
  for (const r of t.related || []) if (!tools.find((x) => x.slug === r)) errors.push(`${t.slug}: related 에 없는 도구 ${r}`);
  if (t.metaDesc.length > 160) warnings.push(`${t.slug}: 메타 설명이 160자를 넘습니다 (${t.metaDesc.length}자)`);
}
if (!site.contactEmail) warnings.push("site.config.js 의 contactEmail 이 비어 있습니다. 문의 페이지에 연락처가 없으면 애드센스 심사에서 불리합니다.");
if (!site.operator) warnings.push("site.config.js 의 operator(운영자)가 비어 있습니다.");
if (!site.ads.client) warnings.push("site.config.js 의 ads.client 가 비어 있어 애드센스 코드와 ads.txt 를 만들지 않습니다.");
if (errors.length) {
  errors.forEach((e) => console.error("✗ " + e));
  process.exit(1);
}

// 도구가 있는 카테고리만 노출
const cats = allCats.filter((c) => tools.some((t) => t.cat === c.id));
const catOf = (id) => cats.find((c) => c.id === id);
const toolUrl = (t) => `/${t.cat}/${t.slug}/`;

/* ───────── 유틸 ───────── */
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const kdate = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${y}년 ${+m}월 ${+d}일`;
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
  util: ["#2B8A3E", '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'],
  test: ["#AE3EC9", '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9z"/><path d="M9 13l2 2 4-4"/>'],
};
const icon = (k, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${ICONS[k][0]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k][1]}</svg>`;
const SEARCH_ICON = (size) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#5B6270" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`;

const badgeStyle = (c) => `style="background:${c.soft};color:${c.ink}"`;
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

// 헤더 검색용 도구 목록 (처음 검색창을 쓸 때만 내려받음)
const SEARCH_JSON = JSON.stringify(tools.map((t) => ({ n: t.name, d: t.desc, k: t.keywords || "", c: catOf(t.cat).name, b: t.badge, u: toolUrl(t) })));
const SEARCH_URL = `/search.json?v=${crypto.createHash("md5").update(SEARCH_JSON).digest("hex").slice(0, 8)}`;

/* ───────── 레이아웃 ───────── */
function header(activeCat, withSearch = true) {
  const logo = `<a href="/" class="logo"><span class="logo-mark" aria-hidden="true">m</span><span class="logo-text">${esc(site.name)}</span></a>`;
  // 메인: 본문 탭이 지나가면 탭과 검색 버튼이 상단바에 나타남 (home.js가 탭을 채움)
  if (!withSearch)
    return `<header class="header" id="header">
  <div class="wrap">
    ${logo}
    <nav class="htabs" id="htabs" aria-label="카테고리 바로가기" inert></nav>
    <button type="button" class="hsearch-btn" id="hsearch-btn" aria-label="도구 검색으로 이동" tabindex="-1">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A3F4B" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    </button>
  </div>
</header>`;
  // 그 밖의 페이지: 메인 상단바와 같은 모양으로 카테고리 탭과 검색 버튼이 늘 보임
  return `<header class="header" id="header">
  <div class="wrap">
    ${logo}
    <nav class="htabs" aria-label="카테고리">
      ${cats.map((c) => `<a href="/${c.id}/" class="htab"${c.id === activeCat ? ' aria-current="page"' : ""}>${icon(c.icon, 16)}${esc(c.name)}</a>`).join("")}
    </nav>
    <button type="button" class="hsearch-btn" id="hsearch-toggle" aria-label="도구 검색" aria-expanded="false" aria-controls="hsearch-panel">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3A3F4B" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    </button>
  </div>
  <div class="hsearch-panel" id="hsearch-panel" hidden>
    <div class="wrap">
      <form class="hsearch" id="hsearch" role="search" action="/" method="get" data-index="${SEARCH_URL}">
        ${SEARCH_ICON(18)}
        <label for="hq" class="sr-only">도구 검색</label>
        <input id="hq" name="q" type="search" placeholder="찾는 도구 이름을 입력하세요 (예: 글자수, 만 나이)" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="hs-list" aria-autocomplete="list">
        <div class="hs-list" id="hs-list" role="listbox" aria-label="검색 결과" hidden></div>
      </form>
    </div>
  </div>
</header>`;
}

function footer() {
  return `<footer class="footer">
  <div class="wrap">
    <nav class="fcats" aria-label="전체 카테고리">${cats.map((c) => `<a href="/${c.id}/">${esc(c.name)}</a>`).join("")}</nav>
    <span>© ${new Date().getFullYear()} ${esc(site.name)} · 모든 계산은 브라우저에서만 처리됩니다</span>
    <nav aria-label="사이트 정보"><a href="/about/">소개</a><a href="/privacy/"><b>개인정보처리방침</b></a><a href="/terms/">이용약관</a><a href="/contact/">문의</a></nav>
  </div>
</footer>`;
}

function layout({ title, desc, urlPath, main, bodyAttrs = "", jsonld = [], scripts = [], noindex = false, activeCat = null, withSearch = true, fullTitle = false }) {
  const t = fullTitle ? title : `${title} | ${site.name}`;
  const ads = site.ads.client
    ? `<meta name="google-adsense-account" content="${site.ads.client}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.ads.client}" crossorigin="anonymous"></script>`
    : "";
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(urlPath)}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(t)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(urlPath)}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary">
${site.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(site.googleSiteVerification)}">` : ""}
${site.naverSiteVerification ? `<meta name="naver-site-verification" content="${esc(site.naverSiteVerification)}">` : ""}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta name="theme-color" content="#2457F5">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset("assets/css/style.css")}">
${ads}
${jsonld.map((j) => `<script type="application/ld+json">${json(j)}</script>`).join("\n")}
</head>
<body${bodyAttrs ? " " + bodyAttrs : ""}>
${header(activeCat, withSearch)}
${main}
${footer()}
<script src="${asset("assets/js/site.js")}"></script>
${scripts.map((s) => (s.startsWith("<") ? s : `<script src="${asset(s)}"></script>`)).join("\n")}
</body>
</html>
`;
}

const crumbs = (items) => `<nav class="crumb" aria-label="현재 위치">${items
  .map((it, i) => (i === items.length - 1 ? `<span aria-current="page">${esc(it.name)}</span>` : `<a href="${it.url}">${esc(it.name)}</a>`))
  .join(" › ")}</nav>`;
const breadcrumbLd = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.url) })),
});

/* ───────── 페이지 ───────── */
const out = []; // [urlPath, html, sitemap 포함 여부, lastmod]
const latest = tools.map((t) => t.updated).sort().pop();

// 메인
function homePage() {
  const popular = tools.filter((t) => t.pop).sort((a, b) => a.pop - b.pop);
  const LIMIT = 12;
  const data = {
    cats: Object.fromEntries(cats.map((c) => [c.id, { name: c.name, soft: c.soft, ink: c.ink }])),
    tools: tools.map((t) => ({ s: t.slug, n: t.name, d: t.desc, c: t.cat, b: t.badge, p: t.pop || 0, k: t.keywords || "", u: toolUrl(t) })),
    limit: LIMIT,
  };
  const hot = ["글자수", "만 나이", "평수", "한영", "사진 용량"];
  const main = `<main>
  <section class="hero">
    <h1>필요한 도구, 검색 한 번이면 끝</h1>
    <p>${esc(site.tagline)}</p>
    <form class="search" role="search" action="/" method="get">
      ${SEARCH_ICON(22)}
      <label for="q" class="sr-only">도구 검색</label>
      <input id="q" name="q" type="search" placeholder="예: 글자수, 만 나이, 평수, 사진 용량" autocomplete="off">
      <button type="submit" class="btn btn-primary">검색</button>
    </form>
    <div class="hot" id="hot"><span>추천 검색어</span>${hot.map((h) => `<button type="button" class="chip">${esc(h)}</button>`).join("")}</div>
  </section>

  <section class="wrap" style="padding-top:4px;padding-bottom:32px">
    <div class="tabs" role="tablist" aria-label="카테고리" id="tabs">
      <button type="button" role="tab" class="tab" data-cat="pop" aria-selected="true">${icon("pop")}인기</button>
      ${cats.map((c) => `<button type="button" role="tab" class="tab" data-cat="${c.id}" aria-selected="false">${icon(c.icon)}${esc(c.name)}</button>`).join("\n      ")}
    </div>
    <div class="list-head" id="list-top"><h2 id="heading">지금 많이 쓰는 도구</h2><span id="count">TOP ${Math.min(LIMIT, popular.length)}</span></div>
    <div class="grid" id="grid">${popular.slice(0, LIMIT).map((t) => card(t)).join("")}</div>
    <div class="all-link-wrap" id="all-wrap" hidden><a href="/" class="all-link" id="all-link"></a></div>
    <p class="empty" id="empty" hidden>찾는 도구가 없나요? <a href="/contact/">필요한 도구를 알려 주세요.</a></p>
  </section>

  <section class="wrap" style="padding-bottom:32px">
    <div class="panels">
      <div class="panel-soft" id="recent-panel" hidden>
        <h2>최근 사용한 도구</h2>
        <div class="pill-links" id="recent"></div>
      </div>
      <div class="panel-soft">
        <h2>mostspot은 이런 곳이에요</h2>
        <p>자기소개서 글자수 맞추기, 서류에 쓸 만 나이 확인, 업로드 용량에 맞게 사진 줄이기처럼 자주 하지만 매번 찾기 번거로운 일을 한곳에 모았습니다.</p>
        <p>입력한 글과 사진은 서버로 보내지 않고 브라우저 안에서만 처리합니다. 각 도구 아래에는 계산 방법과 헷갈리기 쉬운 기준을 함께 정리해 두었습니다. <a href="/about/">더 알아보기</a></p>
      </div>
    </div>
  </section>

  <section class="wrap" style="padding-bottom:64px" aria-labelledby="all-h">
    <div class="list-head"><h2 id="all-h">전체 도구 ${tools.length}개</h2></div>
    <div class="cat-overview">
      ${cats.map((c) => `<section>
        <h3><a href="/${c.id}/">${esc(c.name)}</a></h3>
        <p>${esc(c.intro)}</p>
        <ul>${tools.filter((t) => t.cat === c.id).map((t) => `<li><a href="${toolUrl(t)}">${esc(t.name)}</a></li>`).join("")}</ul>
      </section>`).join("\n      ")}
    </div>
  </section>
</main>`;
  const jsonld = [
    { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: abs("/"), potentialAction: { "@type": "SearchAction", target: abs("/?q={search_term_string}"), "query-input": "required name=search_term_string" } },
  ];
  out.push(["/", layout({
    title: `${site.name} · 무료 계산기와 변환 도구 모음`, fullTitle: true, desc: site.description, urlPath: "/", main, jsonld,
    bodyAttrs: 'class="home"', withSearch: false,
    scripts: [`<script>window.MS_DATA=${json(data)}</script>`, "assets/js/home.js"],
  }), true, latest]);
}

// 카테고리
function categoryPage(c) {
  const list = tools.filter((t) => t.cat === c.id);
  const items = [{ name: "홈", url: "/" }, { name: c.name, url: `/${c.id}/` }];
  const main = `<main class="wrap" style="padding-bottom:64px">
  ${crumbs(items)}
  <div class="title-row"><h1>${esc(c.name)} 도구</h1><p>${esc(c.intro)}</p></div>
  <div class="grid">${list.map((t) => card(t)).join("")}</div>
  <div class="article" style="margin-top:24px">
    <section class="box"><h2>${esc(c.name)} 도구 한눈에 보기</h2><ul>${list.map((t) => `<li><a href="${toolUrl(t)}"><b>${esc(t.name)}</b></a>: ${esc(t.metaDesc)}</li>`).join("")}</ul></section>
  </div>
</main>`;
  out.push([`/${c.id}/`, layout({
    title: c.title, desc: c.intro, urlPath: `/${c.id}/`, main, activeCat: c.id,
    jsonld: [breadcrumbLd(items), { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: abs(toolUrl(t)), name: t.name })) }],
  }), true, list.map((t) => t.updated).sort().pop()]);
}

// 도구
function toolPage(t) {
  const c = catOf(t.cat);
  const items = [{ name: "홈", url: "/" }, { name: c.name, url: `/${c.id}/` }, { name: t.name, url: toolUrl(t) }];
  let related = (t.related || []).map((s) => tools.find((x) => x.slug === s));
  if (related.length < 4) {
    const more = [...tools.filter((x) => x.cat === t.cat), ...tools.filter((x) => x.pop).sort((a, b) => a.pop - b.pop)];
    for (const x of more) if (related.length < 4 && x.slug !== t.slug && !related.includes(x)) related.push(x);
  }
  const main = `<main class="wrap">
  ${crumbs(items)}
  <div class="title-row"><h1>${esc(t.name)}</h1><p>${esc(t.lead)}</p></div>

  ${read(`tools/${t.slug}.html`)}

  ${adUnit("toolTop")}

  <div class="article" style="margin-top:16px">
    <section class="box" aria-labelledby="howto-h">
      <h2 id="howto-h">${esc(t.name)} 사용 방법</h2>
      <ol class="steps">${t.howto.map((h) => `<li>${h}</li>`).join("")}</ol>
    </section>
    ${t.sections.map((s, i) => `<section class="box" aria-labelledby="sec-${i}"><h2 id="sec-${i}">${esc(s.h)}</h2>${s.html}</section>`).join("\n    ")}
    <section class="box" aria-labelledby="faq-h">
      <h2 id="faq-h">자주 묻는 질문</h2>
      ${t.faq.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${f.a}</p></details>`).join("\n      ")}
    </section>
  </div>

  ${adUnit("toolBottom")}

  <h2 class="section-title">함께 쓰면 좋은 도구</h2>
  <div class="related">${related.map((r) => card(r, "rcard")).join("")}</div>
  <p class="updated">마지막 확인: ${kdate(t.updated)} · 내용이 사실과 다르면 <a href="/contact/">알려 주세요</a>.</p>
</main>`;
  const strip = (h) => h.replace(/<[^>]+>/g, "");
  const jsonld = [
    breadcrumbLd(items),
    { "@context": "https://schema.org", "@type": "WebApplication", name: t.name, url: abs(toolUrl(t)), description: t.metaDesc, applicationCategory: "UtilitiesApplication", operatingSystem: "All", inLanguage: "ko", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" }, dateModified: t.updated },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: t.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: strip(f.a) } })) },
  ];
  out.push([toolUrl(t), layout({
    title: t.title, desc: t.metaDesc, urlPath: toolUrl(t), main, jsonld, activeCat: t.cat,
    bodyAttrs: `data-tool="${t.slug}" style="--cat-soft:${c.soft};--cat-ink:${c.ink}"`,
    scripts: [...(t.scripts || []), `assets/js/tools/${t.slug}.js`],
  }), true, t.updated]);
}

// 소개·정책·문의
function docPage(p) {
  const items = [{ name: "홈", url: "/" }, { name: p.title, url: `/${p.slug}/` }];
  const main = `<main class="wrap">
  ${crumbs(items)}
  <article class="box doc">
    <h1 style="margin:0 0 16px;font-size:28px">${esc(p.title)}</h1>
    ${p.body(site, tools, cats)}
  </article>
</main>`;
  out.push([`/${p.slug}/`, layout({ title: p.title, desc: p.desc, urlPath: `/${p.slug}/`, main, jsonld: [breadcrumbLd(items)] }), true, site.policyDate]);
}

function notFoundPage() {
  const main = `<main class="wrap" style="padding:56px 24px 72px;text-align:center">
  <h1 style="font-size:28px;margin:0 0 8px">페이지를 찾을 수 없어요</h1>
  <p class="muted" style="margin:0 0 24px">주소가 바뀌었거나 없는 페이지예요. 아래에서 찾는 도구를 골라 보세요.</p>
  <div class="grid" style="text-align:left;max-width:900px;margin:0 auto">${tools.filter((t) => t.pop).sort((a, b) => a.pop - b.pop).slice(0, 6).map((t) => card(t)).join("")}</div>
  <p style="margin-top:24px"><a href="/" class="btn btn-primary">홈으로</a></p>
</main>`;
  out.push(["/404.html", layout({ title: "페이지를 찾을 수 없어요", desc: "요청한 페이지를 찾을 수 없습니다.", urlPath: "/404.html", main, noindex: true }), false]);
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
  fs.rmSync(DIST, { recursive: true, force: true });
  homePage();
  cats.forEach(categoryPage);
  tools.forEach(toolPage);
  pages.forEach(docPage);
  notFoundPage();

  for (const [u, html] of out) write(u.endsWith(".html") ? u : path.join(u, "index.html"), html);
  copyDir(path.join(SRC, "assets"), path.join(DIST, "assets"));
  copyDir(path.join(SRC, "static"), DIST);

  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${out.filter((o) => o[2]).map(([u, , , m]) => `  <url><loc>${abs(u)}</loc>${m ? `<lastmod>${m}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
  write("search.json", SEARCH_JSON);
  write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${abs("/sitemap.xml")}\n`);
  if (pubId) write("ads.txt", `google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);

  console.log(`✓ dist/ 생성: 페이지 ${out.length}개 (도구 ${tools.length}, 카테고리 ${cats.length}, 고정 ${pages.length}, 404)`);
  const hidden = allCats.filter((c) => !cats.includes(c)).map((c) => c.name);
  if (hidden.length) console.log(`· 도구가 없어 숨긴 카테고리: ${hidden.join(", ")}`);
  warnings.forEach((w) => console.warn("! " + w));
}

build();

/* ───────── 미리보기 서버 ───────── */
if (process.argv[2] === "serve") {
  const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon" };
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
      return res.end(fs.readFileSync(path.join(DIST, "404.html")));
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(fs.readFileSync(file));
  }).listen(4000, () => console.log("→ http://localhost:4000"));
}
