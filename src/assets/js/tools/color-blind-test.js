(() => {
  "use strict";
  const { $, T } = window.MS;
  const SIZE = 560;
  // 선형 RGB ↔ 원추세포 반응(LMS). Viénot 외(1999)의 행렬
  const M = [[17.8824, 43.5161, 4.11935], [3.45565, 27.1554, 3.86714], [0.0299566, 0.184309, 1.46709]];
  function invert(m) {
    const [[a, b, c], [d, e, f], [g, h, i]] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C;
    return [[A, c * h - b * i, b * f - c * e], [B, a * i - c * g, c * d - a * f], [C, b * g - a * h, a * e - b * d]].map((r) => r.map((x) => x / D));
  }
  const INV = invert(M);
  // 원추세포 하나의 반응만 다른 두 색을 만듦. 그 세포가 없는 사람에게는 두 색이 같아 보임
  // cone 0: 적색(L), 1: 녹색(M), 2: 청색(S)
  function pair(cone, base, soft) {
    const dir = INV.map((r) => r[cone]);
    let k = Infinity; // 두 색이 모두 화면에 나올 수 있는 범위에서 가장 크게
    base.forEach((b, i) => { if (dir[i]) k = Math.min(k, (b - 0.004) / Math.abs(dir[i]), (0.98 - b) / Math.abs(dir[i])); });
    if (soft) k *= 0.5; // 연한 그림: 약한 색약도 드러나게 차이를 줄임
    return [1, -1].map((s) => base.map((b, i) => b + s * k * dir[i]));
  }
  const PLATES = {
    control: () => [[0.75, 0.16, 0.03], [0.16, 0.3, 0.62]],
    red: (soft) => pair(0, [0.42, 0.3, 0.1], soft),
    green: (soft) => pair(1, [0.42, 0.3, 0.1], soft),
    blue: () => pair(2, [0.5, 0.42, 0.42]),
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const css = (rgb, lum) => `rgb(${rgb.map((v) => { v = Math.min(1, Math.max(0, v * lum)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); }).join(",")})`;

  function paint(canvas, text, type, soft) {
    const m = document.createElement("canvas"), g = m.getContext("2d", { willReadFrequently: true });
    m.width = m.height = SIZE;
    g.font = "900 300px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, SIZE / 2, SIZE / 2 + 12);
    const mask = g.getImageData(0, 0, SIZE, SIZE).data, inside = (x, y) => mask[((y | 0) * SIZE + (x | 0)) * 4 + 3] > 128;
    let [a, b] = PLATES[type](soft);
    if (type !== "control" && Math.random() < 0.5) [a, b] = [b, a]; // 숫자와 바탕 색을 바꿔 가며
    const c = canvas.getContext("2d"), R = SIZE / 2 - 6, cell = 24, grid = new Map();
    c.clearRect(0, 0, SIZE, SIZE);
    const near = (x, y, r) => {
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const d of grid.get(((x / cell) | 0) + i + "," + (((y / cell) | 0) + j)) || []) if (Math.hypot(d[0] - x, d[1] - y) < d[2] + r + 1.2) return true;
      return false;
    };
    for (const [r, tries] of [[11, 900], [8.5, 2500], [6, 6000], [4, 9000]]) for (let t = 0; t < tries; t++) {
      const q = R * Math.sqrt(Math.random()), w = Math.random() * 2 * Math.PI, x = SIZE / 2 + q * Math.cos(w), y = SIZE / 2 + q * Math.sin(w);
      if (q + r > R || near(x, y, r)) continue;
      const k = ((x / cell) | 0) + "," + ((y / cell) | 0);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push([x, y, r]);
      // 점마다 밝기를 다르게 해서 밝기 차이로 숫자를 알아보지 못하게 함
      c.fillStyle = css(inside(x, y) ? a : b, rand(0.45, 1));
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  }

  let list = [], at = 0;
  const two = () => String(Math.floor(rand(12, 99)));
  function start() {
    const used = new Set();
    const pick = () => { let n; do n = two(); while (used.has(n) || n[1] === "0"); used.add(n); return n; };
    list = ["control", ...shuffle(["red", "red", "red soft", "red soft", "green", "green", "green soft", "green soft", "blue", "blue", "blue"])].map((t) => ({ type: t.split(" ")[0], soft: t.endsWith("soft"), n: pick(), got: null }));
    at = 0;
    $("intro").hidden = $("result").hidden = true; $("quiz").hidden = false;
    show();
  }
  function show() {
    const q = list[at];
    $("step").textContent = `${at + 1} / ${list.length}`;
    paint($("plate"), q.n, q.type, q.soft);
    const opts = new Set([q.n]);
    // 한 자리만 같은 숫자를 섞어 어림짐작을 줄임
    opts.add(q.n[0] + ((+q.n[1] + 3) % 9 + 1)); opts.add(((+q.n[0] + 4) % 9 + 1) + q.n[1]);
    while (opts.size < 6) { const n = two(); if (n[1] !== "0") opts.add(n); }
    const btn = (label, v, cls = "") => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + cls; b.textContent = label; b.addEventListener("click", () => answer(v)); return b; };
    $("ans").replaceChildren(...shuffle([...opts]).map((n) => btn(n, n)), btn(T("숫자가 안 보여요", "I see no number"), "", "none"));
  }
  function answer(v) { list[at].got = v; at++; if (at < list.length) show(); else finish(); }
  function finish() {
    const count = (...t) => { const l = list.filter((q) => t.includes(q.type)); return [l.filter((q) => q.got === q.n).length, l.length]; };
    const [rg, rgAll] = count("red", "green"), [by, byAll] = count("blue"), bad = rgAll - rg, badBy = byAll - by, ctrl = list[0].got === list[0].n;
    $("rg").textContent = `${rg} / ${rgAll}`; $("by").textContent = `${by} / ${byAll}`;
    const [say, more] = !ctrl ? [T("화면 설정을 확인하고 다시 해 보세요", "Check your screen and try again"), T("누구나 볼 수 있는 첫 번째 그림을 맞히지 못했어요. 밝기와 색 필터 설정을 확인하세요.", "The first plate, which everyone should be able to read, was missed. Check your brightness and color filters.")]
      : bad >= 4 ? [T("빨강과 초록을 구분하기 어려울 수 있어요", "You may have trouble telling red and green apart"), T("적록 그림을 절반 이상 읽지 못했어요. 안과에서 정식 검사를 받아 보세요.", "You missed at least half of the red-green plates. Consider a proper test with an eye doctor.")]
      : badBy >= 2 ? [T("파랑과 노랑을 구분하기 어려울 수 있어요", "You may have trouble telling blue and yellow apart"), T("청황 그림은 블루라이트 차단 설정의 영향을 크게 받아요. 설정을 끄고 다시 해 보세요.", "Blue-yellow plates are strongly affected by night mode. Turn it off and try again.")]
      : bad + badBy >= 2 ? [T("몇 장을 놓쳤어요", "You missed a few plates"), T("밝은 화면에서 천천히 다시 해 보세요. 결과가 계속 같으면 안과 검사를 권해요.", "Try again slowly on a bright screen. If it keeps happening, see an eye doctor.")]
      : [T("색을 잘 구분하고 있어요", "You seem to tell colors apart well"), T("이 테스트에서는 색을 구분하는 데 어려움이 보이지 않았어요.", "This test found no sign of trouble telling colors apart.")];
    $("say").textContent = say; $("more").textContent = more;
    $("list").replaceChildren(...list.map((q) => {
      const d = document.createElement("div"), c = document.createElement("canvas"), ok = q.got === q.n;
      c.width = c.height = SIZE; paint(c, q.n, q.type, q.soft);
      d.className = ok ? "" : "bad";
      d.append(c, T(`정답 ${q.n} · `, `Answer ${q.n} · `) + (ok ? T("맞음", "correct") : q.got ? T(`${q.got} 선택`, `you chose ${q.got}`) : T("안 보임", "not seen")));
      return d;
    }));
    $("quiz").hidden = true; $("result").hidden = false;
  }
  $("start").addEventListener("click", start);
  $("again").addEventListener("click", start);
})();
