(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, QUIET = 4; // 둘레 여백. QR 규격이 요구하는 최소 4칸
  let kind = "text", qr = null;
  window.qrcode.stringToBytes = (s) => [...new TextEncoder().encode(s)]; // 한글이 깨지지 않게 UTF-8 로

  const wifi = (s) => s.replace(/([\\;,:"])/g, "\\$1"), card = (s) => s.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");
  const val = (id) => $(id).value.trim();
  function content() {
    if (kind === "text") return val("text");
    if (kind === "wifi") {
      if (!$("ssid").value || ($("auth").value !== "nopass" && !$("pass").value)) return "";
      return `WIFI:T:${$("auth").value};S:${wifi($("ssid").value)};${$("auth").value === "nopass" ? "" : `P:${wifi($("pass").value)};`};`;
    }
    if (!val("name") || !(val("tel") || val("mail"))) return "";
    return ["BEGIN:VCARD", "VERSION:3.0", `N:${card(val("name"))};;;;`, `FN:${card(val("name"))}`, val("tel") && `TEL;TYPE=CELL:${card(val("tel"))}`, val("mail") && `EMAIL:${card(val("mail"))}`, val("org") && `ORG:${card(val("org"))}`, "END:VCARD"].filter(Boolean).join("\r\n");
  }
  const EMPTY = { text: T("내용을 입력하면 QR코드가 바로 나와요", "Enter something to see the QR code"), wifi: T("와이파이 이름과 비밀번호를 입력하세요", "Enter the network name and password"), card: T("이름과 전화번호 또는 이메일을 입력하세요", "Enter a name and a phone number or email") };
  const light = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };

  function paint(canvas, size) {
    const n = qr.getModuleCount(), all = n + QUIET * 2, px = Math.max(1, Math.round(size / all)), ctx = canvas.getContext("2d");
    canvas.width = canvas.height = px * all; // 칸이 정수 픽셀이어야 경계가 흐려지지 않음
    ctx.fillStyle = $("bg").value; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = $("fg").value;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) ctx.fillRect((x + QUIET) * px, (y + QUIET) * px, px, px);
  }
  function render() {
    const data = content();
    let info = EMPTY[kind], bad = false;
    qr = null;
    if (data) {
      try {
        qr = window.qrcode(0, $("level").value);
        qr.addData(data);
        qr.make();
        const a = light($("fg").value), b = light($("bg").value);
        bad = (b + 0.05) / (a + 0.05) < 3;
        info = bad ? T("QR 색을 더 진하게, 배경을 더 밝게 하세요. 이 색은 안 읽힐 수 있어요", "Use a darker code on a lighter background. These colors may not scan") : T("저장하기 전에 휴대폰으로 읽어 보세요", "Scan it with your phone before you use it");
      } catch (e) { qr = null; bad = true; info = T("내용이 너무 길어요. 줄이거나 오류 복원을 낮춰 주세요", "Too long. Shorten it or lower the error correction"); }
    }
    $("info").textContent = info; $("info").className = "note" + (bad ? " msg-over" : "");
    $("png").disabled = $("svg").disabled = !qr;
    $("qr").hidden = !qr;
    if (qr) paint($("qr"), 600);
    const t = val("text");
    $("hint").textContent = kind === "text" && /^(www\.|[\w-]+(\.[\w-]+)*\.(com|net|org|kr|io|me|shop|dev|app)(\/|$))/i.test(t) && !/\s/.test(t) ? T("주소 앞에 https:// 를 붙여야 모든 휴대폰에서 링크로 열려요", "Add https:// so every phone opens it as a link") : "";
  }
  $("kinds").addEventListener("click", (e) => {
    const b = e.target.closest("[data-kind]");
    if (!b) return;
    kind = b.dataset.kind;
    document.querySelectorAll("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelectorAll("[data-for]").forEach((x) => (x.hidden = x.dataset.for !== kind));
    render();
  });
  document.querySelectorAll(".tool input, .tool textarea, .tool select").forEach((x) => x.addEventListener("input", () => { $("pass").disabled = $("auth").value === "nopass"; render(); }));
  $("png").addEventListener("click", () => { const c = document.createElement("canvas"); paint(c, +$("size").value); c.toBlob((b) => I.download(b, "qrcode.png"), "image/png"); });
  $("svg").addEventListener("click", () => {
    const n = qr.getModuleCount(), all = n + QUIET * 2;
    let d = "";
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) { let w = 1; while (x + w < n && qr.isDark(y, x + w)) w++; d += `M${x + QUIET} ${y + QUIET}h${w}v1h-${w}z`; x += w; }
    I.download(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${all} ${all}" shape-rendering="crispEdges"><path fill="${$("bg").value}" d="M0 0h${all}v${all}H0z"/><path fill="${$("fg").value}" d="${d}"/></svg>`], { type: "image/svg+xml" }), "qrcode.svg");
  });
  render();
})();
