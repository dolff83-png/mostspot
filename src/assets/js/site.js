/* 모든 페이지 공통: 토스트, 복사, 저장소, 최근 사용한 도구 기록 */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const fmt = (n, max = 4) =>
    Number.isFinite(n) ? n.toLocaleString("ko-KR", { maximumFractionDigits: max }) : "-";

  let toastEl, toastTimer;
  function toast(text) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastEl.hidden = true), 1600);
  }

  async function copy(text, done = "복사했어요") {
    if (!text) return toast("복사할 내용이 없어요");
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const t = document.createElement("textarea");
      t.value = text;
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    toast(done);
  }

  // 브라우저 저장소 (사용할 수 없는 환경에서도 오류 없이 동작)
  const store = {
    get(key, fallback = null) {
      try {
        const v = localStorage.getItem("mostspot:" + key);
        return v === null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem("mostspot:" + key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    },
    remove(key) {
      try { localStorage.removeItem("mostspot:" + key); } catch (e) { /* 무시 */ }
    },
  };

  // 최근 사용한 도구 (도구 페이지에서만 기록)
  const slug = document.body.dataset.tool;
  if (slug) {
    const list = store.get("recent", []).filter((s) => s !== slug);
    list.unshift(slug);
    store.set("recent", list.slice(0, 12));
  }

  // [data-copy] 요소를 누르면 그 내용(또는 data-copy 값)을 복사
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-copy]");
    if (el) copy(el.dataset.copy || el.textContent.trim());
  });

  // 상단 검색창: 입력하는 즉시 도구 목록을 펼쳐 보여 줌
  const form = $("hsearch");
  if (form) {
    const input = $("hq"), list = $("hs-list");
    const norm = (s) => String(s).toLowerCase().replace(/\s+/g, "");
    const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
    let index = null, loading = null, hits = [], active = -1;

    const load = () => loading || (loading = fetch(form.dataset.index)
      .then((r) => r.json()).then((d) => (index = d)).catch(() => (index = [])));
    const find = (q) => (q ? (index || []).filter((t) => norm(t.n + t.d + t.k + t.c).includes(q)) : []);

    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; }
    function paint() {
      list.querySelectorAll(".hs-item").forEach((el, i) => el.setAttribute("aria-selected", String(i === active)));
    }
    async function show() {
      const q = norm(input.value);
      if (!q) return close();
      await load();
      if (norm(input.value) !== q) return; // 그 사이 입력이 바뀌었으면 무시
      hits = find(q);
      active = -1;
      list.innerHTML = hits.length
        ? hits.slice(0, 8).map((t, i) => `<a href="${t.u}" class="hs-item" role="option" id="hs-${i}" aria-selected="false"><span class="hs-badge" aria-hidden="true">${esc(t.b)}</span><span><b>${esc(t.n)}</b><small>${esc(t.c)} · ${esc(t.d)}</small></span></a>`).join("")
        : `<p class="hs-empty">"${esc(input.value.trim())}"에 맞는 도구가 없어요. <a href="/contact/">필요한 도구 알려 주기</a></p>`;
      list.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    // 검색 버튼: 상단바 아래 검색창을 열고 닫음
    const toggle = $("hsearch-toggle"), panel = $("hsearch-panel");
    function setPanel(open) {
      if (!panel) return;
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "검색 닫기" : "도구 검색");
      $("header").classList.toggle("is-open", open);
      if (open) { load(); input.focus(); } else { close(); }
    }
    if (toggle) toggle.addEventListener("click", () => setPanel(panel.hidden));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel && !panel.hidden) { setPanel(false); toggle.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (panel && !panel.hidden && !$("header").contains(e.target)) setPanel(false);
    });

    input.addEventListener("focus", load, { once: true });
    input.addEventListener("input", show);
    input.addEventListener("keydown", (e) => {
      const items = list.querySelectorAll(".hs-item");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        if (list.hidden || !items.length) return;
        e.preventDefault();
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
        paint();
        input.setAttribute("aria-activedescendant", "hs-" + active);
      } else if (e.key === "Escape") {
        close();
      }
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const q = norm(input.value);
      if (!q) return input.focus();
      await load();
      const items = list.querySelectorAll(".hs-item");
      const pick = active >= 0 && !list.hidden ? items[active] : null;
      const res = find(q);
      if (pick) location.href = pick.getAttribute("href");
      else if (res.length === 1) location.href = res[0].u; // 결과가 하나면 바로 이동
      else location.href = "/?q=" + encodeURIComponent(input.value.trim()); // 여러 개·없음: 메인 검색 결과로
    });
    document.addEventListener("click", (e) => { if (!form.contains(e.target)) close(); });
  }

  window.MS = { $, fmt, toast, copy, store };
})();
