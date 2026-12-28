/* 숫자 입력 공통: 쉼표 붙은 입력 읽기, 보기 좋게 표시 */
(() => {
  "use strict";
  const N = {
    // "1,234.5" → 1234.5 , 비었거나 숫자가 아니면 NaN
    read(v) {
      const s = String(v ?? "").replace(/[,\s원%㎡평]/g, "");
      return s === "" || s === "-" || s === "." ? NaN : Number(s);
    },
    // 소수점 max 자리까지, 끝의 0 제거
    show(n, max = 4) {
      if (!Number.isFinite(n)) return "-";
      return n.toLocaleString("ko-KR", { maximumFractionDigits: max });
    },
    // 원 단위 한글 표시: 123456789 → 1억 2,345만 6,789원
    won(n) {
      if (!Number.isFinite(n)) return "";
      if (document.documentElement.lang === "en") return (n < 0 ? "−" : "") + "₩" + Math.abs(Math.round(n)).toLocaleString("en-US");
      const neg = n < 0;
      n = Math.abs(Math.round(n));
      if (n === 0) return "0원";
      const units = ["", "만", "억", "조"];
      const parts = [];
      for (let i = 0; n > 0 && i < units.length; i++) {
        const chunk = i === units.length - 1 ? n : n % 10000;
        if (chunk) parts.unshift(chunk.toLocaleString("ko-KR") + units[i]);
        n = Math.floor(n / 10000);
      }
      return (neg ? "−" : "") + parts.join(" ") + "원";
    },
    // 입력하는 동안 쉼표 넣기 (커서 위치 유지)
    commaInput(el, decimals = true) {
      el.addEventListener("input", () => {
        const raw = el.value;
        const pos = el.selectionStart;
        const digitsBefore = raw.slice(0, pos).replace(/[^\d.-]/g, "").length;
        let clean = raw.replace(decimals ? /[^\d.-]/g : /[^\d-]/g, "").replace(/(?!^)-/g, "");
        const [int, ...dec] = clean.split(".");
        let out = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        if (decimals && dec.length) out += "." + dec.join("");
        el.value = out;
        let i = 0, seen = 0;
        while (i < out.length && seen < digitsBefore) { if (/[\d.-]/.test(out[i])) seen++; i++; }
        try { el.setSelectionRange(i, i); } catch (e) { /* 일부 입력 형식은 지원 안 함 */ }
      });
    },
  };
  window.MSNum = N;
})();
