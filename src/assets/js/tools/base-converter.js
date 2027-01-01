(() => {
  "use strict";
  const { $, T, fmt, copy } = window.MS;
  const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz", MAX = 3000;
  const HINT = $("msg").textContent;
  const inputs = [...document.querySelectorAll(".bc-row input")];
  const base = (el) => +(el.dataset.base || $("base").value);
  $("base").innerHTML = Array.from({ length: 35 }, (_, i) => i + 2).filter((b) => ![2, 8, 10, 16].includes(b)).map((b) => `<option value="${b}"${b === 36 ? " selected" : ""}>${T(b + "진수", "Base " + b)}</option>`).join("");

  // 글 → BigInt. 0x·0b·0o 머리말과 띄어쓰기·밑줄·쉼표는 무시. 틀리면 글을 던짐
  function parse(text, b) {
    let s = text.replace(/[\s_,]/g, "").toLowerCase();
    const neg = /^[-−]/.test(s);
    s = s.replace(/^[-−+]/, "");
    const pre = { 16: /^(0x|#)/, 2: /^0b/, 8: /^0o/ }[b];
    if (pre) s = s.replace(pre, "");
    if (!s) return null;
    if (s.includes(".")) throw T("소수는 바꿀 수 없어요. 정수만 넣어 주세요", "Fractions are not supported. Enter a whole number");
    if (s.length > MAX) throw T(`${fmt(MAX)}자리까지 바꿀 수 있어요`, `Up to ${fmt(MAX)} digits are supported`);
    let n = 0n;
    for (const c of s) {
      const d = DIGITS.indexOf(c);
      if (d < 0 || d >= b) throw T(`${b}진수에는 ${b <= 10 ? `0~${b - 1}` : `0~9와 A~${DIGITS[b - 1].toUpperCase()}`}만 쓸 수 있어요 ("${c}")`, `Base ${b} uses only ${b <= 10 ? `0–${b - 1}` : `0–9 and A–${DIGITS[b - 1].toUpperCase()}`} ("${c}")`);
      n = n * BigInt(b) + BigInt(d);
    }
    return neg ? -n : n;
  }
  let value = null;
  function update(src) {
    const msg = $("msg");
    msg.className = "note";
    inputs.forEach((x) => x.removeAttribute("aria-invalid"));
    try {
      value = parse(src.value, base(src));
      for (const x of inputs) if (x !== src) x.value = value === null ? "" : value.toString(base(x)).toUpperCase();
      msg.textContent = value === null ? HINT : T(`2진수로 ${fmt((value < 0n ? -value : value).toString(2).length)}자리(비트)예요`, `${fmt((value < 0n ? -value : value).toString(2).length)} bits long`);
    } catch (e) {
      if (typeof e !== "string") throw e;
      value = null;
      for (const x of inputs) if (x !== src) x.value = "";
      src.setAttribute("aria-invalid", "true");
      msg.classList.add("msg-over");
      msg.textContent = e;
    }
  }
  inputs.forEach((x) => x.addEventListener("input", () => update(x)));
  const showBase = () => { $("bx").value = value === null ? "" : value.toString(+$("base").value).toUpperCase(); $("bx").placeholder = (255).toString(+$("base").value).toUpperCase(); };
  $("base").addEventListener("input", () => { const bad = $("bx").getAttribute("aria-invalid"); showBase(); if (bad) update($("bx")); });
  document.querySelectorAll("[data-from]").forEach((b) => b.addEventListener("click", () => copy($(b.dataset.from).value)));
  $("clear").addEventListener("click", () => { $("b10").value = ""; update($("b10")); $("b10").focus(); });
  showBase();
})();
