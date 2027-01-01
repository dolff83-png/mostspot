(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  let mode = "enc";

  // 짝이 맞지 않는 이모지 조각은 인코딩할 수 없어 � 로 바꿈
  const whole = (s) => s.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, (m, p) => (p || "") + "\uFFFD");
  function encode(s) {
    return ($("full").checked ? encodeURI : encodeURIComponent)(whole(s));
  }
  // %XX 묶음을 UTF-8 로 읽고, 안 되면 옛 한국어 사이트가 쓰던 EUC-KR 로 읽음. 둘 다 안 되는 묶음은 그대로 둠
  function decode(s) {
    if ($("plus").checked) s = s.replace(/\+/g, " ");
    const run = (charset) => {
      const dec = new TextDecoder(charset, { fatal: true, ignoreBOM: true });
      let bad = 0;
      const text = s.replace(/(?:%[0-9a-f]{2})+/gi, (m) => {
        try { return dec.decode(Uint8Array.from(m.slice(1).split("%"), (h) => parseInt(h, 16))); } catch (e) { bad++; return m; }
      });
      return { text, bad };
    };
    const u = run("utf-8");
    if (!u.bad) return { text: u.text, note: "" };
    const k = run("euc-kr");
    if (!k.bad) return { text: k.text, note: T("EUC-KR로 인코딩된 글이에요", "This text was encoded as EUC-KR") };
    return { text: u.text, note: T("읽을 수 없는 부분은 그대로 두었어요", "Parts that could not be read were left as they are") };
  }
  function update() {
    const s = $("in").value, r = mode === "enc" ? { text: encode(s), note: "" } : decode(s);
    $("out").value = r.text;
    $("status").textContent = r.note || (mode === "enc" && $("full").checked && /%[0-9a-f]{2}/i.test(s) ? T("이미 인코딩된 부분이 있어 %가 %25로 바뀌었어요", "Some parts were already encoded, so % became %25") : "");
  }
  function setMode(m) {
    mode = m;
    $("modes").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("full-wrap").hidden = m !== "enc";
    $("plus-wrap").hidden = m === "enc";
    $("in").placeholder = m === "enc" ? T("예: 서울 날씨 & 미세먼지", "e.g. coffee & cake") : T("예: %EC%84%9C%EC%9A%B8%20%EB%82%A0%EC%94%A8", "e.g. coffee%20%26%20cake");
    update();
  }
  $("modes").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  ["in", "full", "plus"].forEach((id) => $(id).addEventListener("input", update));
  $("copy").addEventListener("click", () => copy($("out").value));
  $("swap").addEventListener("click", () => { $("in").value = $("out").value; setMode(mode === "enc" ? "dec" : "enc"); });
  $("clear").addEventListener("click", () => { $("in").value = ""; update(); $("in").focus(); });
  setMode("enc");
})();
