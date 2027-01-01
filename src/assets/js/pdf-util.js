/* PDF 도구 공통: 라이브러리 불러오기, 파일 열기, 페이지 그리기, 목록, 범위 입력, ZIP 저장
   읽기·그리기는 pdf.js, 만들기·고치기는 pdf-lib. 둘 다 처음 파일을 넣을 때만 내려받음 */
(() => {
  "use strict";
  const { $, T, fmt, toast } = window.MS;
  const I = window.MSImg;
  const PDFJS = new URL("/assets/vendor/pdfjs-6.5.438/", location.href).href;
  const PDFLIB = "/assets/vendor/pdf-lib-1.17.1/pdf-lib.min.js";
  const MAX_AREA = 16e6; // 휴대폰 브라우저의 캔버스 넓이 제한 (약 1,600만 픽셀)

  const once = (fn) => { let p; return () => (p = p || fn().catch((e) => { p = null; throw e; })); };
  const fail = (ko, en) => Object.assign(new Error(T(ko, en)), { friendly: true }); // 그대로 보여 줘도 되는 오류
  const loadFail = () => fail("PDF 기능을 불러오지 못했어요. 인터넷 연결을 확인하거나 브라우저를 최신 버전으로 바꿔 주세요", "Could not load the PDF tools. Check your connection or update your browser");
  const lib = once(() => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = PDFLIB;
    s.onload = () => resolve(window.PDFLib);
    s.onerror = () => { s.remove(); reject(loadFail()); };
    document.head.append(s);
  }));
  const viewer = once(async () => {
    try {
      const m = await import(PDFJS + "pdf.min.js");
      m.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
      return m;
    } catch (e) { throw loadFail(); }
  });

  function explain(e) {
    if (e && e.friendly) return e;
    const s = `${e && e.name} ${e && e.message}`;
    if (/password|encrypted/i.test(s)) return fail("암호나 편집 제한이 걸린 PDF는 열 수 없어요. 암호를 푼 파일로 다시 시도해 주세요", "This PDF is password-protected or restricted. Try again with an unlocked copy");
    return fail("PDF를 읽지 못했어요. 파일이 손상됐거나 PDF가 아닐 수 있어요", "Could not read the PDF. The file may be damaged or not a PDF");
  }

  const edit = async (bytes) => {
    try { return await (await lib()).PDFDocument.load(bytes, { updateMetadata: false }); } catch (e) { throw explain(e); }
  };
  // 파일 열기 → { file, bytes, view(pdf.js), pages, close }. check: 고칠 수 있는 파일인지도 확인
  async function open(file, check = true) {
    const [bytes, pdfjs] = await Promise.all([file.arrayBuffer().then((b) => new Uint8Array(b)), viewer()]);
    const task = pdfjs.getDocument({
      data: bytes.slice(), verbosity: 0, cMapUrl: PDFJS + "cmaps/", cMapPacked: true,
      standardFontDataUrl: PDFJS + "standard_fonts/", wasmUrl: PDFJS + "wasm/", iccUrl: PDFJS + "iccs/",
    });
    try {
      const view = await task.promise;
      if (check) await edit(bytes);
      return { file, bytes, view, pages: view.numPages, close: () => task.destroy() };
    } catch (e) { task.destroy(); throw explain(e); }
  }

  // 페이지를 캔버스에 그림. 너무 크면 기기 제한 안으로 줄임
  async function draw(view, index, scaleOf) {
    const page = await view.getPage(index + 1), base = page.getViewport({ scale: 1 });
    const scale = Math.min(scaleOf(base), Math.sqrt(MAX_AREA / (base.width * base.height)));
    const viewport = page.getViewport({ scale }), canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(viewport.width)); canvas.height = Math.max(1, Math.round(viewport.height));
    await page.render({ canvas, viewport, background: "#ffffff" }).promise;
    page.cleanup();
    return { canvas, width: base.width, height: base.height };
  }
  const thumb = (view, index, size = 220) => draw(view, index, (b) => size / Math.max(b.width, b.height)).then((r) => r.canvas);
  const toBlob = (canvas, type, q) => new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(fail("이미지를 만들지 못했어요. 해상도를 낮춰 보세요", "Could not create the image. Try a lower resolution"))), type, q));

  /* 진행 상태. 한 번에 한 작업만 하고, 오류는 #status 에 보여 줌 */
  let busy = false;
  function say(text, bad) { $("status").textContent = text; $("status").className = "status" + (bad ? " msg-over" : ""); }
  async function run(fn) {
    if (busy) return toast(T("앞의 작업이 끝날 때까지 기다려 주세요", "Please wait for the current task to finish"));
    busy = true;
    const buttons = [...document.querySelectorAll(".tool [data-run]")];
    buttons.forEach((b) => (b.disabled = true));
    try { await fn(say); } catch (e) { console.warn(e); say(explain(e).message, true); } finally { busy = false; buttons.forEach((b) => (b.disabled = false)); }
  }

  const isPdf = (f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
  const drop = (onFiles) => I.dropzone($("zone"), $("file"), onFiles, isPdf, T("PDF 파일을 골라 주세요", "Please choose a PDF file"));
  // PDF 하나만 다루는 도구: 파일을 열면 #work 를 보이고 onOpen(doc) 을 부름
  function single(onOpen, check) {
    let doc = null;
    drop((files) => run(async () => {
      if (files.length > 1) toast(T("첫 번째 파일만 열었어요", "Only the first file was opened"));
      say(T("PDF를 여는 중…", "Opening the PDF…"));
      $("work").hidden = true;
      if ($("grid")) $("grid").replaceChildren();
      if (doc) doc.close();
      doc = null;
      doc = await open(files[0], check);
      $("zone").classList.add("compact");
      $("info").textContent = `${doc.file.name} · ${pagesText(doc.pages)} · ${I.size(doc.file.size)}`;
      $("work").hidden = false;
      say("");
      await onOpen(doc);
    }));
  }
  const pagesText = (n) => T(`${fmt(n)}쪽`, `${fmt(n)} ${n === 1 ? "page" : "pages"}`);

  // 모든 페이지의 작은 그림. 화면에 들어온 것만 차례로 그림
  let watcher;
  function grid(doc, box, onClick, label) {
    if (watcher) watcher.disconnect();
    const queue = [];
    let drawing = false;
    const work = async () => {
      if (drawing) return;
      drawing = true;
      while (queue.length) {
        const el = queue.shift();
        if (!el.isConnected) continue;
        try { el.querySelector(".pg-img").replaceChildren(await thumb(doc.view, +el.dataset.i)); } catch (e) { /* 못 그린 쪽은 빈칸으로 둠 */ }
      }
      drawing = false;
    };
    const w = watcher = new IntersectionObserver((list) => {
      list.filter((x) => x.isIntersecting).forEach((x) => { w.unobserve(x.target); queue.push(x.target); });
      work();
    }, { rootMargin: "300px" });
    box.replaceChildren(...Array.from({ length: doc.pages }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pg"; b.dataset.i = i;
      b.setAttribute("aria-label", label(i + 1));
      b.innerHTML = `<span class="pg-img"></span><span class="pg-n">${i + 1}</span>`;
      b.addEventListener("click", () => onClick(i, b));
      w.observe(b);
      return b;
    }));
    return [...box.children];
  }

  // 순서를 바꿀 수 있는 파일 목록. items: [{ name, meta, pic }]
  function list(box, items, onChange) {
    const btn = (sign, label, fn, off) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn ord"; b.textContent = sign; b.disabled = !!off;
      b.title = label; b.setAttribute("aria-label", label);
      b.addEventListener("click", () => { if (busy) return; fn(); render(); });
      return b;
    };
    const swap = (i, j) => { [items[i], items[j]] = [items[j], items[i]]; };
    function render() {
      box.replaceChildren(...items.map((it, i) => {
        const el = document.createElement("div"), meta = document.createElement("div"), b = document.createElement("b"), s = document.createElement("span");
        el.className = "img-item"; meta.className = "meta";
        b.textContent = `${i + 1}. ${it.name}`; s.textContent = it.meta;
        meta.append(b, s);
        el.append(it.pic, meta,
          btn("↑", T("위로", "Move up"), () => swap(i, i - 1), i === 0),
          btn("↓", T("아래로", "Move down"), () => swap(i, i + 1), i === items.length - 1),
          btn("✕", T("빼기", "Remove"), () => { const [x] = items.splice(i, 1); if (x.close) x.close(); }));
        return el;
      }));
      onChange();
    }
    render();
    return render;
  }

  // "1-3, 5, 8-" → [[0,1,2],[4],[7,8,…]]
  function parseRange(text, max) {
    const parts = text.replace(/\s*([-~])\s*/g, "$1").split(/[,\s]+/).filter(Boolean);
    if (!parts.length) throw fail("쪽 번호를 입력해 주세요. 예: 1-3, 5", "Enter page numbers, e.g. 1-3, 5");
    return parts.map((p) => {
      const m = p.match(/^(\d+)(?:([-~])(\d*))?$/);
      const a = m && +m[1], b = m && (m[2] ? (m[3] ? +m[3] : max) : a);
      if (!m) throw fail(`'${p}'은(는) 쪽 번호로 읽을 수 없어요. 예: 1-3, 5`, `"${p}" is not a page number or range. Example: 1-3, 5`);
      if (a < 1 || b < 1 || a > max || b > max) throw fail(`이 PDF는 ${max}쪽까지 있어요. '${p}'을(를) 확인해 주세요`, `This PDF has ${max} pages. Check "${p}"`);
      const step = a <= b ? 1 : -1;
      return Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a - 1 + i * step);
    });
  }
  // [0,1,2,4] → "1-3, 5"
  function formatRange(pages) {
    const s = [...pages].sort((a, b) => a - b), out = [];
    for (let i = 0; i < s.length; i++) { const from = s[i]; while (s[i + 1] === s[i] + 1) i++; out.push(from === s[i] ? `${from + 1}` : `${from + 1}-${s[i] + 1}`); }
    return out.join(", ");
  }

  // 압축하지 않는 ZIP (PDF·JPG 는 이미 압축된 파일). files: [{ name, data: Uint8Array }]
  const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  function zip(files) {
    const parts = [], central = [], d = new Date();
    const time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    let at = 0;
    const record = (fields) => { // [값, 바이트 수] 를 작은 자리부터 이어 붙임
      const v = new DataView(new ArrayBuffer(fields.reduce((a, f) => a + f[1], 0)));
      let p = 0;
      for (const [x, n] of fields) { if (n === 2) v.setUint16(p, x, true); else v.setUint32(p, x, true); p += n; }
      return new Uint8Array(v.buffer);
    };
    for (const { name, data } of files) {
      const n = new TextEncoder().encode(name);
      let c = -1;
      for (let i = 0; i < data.length; i++) c = CRC[(c ^ data[i]) & 255] ^ (c >>> 8);
      const common = [[20, 2], [0x800, 2], [0, 2], [time, 2], [date, 2], [~c >>> 0, 4], [data.length, 4], [data.length, 4], [n.length, 2], [0, 2]];
      const head = record([[0x04034b50, 4], ...common]);
      parts.push(head, n, data);
      central.push(record([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]]), n);
      at += head.length + n.length + data.length;
    }
    const size = central.reduce((a, x) => a + x.length, 0);
    return new Blob([...parts, ...central, record([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [at, 4], [0, 2]])], { type: "application/zip" });
  }

  // JPG 구간을 훑어 회전 정보와 색 프로필이 있는지 보고, 촬영 정보(EXIF)와 프로필을 뺀 파일을 돌려줌
  function jpeg(bytes) {
    const keep = [bytes.subarray(0, 2)], v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let p = 2, orientation = 1, icc = false, parts = 0;
    while (p + 4 <= bytes.length && bytes[p] === 0xff) {
      const mark = bytes[p + 1];
      if (mark === 0xff) { p++; continue; }
      if (mark === 0xda) break;
      const end = p + 2 + v.getUint16(p + 2);
      if (mark === 0xe1 && v.getUint32(p + 4) === 0x45786966) {
        const t = p + 10, le = v.getUint16(t) === 0x4949, dir = t + v.getUint32(t + 4, le);
        if (dir + 2 <= end) for (let i = 0, n = v.getUint16(dir, le); i < n && dir + 14 + i * 12 <= end; i++) if (v.getUint16(dir + 2 + i * 12, le) === 0x112) orientation = v.getUint16(dir + 10 + i * 12, le);
      }
      if (mark === 0xe2) icc = true;
      if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc) parts = bytes[p + 9];
      if (mark !== 0xe1 && mark !== 0xe2) keep.push(bytes.subarray(p, end));
      p = end;
    }
    keep.push(bytes.subarray(p));
    const clean = new Uint8Array(keep.reduce((a, x) => a + x.length, 0));
    keep.reduce((a, x) => (clean.set(x, a), a + x.length), 0);
    return { orientation, icc, parts, clean };
  }

  const base = (name) => name.replace(/\.[^.]+$/, "");
  const savePdf = (bytes, name) => I.download(new Blob([bytes], { type: "application/pdf" }), name);

  window.MSPdf = { MAX_AREA, lib, edit, open, draw, thumb, toBlob, say, run, drop, single, grid, list, parseRange, formatRange, zip, jpeg, base, savePdf, pagesText, fail };
})();
