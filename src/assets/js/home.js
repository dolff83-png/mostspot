/* 메인: 카테고리 탭, 검색, 최근 사용한 도구 */
(() => {
  "use strict";
  const { $, store, T } = window.MS;
  const { cats, tools, limit } = window.MS_DATA;
  const state = { q: "", cat: "pop" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const norm = (s) => s.toLowerCase().replace(/\s+/g, "");

  const card = (t) => {
    const m = cats[t.c];
    return `<a href="${t.u}" class="card"><span class="badge" aria-hidden="true" style="--soft:${m.soft};--ink:${m.ink}">${esc(t.b)}</span><span class="card-body"><span class="card-title">${esc(t.n)}</span><span class="card-desc">${esc(t.d)}</span></span></a>`;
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

    $("heading").textContent = q ? T(`"${state.q.trim()}" 검색 결과`, `Results for "${state.q.trim()}"`) : state.cat === "pop" ? T("지금 많이 쓰는 도구", "Popular tools") : cats[state.cat].full;
    $("count").textContent = q ? T(`${matched.length}개`, `${matched.length} found`) : state.cat === "pop" ? "TOP " + shown.length : T(`${matched.length}개 도구`, `${matched.length} ${matched.length === 1 ? "tool" : "tools"}`);

    const hasMore = !q && state.cat !== "pop" && matched.length > limit;
    $("all-wrap").hidden = !hasMore;
    if (hasMore) {
      $("all-link").href = T("/", "/en/") + `${state.cat}/`;
      $("all-link").textContent = T(`${cats[state.cat].full} ${matched.length}개 전체 보기 →`, `View all ${matched.length} ${cats[state.cat].full.toLowerCase()} →`);
    }
    // 검색 중에는 어떤 탭도 선택되지 않은 상태로 표시
    document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", String(!q && b.dataset.cat === state.cat)));
    document.querySelectorAll(".htab").forEach((b) => b.setAttribute("aria-pressed", String(!q && b.dataset.cat === state.cat)));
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

  // 상단바용 탭: 본문 탭을 그대로 복제 (아이콘·순서를 한 곳에서만 관리)
  $("htabs").innerHTML = Array.from(document.querySelectorAll(".tab")).map((t) =>
    `<button type="button" class="htab" data-cat="${t.dataset.cat}" aria-pressed="${t.getAttribute("aria-selected")}">${t.innerHTML}</button>`).join("");
  $("htabs").addEventListener("click", (e) => {
    const b = e.target.closest(".htab");
    if (!b) return;
    state.cat = b.dataset.cat;
    state.q = "";
    $("q").value = "";
    render();
    b.scrollIntoView({ block: "nearest", inline: "nearest" });
    $("list-top").scrollIntoView({ behavior: "smooth", block: "start" }); // 바뀐 목록이 바로 보이게
  });
  $("hsearch-btn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => $("q").focus({ preventScroll: true }), 300);
  });

  // 본문 탭이 상단바 뒤로 지나가면 상단바에 탭을 띄움
  function setStuck(on) {
    $("header").classList.toggle("is-stuck", on);
    $("htabs").inert = !on;
    $("hsearch-btn").tabIndex = on ? 0 : -1;
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(([en]) => {
      const rootTop = en.rootBounds ? en.rootBounds.top : $("header").offsetHeight;
      setStuck(!en.isIntersecting && en.boundingClientRect.top < rootTop + 1);
    }, { rootMargin: `-${$("header").offsetHeight}px 0px 0px 0px`, threshold: 0 });
    io.observe($("tabs"));
  }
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
