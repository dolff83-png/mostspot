(() => {
  "use strict";
  const { $, copy } = window.MS;
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const boxes = [...document.querySelectorAll("#opts input")];

  function extract(line, o) {
    let out = "";
    for (const ch of line) {
      const code = ch.charCodeAt(0) - 0xac00;
      if (code >= 0 && code < 11172) out += CHO[Math.floor(code / 588)];
      else if (/[ㄱ-ㅎ]/.test(ch)) out += ch;
      else if (/[ㅏ-ㅣ]/.test(ch)) continue;
      else if (/\s/.test(ch)) { if (o.space) out += " "; }
      else if (o.other) out += ch;
    }
    return out.replace(/ {2,}/g, " ").trim();
  }

  function render() {
    const o = Object.fromEntries(boxes.map((b) => [b.value, b.checked]));
    let n = 0;
    $("out").value = $("in").value
      .split(/\r?\n/)
      .map((l) => {
        const r = extract(l, o);
        return r && o.number ? `${++n}. ${r}` : r;
      })
      .join("\n")
      .trim();
  }
  boxes.forEach((b) => b.addEventListener("change", render));
  $("in").addEventListener("input", render);
  $("copy").addEventListener("click", () => copy($("out").value));
  render();
})();
