(() => {
  "use strict";
  const { $, T } = window.MS;
  const s = { scale: 4.5, method: "ratio" };
  const OUT = [[4.5, "v-45"], [4.3, "v-43"], [4, "v-40"], [100, "v-100"]];
  // 같은 등급끼리의 점수 [4.5 만점, 4.3 만점, 100점 만점]: A+ A0 B+ B0 C+ C0 D+ D0. 100점은 평점 × 10 + 55
  const GRADES = [[4.5, 4.3, 100], [4, 4, 95], [3.5, 3.3, 90], [3, 3, 85], [2.5, 2.3, 80], [2, 2, 75], [1.5, 1.3, 70], [1, 1, 65]];
  const COL = { 4.5: 0, 4.3: 1, 100: 2 };

  // 등급 사이의 점수는 두 등급 사이에서 비례로 나눔. 바꿀 수 없으면 NaN
  function byGrade(v, from, to) {
    const a = COL[from], b = COL[to];
    if (a === undefined || b === undefined) return NaN;
    for (let i = 1; i < GRADES.length; i++) {
      const hi = GRADES[i - 1], lo = GRADES[i];
      if (v >= lo[a]) return lo[b] + ((v - lo[a]) / (hi[a] - lo[a])) * (hi[b] - lo[b]);
    }
    return NaN;
  }

  function render() {
    document.querySelectorAll("[data-scale]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.scale) === s.scale)));
    document.querySelectorAll("[data-method]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.method === s.method)));
    $("gpa").placeholder = s.scale === 100 ? T("예: 92.5", "e.g. 92.5") : T("예: 3.8", "e.g. 3.8");
    const raw = $("gpa").value.trim().replace(",", ".");
    const v = raw === "" ? NaN : Number(raw);
    const over = v > s.scale || v < 0 || (raw !== "" && Number.isNaN(v));
    const ok = Number.isFinite(v) && !over;
    for (const [to, id] of OUT) {
      const x = !ok ? NaN : to === s.scale ? v : s.method === "ratio" ? (v / s.scale) * to : byGrade(v, s.scale, to);
      const text = Number.isFinite(x) ? (Math.round(x * 100 + 1e-9) / 100).toFixed(2) : "-";
      $(id).textContent = text;
      $(id).dataset.copy = text === "-" ? "" : text;
      $(id).closest(".stat").classList.toggle("main", to !== s.scale);
    }
    const max = s.scale === 4 ? "4.0" : String(s.scale);
    const msg = $("msg");
    msg.className = over ? "note msg-over" : "note";
    msg.textContent = over ? T(`0부터 ${max} 사이의 숫자를 입력하세요.`, `Enter a number from 0 to ${max}.`)
      : s.method === "ratio" ? T("내 학점 ÷ 만점 × 바꿀 만점으로 계산해요. 채용 지원서에서 많이 쓰는 방식이에요.", "Your GPA ÷ its maximum × the new maximum. Many Korean job applications use this method.")
      : s.scale === 4 ? T("4.0 만점은 학교마다 등급별 점수가 달라 비율 기준으로만 바꿀 수 있어요.", "Grade points on the 4.0 scale vary by school, so only the ratio method is available.")
      : ok && v < GRADES[7][COL[s.scale]] ? T("D0보다 낮은 점수는 등급 기준으로 바꿀 수 없어요.", "Scores below D0 cannot be converted by grade.")
      : T("같은 등급(A+, A0 등)의 점수끼리 맞춰 계산해요. 4.0 만점은 학교마다 등급별 점수가 달라 표시하지 않아요.", "Matches points for the same letter grade. The 4.0 scale is left out because its grade points vary by school.");
  }

  $("scale").addEventListener("click", (e) => { const b = e.target.closest("[data-scale]"); if (b) { s.scale = Number(b.dataset.scale); render(); } });
  $("method").addEventListener("click", (e) => { const b = e.target.closest("[data-method]"); if (b) { s.method = b.dataset.method; render(); } });
  $("gpa").addEventListener("input", render);
  render();
})();
