(() => {
  "use strict";
  const { $, T } = window.MS;
  const N = window.MSNum;
  const KO = { d: ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"], s: ["", "십", "백", "천"], u: ["", "만", "억", "조", "경"] };
  const HJ = { d: ["", "壹", "貳", "參", "四", "五", "六", "七", "八", "九"], s: ["", "拾", "百", "千"], u: ["", "萬", "億", "兆", "京"] };

  // 네 자리씩 끊기: 12345678 → [[1234, 만], [5678, ""]] (큰 단위부터, 0인 묶음은 뺌)
  function chunks(n) {
    const out = [];
    for (let i = 0; n > 0n; i++, n /= 10000n) { const c = Number(n % 10000n); if (c) out.unshift([c, i]); }
    return out;
  }
  const four = (c, S) => String(c).padStart(4, "0").split("").map((d, i) => (d === "0" ? "" : S.d[d] + S.s[3 - i])).join("");
  const read = (n, S, gap = "") => chunks(n).map(([c, i]) => four(c, S) + S.u[i]).join(gap);

  const ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const TENS = "0 0 twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  const BIG = ["", " thousand", " million", " billion", " trillion", " quadrillion", " quintillion"];
  function english(n) {
    const two = (x) => (x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? "-" + ONES[x % 10] : ""));
    const three = (x) => [x >= 100 ? ONES[Math.floor(x / 100)] + " hundred" : "", x % 100 ? two(x % 100) : ""].filter(Boolean).join(" ");
    const out = [];
    for (let i = 0; n > 0n; i++, n /= 1000n) { const c = Number(n % 1000n); if (c) out.unshift(three(c) + BIG[i]); }
    const s = out.join(" ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  const value = () => { const d = $("num").value.replace(/\D/g, ""); return d ? BigInt(d) : 0n; };
  const comma = (n) => n.toLocaleString("ko-KR");

  function render() {
    const n = value();
    const long = n >= 10n ** 20n;
    const ok = n > 0n && !long;
    const gap = $("space").checked ? " " : "";
    const ko = ok ? read(n, KO, gap) : "";
    const set = (id, v) => { $("v-" + id).textContent = ok ? v : "-"; $("v-" + id).dataset.copy = ok ? v : ""; };
    set("doc", `일금 ${ko}원정`);
    set("both", `일금 ${ko}원정 (₩${comma(n)})`);
    set("ko", `${ko}원`);
    set("hanja", ok ? `金 ${read(n, HJ, gap)}원整` : "");
    set("mix", ok ? chunks(n).map(([c, i]) => c.toLocaleString("ko-KR") + KO.u[i]).join(" ") + "원" : "");
    set("en", ok ? english(n) + " won" : "");
    $("msg").className = long ? "note msg-over" : "note";
    $("msg").textContent = long ? T("9,999경까지 바꿀 수 있어요.", "Amounts up to 20 digits are supported.") : ok ? "" : T("금액을 입력하세요.", "Enter an amount.");
  }

  N.commaInput($("num"), false);
  $("num").addEventListener("input", () => { $("num").value = $("num").value.replace(/-/g, ""); render(); });
  $("space").addEventListener("change", render);
  $("quick").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (!b) return;
    $("num").value = b.dataset.add === "0" ? "" : comma(value() + BigInt(b.dataset.add));
    render();
  });
  render();
})();
