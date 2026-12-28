(() => {
  "use strict";
  const { $, T, copy, store } = window.MS;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const CH = ["r", "g", "b"];
  // h: 0~359, s·v: 0~1. 무채색이 되어도 고르던 색조를 잃지 않도록 rgb 와 따로 보관
  const c = { r: 0, g: 0, b: 0, h: 0, s: 0, v: 0 };
  let fmt = store.get("rgb-color-fmt", "rgb") === "hex" ? "hex" : "rgb";

  function hsvToRgb(h, s, v) {
    const f = (n) => {
      const k = (n + h / 60) % 6;
      return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))));
    };
    return [f(5), f(3), f(1)];
  }
  function hueOf(r, g, b) {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (!d) return null;
    const h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return (h * 60 + 360) % 360;
  }
  function hslText({ r, g, b }) {
    const max = Math.max(r, g, b) / 255, min = Math.min(r, g, b) / 255, l = (max + min) / 2, d = max - min;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    return `hsl(${Math.round(hueOf(r, g, b) || 0) % 360}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  }
  const rgbText = ({ r, g, b }) => `rgb(${r}, ${g}, ${b})`;
  const hexText = ({ r, g, b }) => "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();

  // "#f00", "FF0000", "rgb(255, 0, 0)", "255, 0, 0" → [r, g, b], 아니면 null
  function parse(text) {
    const t = text.trim();
    let m = t.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) {
      const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
      return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
    }
    m = t.match(/^(?:rgb\s*\(\s*)?(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)?$/i);
    const v = m && m.slice(1).map(Number);
    return v && v.every((n) => n <= 255) ? v : null;
  }

  function setRgb(r, g, b) {
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b), h = hueOf(r, g, b);
    Object.assign(c, { r, g, b, v: max / 255 });
    if (h !== null) c.h = h;
    if (max) c.s = d / max;
    render();
  }
  function setHsv(next) {
    Object.assign(c, next);
    [c.r, c.g, c.b] = hsvToRgb(c.h, c.s, c.v);
    render();
  }

  function render() {
    const hex = hexText(c), active = document.activeElement;
    $("sv").style.backgroundColor = `hsl(${c.h}, 100%, 50%)`;
    $("thumb").style.left = c.s * 100 + "%";
    $("thumb").style.top = (1 - c.v) * 100 + "%";
    $("thumb").style.background = hex;
    $("thumb").setAttribute("aria-valuenow", Math.round(c.s * 100));
    $("thumb").setAttribute("aria-valuetext", `${T("채도", "Saturation")} ${Math.round(c.s * 100)}%, ${T("밝기", "brightness")} ${Math.round(c.v * 100)}%`);
    $("hue").value = Math.round(c.h) % 360;
    $("preview").style.background = hex;
    // 입력 중인 칸은 덮어쓰지 않음
    if (active !== $("hex")) { $("hex").value = hex; $("hex").removeAttribute("aria-invalid"); }
    CH.forEach((k) => {
      $(k).value = c[k];
      $(k).style.background = `linear-gradient(to right, ${rgbText({ ...c, [k]: 0 })}, ${rgbText({ ...c, [k]: 255 })})`;
      if (active !== $(k + "n")) $(k + "n").value = c[k];
    });
    $("o-rgb").textContent = rgbText(c);
    $("o-hex").textContent = hex;
    $("o-hsl").textContent = hslText(c);
  }
  const save = () => store.set("rgb-color", [c.r, c.g, c.b]);

  // 채도·밝기 판
  const sv = $("sv");
  function pick(e) {
    const box = sv.getBoundingClientRect();
    setHsv({ s: clamp((e.clientX - box.left) / box.width, 0, 1), v: 1 - clamp((e.clientY - box.top) / box.height, 0, 1) });
  }
  sv.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    e.preventDefault();
    sv.setPointerCapture(e.pointerId);
    $("thumb").focus({ preventScroll: true });
    pick(e);
  });
  sv.addEventListener("pointermove", (e) => { if (sv.hasPointerCapture(e.pointerId)) pick(e); });
  sv.addEventListener("lostpointercapture", save);
  $("thumb").addEventListener("keydown", (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? 0.1 : 0.01;
    setHsv({ s: clamp(c.s + d[0] * step, 0, 1), v: clamp(c.v + d[1] * step, 0, 1) });
    save();
  });

  $("hue").addEventListener("input", () => setHsv({ h: +$("hue").value }));
  $("hue").addEventListener("change", save);
  CH.forEach((k) => {
    const apply = (el) => {
      const next = { r: c.r, g: c.g, b: c.b, [k]: clamp(Math.round(+el.value || 0), 0, 255) };
      setRgb(next.r, next.g, next.b);
    };
    const num = $(k + "n");
    $(k).addEventListener("input", () => apply($(k)));
    num.addEventListener("input", () => { if (num.value !== "") apply(num); });
    num.addEventListener("blur", render);
    [$(k), num].forEach((el) => el.addEventListener("change", save));
  });

  $("hex").addEventListener("input", () => {
    const v = parse($("hex").value);
    $("hex").setAttribute("aria-invalid", String(!v));
    if (v) { setRgb(...v); save(); }
  });
  $("hex").addEventListener("blur", render);

  // 스포이트: 지원하는 브라우저(PC 크롬·엣지 등)에서만 버튼을 보여 줌
  if ("EyeDropper" in window) {
    $("dropper").hidden = false;
    $("dropper").addEventListener("click", async () => {
      try {
        const v = parse((await new window.EyeDropper().open()).sRGBHex);
        if (v) { setRgb(...v); save(); }
      } catch (e) { /* 사용자가 취소함 */ }
    });
  }

  document.addEventListener("click", (e) => {
    const out = e.target.closest("[data-out]");
    if (out) return copy($(out.dataset.out).textContent);
    const sw = e.target.closest(".sw");
    if (!sw) return;
    setRgb(...parse(sw.dataset.hex));
    save();
    const text = fmt === "hex" ? hexText(c) : rgbText(c);
    copy(text, T(`${text} 복사했어요`, `Copied ${text}`));
  });

  const paintFmt = () => document.querySelectorAll("[data-fmt]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.fmt === fmt)));
  $("fmt").addEventListener("click", (e) => {
    const b = e.target.closest("[data-fmt]");
    if (!b) return;
    fmt = b.dataset.fmt;
    store.set("rgb-color-fmt", fmt);
    paintFmt();
  });

  paintFmt();
  const saved = store.get("rgb-color");
  setRgb(...(Array.isArray(saved) && saved.length === 3 && saved.every((n) => Number.isInteger(n) && n >= 0 && n <= 255) ? saved : [36, 87, 245]));
})();
