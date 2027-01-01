(() => {
  "use strict";
  const { $, T, fmt, toast, copy } = window.MS;
  const { format, where } = window.MSJson;
  let fileName = "", indent = "  ", errPos = -1, timer = 0, cost = 0;
  const SAMPLE = T(
    '{"주문번호":1024,"고객":{"이름":"김하늘","회원":true},"상품":[{"이름":"노트","가격":3500},{"이름":"펜","가격":1200}],"메모":null}',
    '{"orderId":1024,"customer":{"name":"Alex","member":true},"items":[{"name":"Notebook","price":3.50},{"name":"Pen","price":1.20}],"note":null}');

  // 글이 아주 길면 입력칸에 그리는 데만 몇십 초가 걸려, 화면에는 앞부분만 넣고 전체는 변수에 둠
  const BIG = 500000, VIEW = 50000;
  let source = null, result = ""; // source: 앞부분만 보여 주는 중일 때의 전체 입력
  function load(text) {
    source = text.length > BIG ? text : null;
    $("in").readOnly = source !== null;
    $("in").value = source === null ? text : text.slice(0, VIEW);
    $("in").scrollTop = 0;
    update();
  }
  function setResult(text) {
    result = text;
    $("out").value = text.length > BIG ? text.slice(0, VIEW) : text;
    $("cut").hidden = source === null && text.length <= BIG;
    $("cut").textContent = source === null ? T("결과가 길어 앞부분만 보여요. 복사와 저장은 전체가 돼요.", "The result is long, so only the beginning is shown. Copy and save include everything.")
      : T("파일이 커서 앞부분만 보이고 여기서 고칠 수는 없어요. 검사, 복사, 저장은 전체가 돼요.", "The file is large, so only the beginning is shown and it cannot be edited here. Checking, copying and saving cover everything.");
  }

  function update() {
    clearTimeout(timer);
    const s = source ?? $("in").value, t0 = performance.now(), msg = $("msg");
    errPos = -1;
    msg.className = "note";
    $("err").hidden = $("goto").hidden = true;
    if (!s.trim()) { setResult(""); msg.textContent = T("JSON을 넣으면 바로 검사하고 정리해요", "Paste JSON to check and format it right away"); return; }
    try {
      const r = format(s, indent);
      setResult(r.text);
      const bytes = fmt(new TextEncoder().encode(r.text).length);
      if (r.dup.length) {
        msg.textContent = T(`형식은 맞지만 같은 키가 두 번 나와요: "${r.dup[0].name}" (${where(s, r.dup[0].pos).line}번째 줄). 보통 마지막 값만 쓰여요.`, `Valid, but the key "${r.dup[0].name}" is repeated (line ${where(s, r.dup[0].pos).line}). Most parsers keep only the last value.`);
      } else {
        msg.classList.add("msg-ok");
        msg.textContent = T(`올바른 JSON이에요 · ${bytes}바이트`, `Valid JSON · ${bytes} bytes`);
      }
    } catch (e) {
      if (!e.json) throw e;
      const w = where(s, e.pos);
      errPos = e.pos;
      setResult("");
      msg.classList.add("msg-over");
      msg.textContent = T(`${fmt(w.line)}번째 줄 ${fmt(w.col)}번째 글자: `, `Line ${fmt(w.line)}, column ${fmt(w.col)}: `) + e.message;
      // 틀린 곳 앞뒤 일부와 화살표
      const from = Math.max(w.start, e.pos - 30), nl = s.indexOf("\n", e.pos), to = Math.min(nl < 0 ? s.length : nl, e.pos + 30);
      const wide = (c) => /[ᄀ-ᇿ⺀-힣＀-｠]/.test(c);
      const lead = (from > w.start ? "…" : "") + s.slice(from, e.pos);
      $("err").textContent = lead + s.slice(e.pos, to) + "\n" + [...lead].map((c) => (c === "\t" ? "\t" : wide(c) ? "\u3000" : " ")).join("") + "▲";
      $("err").hidden = false;
      $("goto").hidden = source !== null && e.pos >= VIEW;
    }
    cost = performance.now() - t0;
  }
  // 큰 JSON 은 입력이 잠깐 멈췄을 때 처리
  $("in").addEventListener("input", () => { clearTimeout(timer); if (cost > 40) timer = setTimeout(update, 300); else update(); });
  $("modes").addEventListener("click", (e) => {
    const b = e.target.closest("[data-indent]");
    if (!b) return;
    indent = b.dataset.indent === "tab" ? "\t" : " ".repeat(+b.dataset.indent);
    $("modes").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    update();
  });
  $("goto").addEventListener("click", () => {
    const ta = $("in");
    ta.focus();
    // 줄 번호로 스크롤을 맞추고 그 글자를 선택
    ta.setSelectionRange(errPos, Math.min(errPos + 1, ta.value.length));
    const lines = ta.value.split("\n").length;
    ta.scrollTop = (where(ta.value, errPos).line / lines) * ta.scrollHeight - ta.clientHeight / 2;
  });
  // 파일 읽기. BOM 이 있으면 UTF-16, 없으면 UTF-8 로 읽고 안 되면 EUC-KR 로 읽음
  const MAX = 30 * 1048576;
  let job = 0;
  async function open(file) {
    if (file.size > MAX) return toast(T("30MB 이하의 파일을 골라 주세요", "Please choose a file up to 30 MB"));
    const my = ++job;
    let text;
    try {
      const b = new Uint8Array(await file.arrayBuffer());
      const utf16 = b[0] === 0xff && b[1] === 0xfe ? "utf-16le" : b[0] === 0xfe && b[1] === 0xff ? "utf-16be" : "";
      if (utf16) text = new TextDecoder(utf16).decode(b);
      else try { text = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (e) { text = new TextDecoder("euc-kr", { fatal: true }).decode(b); }
    } catch (e) { return toast(T("글자로 읽을 수 없는 파일이에요", "This file cannot be read as text")); }
    if (my !== job) return;
    fileName = file.name;
    load(text);
    toast(T(`${file.name} 파일을 열었어요`, `Opened ${file.name}`));
  }
  // 아주 긴 글을 통째로 붙여넣을 때도 앞부분만 보여 줌
  $("in").addEventListener("paste", (e) => {
    const t = e.clipboardData?.getData("text") || "", ta = $("in");
    if (source !== null || t.length <= BIG || ta.selectionEnd - ta.selectionStart < ta.value.length) return;
    e.preventDefault();
    job++; fileName = "";
    load(t);
  });
  window.MSImg.dropzone($("zone"), $("file"), (files) => open(files[0]), () => true);
  // 입력칸 위에 놓아도 열리게
  const cols = $("cols"), hasFile = (e) => [...(e.dataTransfer?.types || [])].includes("Files");
  cols.addEventListener("dragover", (e) => { if (hasFile(e)) { e.preventDefault(); $("zone").classList.add("drag"); } });
  cols.addEventListener("dragleave", () => $("zone").classList.remove("drag"));
  cols.addEventListener("drop", (e) => { if (!hasFile(e)) return; e.preventDefault(); $("zone").classList.remove("drag"); if (e.dataTransfer.files[0]) open(e.dataTransfer.files[0]); });
  $("save").addEventListener("click", () => {
    if (!result) return toast(T("저장할 결과가 없어요", "There is no result to save"));
    window.MSImg.download(new Blob([result], { type: "application/json" }), (fileName.replace(/\.[^.]+$/, "") || "data") + (indent ? "-formatted" : "-min") + ".json");
  });
  $("copy").addEventListener("click", () => copy(result));
  $("sample").addEventListener("click", () => { job++; fileName = ""; load(SAMPLE); });
  $("clear").addEventListener("click", () => { job++; fileName = ""; load(""); $("in").focus(); });
})();
