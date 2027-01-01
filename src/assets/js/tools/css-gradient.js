(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const PRESETS = [["#2457F5", "#22D3EE"], ["#FF7E5F", "#FEB47B"], ["#7F00FF", "#E100FF"], ["#11998E", "#38EF7D"], ["#F953C6", "#B91D73"], ["#0F2027", "#2C5364"], ["#FDC830", "#F37335"], ["#A1C4FD", "#C2E9FB"], ["#FF9A9E", "#FAD0C4"], ["#FF0080", "#7928CA", "#0070F3"], ["#FFECD2", "#FCB69F"], ["#00C6FF", "#0072FF"]];
  const even = (colors) => colors.map((c, i) => ({ c, p: Math.round((i / (colors.length - 1)) * 100) }));
  let type = "linear", stops = even(PRESETS[0]);

  const sorted = () => [...stops].sort((a, b) => a.p - b.p);
  function value() {
    const list = sorted().map((s) => `${s.c.toUpperCase()} ${s.p}%`).join(", "), a = $("ang").value;
    return type === "linear" ? `linear-gradient(${a}deg, ${list})` : type === "radial" ? `radial-gradient(circle, ${list})` : `conic-gradient(from ${a}deg, ${list})`;
  }
  function show() {
    $("ang-v").textContent = $("ang").value + "°";
    $("ang-row").hidden = type === "radial";
    $("view").style.background = value();
    $("css").value = `background: ${value()};`;
  }
  // 색 줄을 다시 그림 (개수나 순서가 바뀔 때만)
  function draw() {
    $("stops").replaceChildren(...stops.map((s, i) => {
      const r = document.createElement("div");
      r.className = "stop";
      const n = i + 1;
      r.innerHTML = `<input type="color" autocomplete="off" aria-label="${T(`${n}번째 색`, `Color ${n}`)}"><input class="input code-in hex" autocomplete="off" maxlength="7" spellcheck="false" aria-label="${T(`${n}번째 색 코드`, `Color ${n} code`)}"><input type="range" autocomplete="off" min="0" max="100" aria-label="${T(`${n}번째 색 위치`, `Color ${n} position`)}"><output></output><button type="button" class="btn" aria-label="${T(`${n}번째 색 삭제`, `Remove color ${n}`)}">✕</button>`;
      const [pick, hex, pos, out, del] = r.children;
      const sync = () => { pick.value = s.c; pos.value = s.p; out.textContent = s.p + "%"; };
      sync(); hex.value = s.c.toUpperCase();
      pick.addEventListener("input", () => { s.c = pick.value; hex.value = s.c.toUpperCase(); show(); });
      hex.addEventListener("input", () => {
        const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(hex.value.trim());
        if (m) { s.c = "#" + (m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]).toLowerCase(); sync(); show(); }
      });
      hex.addEventListener("change", () => { hex.value = s.c.toUpperCase(); });
      pos.addEventListener("input", () => { s.p = +pos.value; sync(); show(); });
      del.disabled = stops.length <= 2;
      del.addEventListener("click", () => { stops.splice(i, 1); draw(); });
      return r;
    }));
    $("add").disabled = stops.length >= 6;
    show();
  }
  const mix = (a, b) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join("");
  $("add").addEventListener("click", () => {
    // 가장 넓은 간격의 가운데에 중간색을 넣음
    const l = sorted();
    let k = 1;
    for (let i = 2; i < l.length; i++) if (l[i].p - l[i - 1].p > l[k].p - l[k - 1].p) k = i;
    l.splice(k, 0, { c: mix(l[k - 1].c, l[k].c), p: Math.round((l[k - 1].p + l[k].p) / 2) });
    stops = l;
    draw();
  });
  $("flip").addEventListener("click", () => { stops = sorted().reverse().map((s) => ({ c: s.c, p: 100 - s.p })); draw(); });
  $("random").addEventListener("click", () => {
    const h = Math.random() * 360, hsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); };
    stops = stops.map((s, i) => ({ c: hsl((h + i * (30 + Math.random() * 40)) % 360, 0.65 + Math.random() * 0.3, 0.5 + Math.random() * 0.2), p: s.p }));
    draw();
  });
  $("ang").addEventListener("input", show);
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-type]");
    if (!b) return;
    type = b.dataset.type;
    $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    show();
  });
  PRESETS.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.style.background = `linear-gradient(135deg, ${p.join(", ")})`;
    b.setAttribute("aria-label", p.join(" → "));
    b.title = p.join(" → ");
    b.addEventListener("click", () => { stops = even(p); draw(); });
    $("presets").append(b);
  });
  $("copy").addEventListener("click", () => copy($("css").value));
  draw();
})();
