(() => {
  "use strict";
  const { $, T } = window.MS;
  const X = window.MSTest, N = 30, area = $("area"), dot = $("dot");
  let size = 48, state = "idle", hit = 0, miss = 0, t0 = 0, pos = null;
  const key = () => "aim-" + size;
  const showBest = () => { const b = X.best(key()); $("record").textContent = b ? b + "ms" : "-"; };
  function place(x, y) { pos = { x, y }; dot.style.left = x + "px"; dot.style.top = y + "px"; dot.style.width = dot.style.height = size + "px"; }
  function move() {
    const w = area.clientWidth, h = area.clientHeight, m = size / 2 + 6;
    let x, y, k = 0;
    do { x = m + Math.random() * (w - 2 * m); y = m + Math.random() * (h - 2 * m); } while (Math.hypot(x - pos.x, y - pos.y) < Math.min(w, h) * 0.3 && ++k < 50); // 너무 가까이 나오지 않게
    place(x, y);
  }
  function show() {
    $("hit").textContent = `${hit} / ${N}`;
    $("acc").textContent = hit + miss ? Math.round((hit / (hit + miss)) * 100) : "-";
  }
  function ready() {
    state = "idle"; hit = miss = 0;
    $("avg").textContent = "-";
    $("big").textContent = T("표적을 누르면 시작해요", "Click the target to start");
    dot.hidden = false;
    place(area.clientWidth / 2, area.clientHeight / 2);
    show(); showBest();
  }
  area.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || state === "done") return;
    e.preventDefault();
    const r = area.getBoundingClientRect();
    const on = Math.hypot(e.clientX - r.left - area.clientLeft - pos.x, e.clientY - r.top - area.clientTop - pos.y) <= size / 2;
    if (state === "idle") { if (!on) return; state = "run"; $("big").textContent = ""; t0 = performance.now(); return move(); }
    if (!on) { miss++; return show(); }
    hit++;
    const avg = Math.round((performance.now() - t0) / hit);
    $("avg").textContent = avg;
    show();
    if (hit < N) return move();
    state = "done"; dot.hidden = true;
    const acc = Math.round((hit / (hit + miss)) * 100), top = acc >= 80 && X.record(key(), avg, false);
    $("big").textContent = T(`표적당 ${avg}ms · 정확도 ${acc}%`, `${avg} ms per target · ${acc}% accuracy`) + (top ? T(" · 최고 기록이에요!", " · New personal best!") : "");
    showBest();
  });
  X.seg($("sizes"), "size", (v) => { size = +v; ready(); });
  $("again").addEventListener("click", ready);
  $("reset").addEventListener("click", () => { X.forget("aim-"); showBest(); });
  window.addEventListener("resize", () => { if (state === "idle") ready(); else if (state === "run") place(Math.min(pos.x, area.clientWidth - size / 2), pos.y); });
  ready();
})();
