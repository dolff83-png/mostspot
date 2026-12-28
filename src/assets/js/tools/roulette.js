(() => {
  "use strict";
  const { $, T, toast, store } = window.MS;
  const COLORS = ["#2457F5", "#F59F00", "#2B8A3E", "#E03131", "#7048E8", "#1098AD", "#D9480F", "#C2255C", "#5C940D", "#1864AB"];
  const SAMPLES = ["김치찌개\n돈가스\n짜장면\n쌀국수\n초밥\n햄버거", "Pizza\nBurger\nSushi\nPasta\nTacos\nSalad"];
  const SAMPLE = T(...SAMPLES);
  const MAX = 30;
  const cv = $("wheel"), ctx = cv.getContext("2d");
  let angle = 0, spinning = false;
  const history = [];

  const items = () => $("items").value.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, MAX);
  const rand = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };

  function draw() {
    const list = items();
    const W = cv.width, R = W / 2 - 8, c = W / 2;
    ctx.clearRect(0, 0, W, W);
    if (!list.length) {
      ctx.fillStyle = "#F1F3F5"; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5B6270"; ctx.font = "500 40px 'IBM Plex Sans KR', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(T("항목을 입력하세요", "Enter your options"), c, c);
      return;
    }
    const step = (Math.PI * 2) / list.length;
    list.forEach((name, i) => {
      // 0번 칸이 맨 위(12시)에서 시작해 시계 방향으로
      const a0 = angle - Math.PI / 2 + i * step;
      ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, R, a0, a0 + step); ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length] + (list.length % COLORS.length === 1 && i === list.length - 1 ? "CC" : "");
      ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
      ctx.save();
      ctx.translate(c, c); ctx.rotate(a0 + step / 2);
      ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.textBaseline = "middle";
      const size = Math.max(22, Math.min(46, 360 / list.length + 14));
      ctx.font = `700 ${size}px 'IBM Plex Sans KR', sans-serif`;
      const label = name.length > 12 ? name.slice(0, 11) + "…" : name;
      ctx.fillText(label, R - 28, 0);
      ctx.restore();
    });
    ctx.beginPath(); ctx.arc(c, c, 46, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
  }

  function spin() {
    const list = items();
    if (spinning) return;
    if (list.length < 2) return toast(T("항목을 2개 이상 입력하세요", "Enter at least 2 options"));
    spinning = true;
    $("spin").disabled = true;
    $("result").textContent = "";
    const pick = rand(list.length);
    const step = (Math.PI * 2) / list.length;
    // 화살표(맨 위)가 pick 칸 안의 무작위 위치에 오도록 최종 각도 계산
    const inside = (0.15 + Math.random() * 0.7) * step;
    const target = -(pick * step + inside);
    const full = Math.PI * 2;
    const start = angle;
    let end = target - full * (6 + rand(3));
    while (end > start - full * 5) end -= full;
    const dur = 4200, t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    const frame = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      angle = start + (end - start) * ease(t);
      draw();
      if (t < 1) return requestAnimationFrame(frame);
      angle = ((end % full) + full) % full;
      spinning = false;
      $("spin").disabled = false;
      const name = list[pick];
      $("result").textContent = `🎉 ${name}`;
      history.push(name);
      $("history").innerHTML = history.map((h) => `<li></li>`).join("");
      [...$("history").children].forEach((li, i) => (li.textContent = history[i]));
      $("history-box").hidden = false;
      if ($("remove").checked) {
        const rest = [...list];
        rest.splice(pick, 1);
        setTimeout(() => { $("items").value = rest.join("\n"); save(); draw(); }, 900);
      }
    };
    requestAnimationFrame(frame);
  }

  function save() {
    const list = items();
    $("cnt").textContent = list.length + T("개", "") + (list.length >= MAX ? T(" (최대)", " (max)") : "");
    store.set("roulette", { items: $("items").value, remove: $("remove").checked });
  }

  const saved = store.get("roulette");
  // 손대지 않은 예시는 저장된 언어와 상관없이 지금 페이지 언어의 예시로 보여 줌
  $("items").value = saved && !SAMPLES.includes(saved.items) ? saved.items : SAMPLE;
  $("remove").checked = !!saved?.remove;
  $("items").addEventListener("input", () => { if (!spinning) draw(); save(); });
  $("remove").addEventListener("change", save);
  $("spin").addEventListener("click", spin);
  $("shuffle").addEventListener("click", () => {
    const l = items();
    for (let i = l.length - 1; i > 0; i--) { const j = rand(i + 1); [l[i], l[j]] = [l[j], l[i]]; }
    $("items").value = l.join("\n"); save(); draw();
  });
  $("sample").addEventListener("click", () => { $("items").value = SAMPLE; save(); draw(); });
  save();
  draw();
  if (document.fonts) document.fonts.ready.then(draw);
})();
