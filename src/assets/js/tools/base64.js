(() => {
  "use strict";
  const { $, T, copy, toast } = window.MS;
  const I = window.MSImg;
  const MAX_FILE = 10 * 1024 * 1024;
  const MAX_SHOW = 200000; // 이보다 긴 결과는 화면이 느려지지 않게 앞부분만 보여 줌
  let mode = "enc";

  /* ── 변환 ── */
  function toBase64(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }
  // 줄바꿈·공백, URL용 문자(- _), 빠진 = 를 모두 받아 줌. 올바르지 않으면 null
  function toBytes(text) {
    const t = text.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/").replace(/={1,2}$/, "");
    if (!/^[A-Za-z0-9+/]*$/.test(t) || t.length % 4 === 1) return null;
    const bin = atob(t);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function status(id, text, bad) {
    $(id).textContent = text;
    $(id).classList.toggle("msg-over", !!bad);
  }

  /* ── 텍스트 ── */
  function renderText() {
    const v = $("in").value;
    $("out").value = "";
    status("status", "");
    if (!v) return;
    if (mode === "enc") {
      const bytes = new TextEncoder().encode(v);
      let r = toBase64(bytes);
      if ($("safe").checked) r = r.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      $("out").value = r;
      status("status", `${I.size(bytes.length)} → ${I.size(r.length)}`);
      return;
    }
    const bytes = toBytes(v.trim().replace(/^data:[^,]*;base64,/i, ""));
    if (!bytes) return status("status", T("올바른 Base64가 아니에요. 빠지거나 잘못 들어간 글자가 있는지 확인해 주세요", "This is not valid Base64. Check for missing or extra characters"), true);
    try {
      $("out").value = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
      status("status", `${I.size(bytes.length)}`);
    } catch (e) {
      status("status", sniff(bytes)
        ? T("이미지 데이터예요. 'Base64 → 이미지'에서 변환해 주세요", "This is image data. Use 'Base64 → Image' instead")
        : T("UTF-8 텍스트가 아니에요. 다른 인코딩의 글이거나 파일 데이터일 수 있어요", "This is not UTF-8 text. It may use another encoding or be file data"), true);
    }
  }

  /* ── 이미지 → Base64 ── */
  const EXT = { "image/png": "png", "image/jpeg": "jpg", "image/gif": "gif", "image/webp": "webp", "image/bmp": "bmp", "image/x-icon": "ico", "image/avif": "avif", "image/svg+xml": "svg", "image/heic": "heic" };
  let enc = null, encUrl = null, encResult = "", job = 0;

  function renderEnc() {
    if (!enc) return;
    const uri = `data:${enc.type};base64,${enc.b64}`;
    encResult = {
      uri,
      raw: enc.b64,
      html: `<img src="${uri}" alt="">`,
      css: `background-image: url("${uri}");`,
    }[$("wrap").value];
    const long = encResult.length > MAX_SHOW;
    $("enc-out").value = long ? encResult.slice(0, MAX_SHOW) + "…" : encResult;
    status("enc-status", encResult.length.toLocaleString("ko-KR") + T("자", " characters") + (long ? T(" · 길어서 앞부분만 보여요. 복사하면 전체가 복사돼요", " · Only the beginning is shown. Copying copies all of it") : ""));
  }

  async function addFile([file]) {
    if (mode !== "img-enc") return; // 다른 탭에서 붙여넣은 파일은 무시
    if (file.size > MAX_FILE) return toast(T("10MB 이하 이미지만 변환할 수 있어요", "Images can be up to 10 MB"));
    const my = ++job;
    let bytes;
    try {
      bytes = new Uint8Array(await file.arrayBuffer());
    } catch (e) {
      return toast(T("파일을 읽지 못했어요", "Could not read the file"));
    }
    if (my !== job) return; // 그 사이 다른 파일을 골랐음
    const type = file.type || sniff(bytes) || "image/heic"; // 형식을 못 알아내는 건 확장자로만 통과한 HEIC
    enc = { type, b64: toBase64(bytes) };
    if (encUrl) URL.revokeObjectURL(encUrl);
    encUrl = URL.createObjectURL(file);
    const info = `${type} · ${I.size(file.size)} → ${I.size(enc.b64.length)}`;
    const img = $("enc-img");
    img.onload = () => { $("enc-info").textContent = info + (img.naturalWidth ? ` · ${img.naturalWidth}×${img.naturalHeight}` : ""); };
    img.onerror = () => { $("enc-info").textContent = info + T(" · 이 브라우저에서는 표시할 수 없는 형식이에요", " · This browser cannot display this format"); };
    $("enc-name").textContent = file.name;
    $("enc-info").textContent = info;
    img.src = encUrl;
    $("enc-result").hidden = false;
    renderEnc();
  }

  /* ── Base64 → 이미지 ── */
  // 파일 앞부분으로 실제 형식을 알아냄 (data: 에 적힌 형식이 틀린 경우가 있음)
  function sniff(b) {
    const s = String.fromCharCode.apply(null, b.subarray(0, 1024));
    if (s.startsWith("\x89PNG")) return "image/png";
    if (s.startsWith("\xFF\xD8\xFF")) return "image/jpeg";
    if (/^GIF8[79]a/.test(s)) return "image/gif";
    if (s.startsWith("RIFF") && s.slice(8, 12) === "WEBP") return "image/webp";
    if (s.startsWith("\0\0\x01\0")) return "image/x-icon";
    if (/^ftypavi[fs]/.test(s.slice(4))) return "image/avif";
    if (/^ftyp(heic|heix|mif1)/.test(s.slice(4))) return "image/heic";
    if (/^(\xEF\xBB\xBF)?\s*</.test(s) && /<svg[\s>]/i.test(s)) return "image/svg+xml";
    if (s.startsWith("BM")) return "image/bmp";
    return null;
  }
  let dec = null, decUrl = null;

  function renderDec() {
    const v = $("dec-in").value.trim();
    dec = null;
    $("dec-result").hidden = true;
    if (decUrl) { URL.revokeObjectURL(decUrl); decUrl = null; }
    status("dec-status", "");
    if (!v) return;
    // <img> 태그나 CSS 코드를 통째로 붙여넣어도 data: 부분만 골라냄
    const m = v.match(/data:([\w.+-]+\/[\w.+-]+)?[^,"')]*;base64,([A-Za-z0-9+/=_\s-]+)/i);
    const bytes = toBytes(m ? m[2] : v);
    if (!bytes || !bytes.length) return status("dec-status", T("올바른 Base64가 아니에요. 문자열이 중간에 잘리지 않았는지 확인해 주세요", "This is not valid Base64. Check that the string is not cut off"), true);
    const type = sniff(bytes) || (m && /^image\//i.test(m[1] || "") ? m[1].toLowerCase() : null);
    if (!type) return status("dec-status", T("이미지 데이터가 아니에요. 글이라면 'Base64 → 텍스트'에서 변환해 주세요", "This is not image data. If it is text, use 'Base64 → Text'"), true);
    const blob = new Blob([bytes], { type });
    const url = (decUrl = URL.createObjectURL(blob));
    const img = $("dec-img");
    img.onload = () => {
      if (url !== decUrl) return;
      dec = { blob, name: "image." + (EXT[type] || "img") };
      $("dec-result").hidden = false;
      status("dec-status", `${type} · ${I.size(blob.size)}${img.naturalWidth ? ` · ${img.naturalWidth}×${img.naturalHeight}` : ""}`);
    };
    img.onerror = () => {
      if (url === decUrl) status("dec-status", T("이미지를 열 수 없어요. 데이터가 손상됐거나 이 브라우저가 지원하지 않는 형식이에요", "Could not open the image. The data may be damaged or in a format this browser does not support"), true);
    };
    img.src = url;
  }

  /* ── 화면 ── */
  function setMode(next) {
    mode = next;
    const text = mode === "enc" || mode === "dec";
    document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
    $("pane-text").hidden = !text;
    $("pane-img-enc").hidden = mode !== "img-enc";
    $("pane-img-dec").hidden = mode !== "img-dec";
    if (!text) return;
    $("safe-wrap").hidden = mode !== "enc";
    $("in").placeholder = mode === "enc"
      ? T("Base64로 바꿀 글을 입력하세요. 예: 안녕하세요", "Enter text to convert to Base64, e.g. Hello")
      : T("텍스트로 되돌릴 Base64를 붙여넣으세요. 예: 7JWI64WV7ZWY7IS47JqU", "Paste Base64 to turn back into text, e.g. SGVsbG8=");
    renderText();
  }
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-mode]");
    if (b) setMode(b.dataset.mode);
  });
  $("in").addEventListener("input", renderText);
  $("safe").addEventListener("change", renderText);
  $("copy").addEventListener("click", () => copy($("out").value));
  $("swap").addEventListener("click", () => {
    if (!$("out").value) return toast(T("변환된 결과가 없어요", "There is no result yet"));
    $("in").value = $("out").value;
    setMode(mode === "enc" ? "dec" : "enc");
  });
  $("clear").addEventListener("click", () => { $("in").value = ""; renderText(); $("in").focus(); });
  $("wrap").addEventListener("change", renderEnc);
  $("enc-copy").addEventListener("click", () => copy(encResult));
  $("dec-in").addEventListener("input", renderDec);
  $("dec-save").addEventListener("click", () => { if (dec) I.download(dec.blob, dec.name); });
  I.dropzone($("zone"), $("file"), addFile);
  setMode("enc");
})();
