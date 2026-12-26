/* 메인: 카테고리 탭, 검색, 최근 사용한 도구 */
(() => {
  "use strict";
  const { $, store } = window.MS;
  const { cats, tools, limit } = window.MS_DATA;
  const state = { q: "", cat: "pop" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const norm = (s) => s.toLowerCase().replace(/\s+/g, "");

  const card = (t) => {
    const m = cats[t.c];
    return `<a href="${t.u}" class="card"><span class="badge" aria-hidden="true" style="background:${m.soft};color:${m.ink}">${esc(t.b)}</span><span class="card-body"><span class="card-title">${esc(t.n)}</span><span class="card-desc">${esc(t.d)}</span></span></a>`;
  };

  function render() {
    const q = norm(state.q);
    const matched = q
      ? tools.filter((t) => norm(t.n + t.d + t.k).includes(q))
      : state.cat === "pop"
        ? tools.filter((t) => t.p).sort((a, b) => a.p - b.p)
        : tools.filter((t) => t.c === state.cat);
    const shown = q ? matched : matched.slice(0, limit);
    $("grid").innerHTML = shown.map(card).join("");
    $("empty").hidden = matched.length > 0;

    $("heading").textContent = q ? `"${state.q.trim()}" 검색 결과` : state.cat === "pop" ? "지금 많이 쓰는 도구" : cats[state.cat].name + " 도구";
    $("count").textContent = q ? matched.length + "개" : state.cat === "pop" ? "TOP " + shown.length : matched.length + "개 도구";

    const hasMore = !q && state.cat !== "pop" && matched.length > limit;
    $("all-wrap").hidden = !hasMore;
    if (hasMore) {
      $("all-link").href = `/${state.cat}/`;
      $("all-link").textContent = `${cats[state.cat].name} 도구 ${matched.length}개 전체 보기 →`;
    }
    document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", String(!q && b.dataset.cat === state.cat)));
  }

  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest(".tab");
    if (!b) return;
    state.cat = b.dataset.cat;
    state.q = "";
    $("q").value = "";
    b.scrollIntoView({ block: "nearest", inline: "nearest" });
    render();
  });
  $("hot").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    state.q = b.textContent;
    $("q").value = state.q;
    render();
  });
  $("q").addEventListener("input", (e) => { state.q = e.target.value; render(); });
  $("q").closest("form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = $("q").value;
    render();
    const one = tools.filter((t) => norm(t.n + t.d + t.k).includes(norm(state.q)));
    if (one.length === 1) location.href = one[0].u; // 결과가 하나면 바로 이동
  });

  // 다른 페이지 검색창에서 넘어온 검색어 (?q=...)
  const initQ = new URLSearchParams(location.search).get("q");
  if (initQ) { state.q = initQ; $("q").value = initQ; render(); }

  // 최근 사용한 도구
  const recent = store.get("recent", []).map((s) => tools.find((t) => t.s === s)).filter(Boolean);
  if (recent.length) {
    $("recent").innerHTML = recent.map((t) => `<a href="${t.u}">${esc(t.n)}</a>`).join("");
    $("recent-panel").hidden = false;
  }
})();
