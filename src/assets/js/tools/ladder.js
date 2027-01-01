(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const { rand, shuffle, split } = window.MSRand;
  const COLORS = ["#2457F5", "#E8590C", "#2B8A3E", "#E03131", "#7048E8", "#0C8599", "#C2255C", "#B08900", "#5C940D", "#AE3EC9", "#1864AB", "#868E96"];
  const MAX = 12, W = 100, H = 24; // W: 세로줄 간격, H: 가로줄 한 층 높이
  const LOSE = T("꽝", "Nothing");
  let people, prizes, rungs, goal, seen, moving;
  $("people").value = T("참가자 1\n참가자 2\n참가자 3\n참가자 4", "Player 1\nPlayer 2\nPlayer 3\nPlayer 4");
  $("prizes").value = T("당첨\n꽝\n꽝\n꽝", "Winner\nNothing\nNothing\nNothing");
  function count() {
    const a = split($("people").value).length, b = split($("prizes").value).length;
    $("n-people").textContent = T(`${a}명`, `(${a})`); $("n-prizes").textContent = T(`${b}개`, `(${b})`);
    $("err").textContent = "";
  }

  // 누가 어디로 갈지(goal)를 먼저 고르게 뽑고, 무작위 가로줄 뒤에 그 결과가 되도록 가로줄을 더함.
  // 가로줄만 무작위로 그으면 처음 자리 근처로 떨어질 확률이 높아져 공정하지 않음
  function build(n) {
    goal = shuffle(Array.from({ length: n }, (_, i) => i));
    for (;;) {
      const at = Array.from({ length: n }, (_, i) => i), layers = [];
      const step = (c, row) => { [at[c], at[c + 1]] = [at[c + 1], at[c]]; row.push(c); };
      for (let r = 0; r < 8; r++) { const row = []; for (let c = 0; c < n - 1; c++) if (rand(5) < 2) { step(c, row); c++; } layers.push(row); }
      for (let r = 0; r <= n; r++) { const row = []; for (let c = r % 2; c < n - 1; c += 2) if (goal[at[c]] > goal[at[c + 1]]) step(c, row); layers.push(row); }
      rungs = layers.filter((x) => x.length);
      if (Array.from({ length: n - 1 }, (_, c) => c).every((c) => rungs.some((r) => r.includes(c)))) return; // 모든 칸에 가로줄이 하나 이상
    }
  }
  const x = (c) => (c + 0.5) * W, y = (r, c) => (r + 1) * H + ((c * 7) % 3 - 1) * 5; // 같은 층이라도 높이를 조금씩 다르게
  function trace(i) {
    const p = [[x(i), 0]];
    let c = i;
    rungs.forEach((row, r) => {
      const k = row.includes(c) ? c : row.includes(c - 1) ? c - 1 : -1;
      if (k < 0) return;
      p.push([x(c), y(r, k)]); c = k === c ? c + 1 : c - 1; p.push([x(c), y(r, k)]);
    });
    p.push([x(c), (rungs.length + 1) * H]);
    return { p, end: c };
  }
  const svg = (tag, attrs) => { const e = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  function draw() {
    const n = people.length, h = (rungs.length + 1) * H;
    $("ld").style.minWidth = n * 62 + "px";
    $("svg").setAttribute("viewBox", `0 0 ${n * W} ${h}`); $("svg").style.height = h + "px";
    const line = (x1, y1, x2, y2) => svg("line", { x1, y1, x2, y2, class: "ld-line" });
    $("svg").replaceChildren(...people.map((_, i) => line(x(i), 0, x(i), h)), ...rungs.flatMap((row, r) => row.map((c) => line(x(c), y(r, c), x(c + 1), y(r, c)))));
    for (const id of ["top", "bottom"]) $(id).style.gridTemplateColumns = `repeat(${n},minmax(0,1fr))`;
    $("top").replaceChildren(...people.map((name, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ld-name"; b.textContent = name; b.title = name;
      b.addEventListener("click", () => run(i));
      return b;
    }));
    $("bottom").replaceChildren(...prizes.map(() => { const d = document.createElement("div"); d.className = "ld-prize"; d.textContent = "?"; return d; }));
    $("result").replaceChildren(); $("copy").hidden = true; $("all").disabled = false;
  }
  function reveal(i, end) {
    seen.set(i, end);
    const color = COLORS[i % COLORS.length], b = $("top").children[i], d = $("bottom").children[end];
    b.style.background = color; b.classList.add("done");
    d.textContent = prizes[end]; d.title = prizes[end]; d.style.borderColor = color; d.classList.add("done");
    $("result").replaceChildren(...[...seen].sort((a, c) => a[0] - c[0]).map(([p, e]) => {
      const r = document.createElement("div"), a = document.createElement("span"), c = document.createElement("span");
      r.className = "row"; a.textContent = people[p]; c.textContent = prizes[e];
      r.append(a, c);
      return r;
    }));
    $("copy").hidden = false; $("all").disabled = seen.size === people.length;
  }
  function run(i, quick) {
    if (seen.has(i) || (moving && !quick)) return;
    const { p, end } = trace(i), path = svg("polyline", { class: "ld-path", stroke: COLORS[i % COLORS.length] });
    $("svg").append(path);
    const pts = (l) => l.map((q) => q.join()).join(" ");
    if (quick) { path.setAttribute("points", pts(p)); return reveal(i, end); }
    const len = p.slice(1).map((q, k) => Math.hypot(q[0] - p[k][0], q[1] - p[k][1])), sum = len.reduce((a, b) => a + b, 0), t0 = performance.now(), game = rungs;
    moving = true;
    const frame = (now) => {
      if (game !== rungs || seen.has(i)) return; // 그 사이 다시 섞었거나 '모두 보기'를 누름
      let left = Math.min(1, Math.max(0, now - t0) / 2200) * sum;
      const out = [p[0]];
      for (let k = 0; k < len.length && left > 0; k++) { const f = Math.min(1, left / len[k]); out.push([p[k][0] + (p[k + 1][0] - p[k][0]) * f, p[k][1] + (p[k + 1][1] - p[k][1]) * f]); left -= len[k]; }
      path.setAttribute("points", pts(out));
      if (now - t0 < 2200) return requestAnimationFrame(frame);
      moving = false;
      reveal(i, end);
    };
    requestAnimationFrame(frame);
  }
  function start() { seen = new Map(); moving = false; build(people.length); draw(); }
  $("make").addEventListener("click", () => {
    people = split($("people").value); prizes = split($("prizes").value);
    const err = people.length < 2 ? T("참가자를 2명 이상 입력하세요", "Enter at least 2 players") : people.length > MAX ? T(`참가자는 ${MAX}명까지예요`, `Up to ${MAX} players`)
      : prizes.length > people.length ? T("결과가 참가자보다 많아요", "There are more results than players") : "";
    $("err").textContent = err;
    if (err) return;
    while (prizes.length < people.length) prizes.push(LOSE);
    $("setup").hidden = true; $("play").hidden = false;
    start();
  });
  $("all").addEventListener("click", () => { moving = false; document.querySelectorAll(".ld-path").forEach((e) => e.remove()); const old = [...seen.keys()]; seen.clear(); people.forEach((_, i) => run(i, true)); if (!old.length) $("result").scrollIntoView({ block: "nearest" }); });
  $("redo").addEventListener("click", start);
  $("edit").addEventListener("click", () => { $("play").hidden = true; $("setup").hidden = false; });
  $("copy").addEventListener("click", () => copy([...seen].sort((a, b) => a[0] - b[0]).map(([p, e]) => `${people[p]} → ${prizes[e]}`).join("\n")));
  ["people", "prizes"].forEach((id) => $(id).addEventListener("input", count));
  count();
})();
