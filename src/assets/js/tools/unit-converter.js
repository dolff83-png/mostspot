(() => {
  "use strict";
  const { $, T, store } = window.MS;
  const N = window.MSNum;
  // [이름, 기준 단위로 바꾸는 배수]  길이: m, 무게: g, 부피: L, 데이터: 바이트
  const UNITS = {
    length: [[T("밀리미터 (mm)", "Millimeter (mm)"), 0.001], [T("센티미터 (cm)", "Centimeter (cm)"), 0.01], [T("미터 (m)", "Meter (m)"), 1], [T("킬로미터 (km)", "Kilometer (km)"), 1000], [T("인치 (in)", "Inch (in)"), 0.0254], [T("피트 (ft)", "Foot (ft)"), 0.3048], [T("야드 (yd)", "Yard (yd)"), 0.9144], [T("마일 (mi)", "Mile (mi)"), 1609.344], [T("자 (척)", "Ja (Korean foot)"), 10 / 33]],
    weight: [[T("밀리그램 (mg)", "Milligram (mg)"), 0.001], [T("그램 (g)", "Gram (g)"), 1], [T("킬로그램 (kg)", "Kilogram (kg)"), 1000], [T("톤 (t)", "Metric ton (t)"), 1e6], [T("온스 (oz)", "Ounce (oz)"), 28.349523125], [T("파운드 (lb)", "Pound (lb)"), 453.59237], [T("돈", "Don (Korean, 3.75 g)"), 3.75], [T("근 (600g)", "Geun (Korean, 600 g)"), 600], [T("관", "Gwan (Korean, 3.75 kg)"), 3750]],
    temp: [[T("섭씨 (°C)", "Celsius (°C)")], [T("화씨 (°F)", "Fahrenheit (°F)")], [T("켈빈 (K)", "Kelvin (K)")]],
    volume: [[T("밀리리터 (mL, cc)", "Milliliter (mL, cc)"), 0.001], [T("리터 (L)", "Liter (L)"), 1], [T("세제곱미터 (㎥)", "Cubic meter (㎥)"), 1000], [T("미국 갤런 (gal)", "US gallon (gal)"), 3.785411784], [T("미국 액량 온스 (fl oz)", "US fluid ounce (fl oz)"), 0.0295735295625], [T("미국 컵 (cup)", "US cup"), 0.2365882365]],
    data: [[T("비트 (bit)", "Bit"), 1 / 8], [T("바이트 (B)", "Byte (B)"), 1], [T("킬로바이트 (KB, 1000)", "Kilobyte (KB, 1000)"), 1e3], [T("메가바이트 (MB, 1000)", "Megabyte (MB, 1000)"), 1e6], [T("기가바이트 (GB, 1000)", "Gigabyte (GB, 1000)"), 1e9], [T("테라바이트 (TB, 1000)", "Terabyte (TB, 1000)"), 1e12], ["KiB (1024)", 1024], ["MiB (1024²)", 1024 ** 2], ["GiB (1024³)", 1024 ** 3], ["TiB (1024⁴)", 1024 ** 4]],
  };
  const DEFAULT = { length: 1, weight: 2, temp: 0, volume: 1, data: 4 };
  const s = Object.assign({ kind: "length", unit: 1 }, store.get("unit-converter", {}));

  // 온도: 섭씨로 바꾼 뒤 다시 변환
  const toC = [(v) => v, (v) => (v - 32) * 5 / 9, (v) => v - 273.15];
  const fromC = [(c) => c, (c) => c * 9 / 5 + 32, (c) => c + 273.15];

  const show = (v) => {
    if (!Number.isFinite(v)) return "-";
    if (v !== 0 && (Math.abs(v) >= 1e15 || Math.abs(v) < 1e-6)) return v.toExponential(4).replace("e", " × 10^");
    return N.show(Number(v.toPrecision(10)), 6);
  };

  function fillUnits() {
    $("unit").innerHTML = UNITS[s.kind].map((u, i) => `<option value="${i}">${u[0]}</option>`).join("");
    if (!(s.unit in UNITS[s.kind])) s.unit = DEFAULT[s.kind];
    $("unit").value = s.unit;
    document.querySelectorAll("[data-kind]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.kind === s.kind)));
  }

  function render() {
    const v = N.read($("val").value);
    const list = UNITS[s.kind];
    const vals = list.map((u, i) => {
      if (!Number.isFinite(v)) return NaN;
      if (s.kind === "temp") return fromC[i](toC[s.unit](v));
      return (v * list[s.unit][1]) / u[1];
    });
    $("out").innerHTML = list
      .map((u, i) => `<tr${i === +s.unit ? ' style="background:var(--primary-soft)"' : ""}><td>${u[0]}</td><td class="num"><span class="copyable" data-copy="${Number.isFinite(vals[i]) ? Number(vals[i].toPrecision(12)) : ""}">${show(vals[i])}</span></td></tr>`)
      .join("");
    store.set("unit-converter", { kind: s.kind, unit: +s.unit });
  }

  $("tabs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]");
    if (!b) return;
    s.kind = b.dataset.kind;
    s.unit = DEFAULT[s.kind];
    fillUnits(); render();
  });
  $("unit").addEventListener("change", () => { s.unit = +$("unit").value; render(); });
  $("val").addEventListener("input", render);
  fillUnits(); render();
})();
