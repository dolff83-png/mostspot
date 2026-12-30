(() => {
  "use strict";
  const { $, copy, store } = window.MS;
  const KEY = "special-characters";
  const picked = $("picked");
  let recent = store.get(KEY, []);
  if (!Array.isArray(recent)) recent = [];

  function renderRecent() {
    $("recent-box").hidden = !recent.length;
    $("recent-chars").replaceChildren(...recent.map((c) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ch"; b.textContent = c;
      return b;
    }));
  }

  document.querySelector(".tool").addEventListener("click", (e) => {
    const g = e.target.closest("[data-g]");
    if (g) {
      document.querySelectorAll("[data-g]").forEach((b) => b.setAttribute("aria-pressed", String(b === g)));
      document.querySelectorAll("[data-group]").forEach((s) => (s.hidden = g.dataset.g !== "all" && s.dataset.group !== g.dataset.g));
      return;
    }
    const b = e.target.closest(".ch");
    if (!b) return;
    const c = b.textContent;
    picked.value += c;
    copy(c);
    recent = [c, ...recent.filter((x) => x !== c)].slice(0, 20);
    store.set(KEY, recent);
    // 최근 목록에서 누른 경우에는 버튼 자리가 바뀌지 않게 다음 방문 때 순서를 바꿈
    if (!b.closest("#recent-box")) renderRecent();
  });
  $("copy-all").addEventListener("click", () => copy(picked.value));
  $("clear").addEventListener("click", () => { picked.value = ""; picked.focus(); });
  renderRecent();
})();
