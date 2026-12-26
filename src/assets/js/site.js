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
    store.set("recent", list.slice(0, 6));
  }

  // [data-copy] 요소를 누르면 그 내용(또는 data-copy 값)을 복사
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-copy]");
    if (el) copy(el.dataset.copy || el.textContent.trim());
  });

  window.MS = { $, fmt, toast, copy, store };
})();
