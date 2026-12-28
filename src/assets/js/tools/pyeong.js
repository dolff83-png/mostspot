(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum;
  const PY = 400 / 121; // 1평 = 400/121 ㎡
  const COMMON = [
    [20, "-"], [33, "-"], [39, "-"], [49, "-"], [59, "24~25평형"],
    [74, "29~30평형"], [84, "33~34평형"], [101, "39~40평형"], [114, "43~45평형"], [135, "50평형 안팎"],
  ];
  const typeEn = (s) => s.replace("~", "–").replace("평형 안팎", "-pyeong type (approx.)").replace("평형", "-pyeong type");
  const r = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

  function fromSqm() {
    const v = N.read($("sqm").value);
    $("py").value = Number.isFinite(v) ? N.show(r(v / PY, 2), 2) : "";
  }
  function fromPy() {
    const v = N.read($("py").value);
    $("sqm").value = Number.isFinite(v) ? N.show(r(v * PY, 2), 2) : "";
  }
  N.commaInput($("sqm"));
  N.commaInput($("py"));
  $("sqm").addEventListener("input", fromSqm);
  $("py").addEventListener("input", fromPy);

  $("common").innerHTML = COMMON.map(([m, label]) =>
    `<tr class="copyable" data-sqm="${m}" tabindex="0"><td>${m}㎡</td><td class="num">${N.show(r(m / PY, 2), 2)}${T("평", " pyeong")}</td><td>${T(label, typeEn(label))}</td></tr>`).join("");
  const pick = (tr) => { $("sqm").value = tr.dataset.sqm; fromSqm(); $("sqm").focus(); window.scrollTo({ top: $("sqm").getBoundingClientRect().top + scrollY - 120, behavior: "smooth" }); };
  $("common").addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) pick(tr); });
  $("common").addEventListener("keydown", (e) => { if (e.key === "Enter") { const tr = e.target.closest("tr"); if (tr) pick(tr); } });
})();
