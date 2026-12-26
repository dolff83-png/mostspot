(() => {
  "use strict";
  const { $, store } = window.MS;
  const N = window.MSNum;
  // [이름, 기준 단위로 바꾸는 배수]  길이: m, 무게: g, 부피: L, 데이터: 바이트
  const UNITS = {
    length: [["밀리미터 (mm)", 0.001], ["센티미터 (cm)", 0.01], ["미터 (m)", 1], ["킬로미터 (km)", 1000], ["인치 (in)", 0.0254], ["피트 (ft)", 0.3048], ["야드 (yd)", 0.9144], ["마일 (mi)", 1609.344], ["자 (척)", 10 / 33]],
    weight: [["밀리그램 (mg)", 0.001], ["그램 (g)", 1], ["킬로그램 (kg)", 1000], ["톤 (t)", 1e6], ["온스 (oz)", 28.349523125], ["파운드 (lb)", 453.59237], ["돈", 3.75], ["근 (600g)", 600], ["관", 3750]],
    temp: [["섭씨 (°C)"], ["화씨 (°F)"], ["켈빈 (K)"]],
    volume: [["밀리리터 (mL, cc)", 0.001], ["리터 (L)", 1], ["세제곱미터 (㎥)", 1000], ["미국 갤런 (gal)", 3.785411784], ["미국 액량 온스 (fl oz)", 0.0295735295625], ["미국 컵 (cup)", 0.2365882365]],
    data: [["비트 (bit)", 1 / 8], ["바이트 (B)", 1], ["킬로바이트 (KB, 1000)", 1e3], ["메가바이트 (MB, 1000)", 1e6], ["기가바이트 (GB, 1000)", 1e9], ["테라바이트 (TB, 1000)", 1e12], ["KiB (1024)", 1024], ["MiB (1024²)", 1024 ** 2], ["GiB (1024³)", 1024 ** 3], ["TiB (1024⁴)", 1024 ** 4]],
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
