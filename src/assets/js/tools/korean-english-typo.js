/* 한영 오타 변환 (두벌식 표준 자판) */
(() => {
  "use strict";
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const JUNG = "ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ";
  const JONG = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"];
  const KEY = {
    q: "ㅂ", w: "ㅈ", e: "ㄷ", r: "ㄱ", t: "ㅅ", y: "ㅛ", u: "ㅕ", i: "ㅑ", o: "ㅐ", p: "ㅔ",
    a: "ㅁ", s: "ㄴ", d: "ㅇ", f: "ㄹ", g: "ㅎ", h: "ㅗ", j: "ㅓ", k: "ㅏ", l: "ㅣ",
    z: "ㅋ", x: "ㅌ", c: "ㅊ", v: "ㅍ", b: "ㅠ", n: "ㅜ", m: "ㅡ",
    Q: "ㅃ", W: "ㅉ", E: "ㄸ", R: "ㄲ", T: "ㅆ", O: "ㅒ", P: "ㅖ",
  };
  const REV = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [v, k]));
  const VOWEL_PAIR = { "ㅗㅏ": "ㅘ", "ㅗㅐ": "ㅙ", "ㅗㅣ": "ㅚ", "ㅜㅓ": "ㅝ", "ㅜㅔ": "ㅞ", "ㅜㅣ": "ㅟ", "ㅡㅣ": "ㅢ" };
  const JONG_PAIR = { "ㄱㅅ": "ㄳ", "ㄴㅈ": "ㄵ", "ㄴㅎ": "ㄶ", "ㄹㄱ": "ㄺ", "ㄹㅁ": "ㄻ", "ㄹㅂ": "ㄼ", "ㄹㅅ": "ㄽ", "ㄹㅌ": "ㄾ", "ㄹㅍ": "ㄿ", "ㄹㅎ": "ㅀ", "ㅂㅅ": "ㅄ" };
  const SPLIT = Object.fromEntries([...Object.entries(VOWEL_PAIR), ...Object.entries(JONG_PAIR)].map(([k, v]) => [v, k]));
  const isVowel = (j) => JUNG.includes(j);

  /* 영문 → 한글: 자판 위치대로 자모로 바꾸고 한글 입력기처럼 조합 */
  function toKorean(text) {
    let out = "";
    let cho = "", jung = "", jong = "";
    const flush = () => {
      if (cho && jung) out += String.fromCharCode(0xac00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong));
      else out += cho + jung;
      cho = jung = jong = "";
    };
    for (const ch of text) {
      const j = KEY[ch] || KEY[ch.toLowerCase()];
      if (!j || !/[A-Za-z]/.test(ch)) { flush(); out += ch; continue; }
      if (!isVowel(j)) {
        if (cho && jung && !jong && JONG.includes(j)) jong = j; // ㄸㅃㅉ 는 받침이 될 수 없음
        else if (cho && jung && jong && JONG_PAIR[jong + j]) jong = JONG_PAIR[jong + j];
        else { flush(); cho = j; }
      } else {
        if (jong) {
          // 받침의 마지막 자음을 다음 글자의 초성으로 옮김 (예: 갑 + ㅏ → 가바)
          const pair = SPLIT[jong];
          const next = pair ? pair[1] : jong;
          jong = pair ? pair[0] : "";
          flush();
          cho = next; jung = j;
        } else if (jung && VOWEL_PAIR[jung + j]) jung = VOWEL_PAIR[jung + j];
        else if (cho && !jung) jung = j;
        else { flush(); jung = j; }
      }
    }
    flush();
    return out;
  }

  /* 한글 → 영문: 글자를 자모로 나눠 각 자모가 놓인 키로 바꿈 */
  function toEnglish(text) {
    const jamoKeys = (j) => (SPLIT[j] ? [...SPLIT[j]] : [j]).map((x) => REV[x] || x).join("");
    let out = "";
    for (const ch of text) {
      const code = ch.charCodeAt(0) - 0xac00;
      if (code >= 0 && code < 11172) {
        out += jamoKeys(CHO[Math.floor(code / 588)]) + jamoKeys(JUNG[Math.floor((code % 588) / 28)]) + (code % 28 ? jamoKeys(JONG[code % 28]) : "");
      } else if (/[ㄱ-ㅣ]/.test(ch)) out += jamoKeys(ch);
      else out += ch;
    }
    return out;
  }

  if (typeof module !== "undefined") { module.exports = { toKorean, toEnglish }; return; }

  const { $, T, copy } = window.MS;
  let dir = "auto";
  function render() {
    const src = $("in").value;
    const d = dir === "auto" ? (/[ㄱ-ㅣ가-힣]/.test(src) ? "toEn" : "toKo") : dir;
    $("out").value = src ? (d === "toKo" ? toKorean(src) : toEnglish(src)) : "";
    $("detected").textContent = src && dir === "auto" ? (d === "toKo" ? T("한글이 없어 영문 → 한글로 바꿨어요.", "No Korean found, so it was converted English → Korean.") : T("한글이 있어 한글 → 영문으로 바꿨어요.", "Korean found, so it was converted Korean → English.")) : "";
    document.querySelectorAll("[data-dir]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dir === dir)));
  }
  $("dir").addEventListener("click", (e) => {
    const b = e.target.closest("[data-dir]");
    if (b) { dir = b.dataset.dir; render(); }
  });
  $("in").addEventListener("input", render);
  $("copy").addEventListener("click", () => copy($("out").value));
  render();
})();
