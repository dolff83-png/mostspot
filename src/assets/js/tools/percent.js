(() => {
  "use strict";
  const { T } = window.MS;
  const N = window.MSNum;
  const show = (n) => N.show(Math.round(n * 1e4) / 1e4);

  const CALC = {
    of: (a, b) => [a * b / 100],
    ratio: (a, b) => (b === 0 ? null : [a / b * 100, "%"]),
    change: (a, b) => {
      if (a === 0) return null;
      const p = (b - a) / Math.abs(a) * 100;
      return [Math.abs(p), "%", p > 0 ? T("증가", "increase") : p < 0 ? T("감소", "decrease") : T("변화 없음", "no change"), `${T("차이", "Difference")} ${show(b - a)}`];
    },
    discount: (a, b) => [a * (1 - b / 100), "", "", `${T("할인액", "You save")} ${show(a * b / 100)}`],
  };

  document.querySelectorAll(".pc").forEach((box) => {
    const A = box.querySelector("[data-a]"), B = box.querySelector("[data-b]"), out = box.querySelector("output");
    const run = () => {
      const a = N.read(A.value), b = N.read(B.value);
      const r = Number.isFinite(a) && Number.isFinite(b) ? CALC[box.dataset.kind](a, b) : null;
      if (!r) { out.textContent = "-"; out.dataset.copy = ""; return; }
      const [v, unit = "", word = "", sub = ""] = r;
      out.dataset.copy = show(v) + unit;
      out.innerHTML = `${show(v)}${unit}${word ? " " + word : ""}${sub ? `<small>${sub}</small>` : ""}`;
    };
    [A, B].forEach((el) => { N.commaInput(el); el.addEventListener("input", run); });
  });
})();
