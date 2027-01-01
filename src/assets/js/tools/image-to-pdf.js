(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, P = window.MSPdf;
  const A4 = [595.28, 841.89];
  const items = []; // I.load 결과 + { file, name, meta, pic, close }
  const render = P.list($("list"), items, () => {
    $("work").hidden = !items.length;
    $("zone").classList.toggle("compact", !!items.length);
    P.say(items.length ? T(`사진 ${items.length}장 · 위에서부터 차례로 들어가요`, `${items.length} ${items.length === 1 ? "photo" : "photos"} · added from top to bottom`) : "");
  });
  const fitDir = () => { $("dir").disabled = $("size").value === "fit"; };
  $("size").addEventListener("change", fitDir);
  fitDir();
  I.dropzone($("zone"), $("file"), (files) => P.run(async (say) => {
    const errors = [];
    for (const [i, file] of files.entries()) {
      say(T(`사진을 불러오는 중… ${i + 1}/${files.length}`, `Loading photos… ${i + 1}/${files.length}`));
      try {
        const it = await I.load(file);
        it.img.alt = "";
        items.push(Object.assign(it, { file, name: file.name, meta: `${it.w}×${it.h} · ${I.size(file.size)}`, pic: it.img, close: () => URL.revokeObjectURL(it.url) }));
      } catch (e) { errors.push(`${file.name}: ${e.message}`); }
    }
    render();
    if (errors.length) say(errors.join(" / "), true);
  }));

  // 그대로 넣을 수 있는 JPG·PNG 는 다시 압축하지 않음. 회전 정보나 색 프로필이 있는 사진과 그 밖의 형식은 JPG 로 바꿔 넣음
  async function embed(doc, it) {
    const bytes = new Uint8Array(await it.file.arrayBuffer());
    try {
      if (bytes[0] === 0xff && bytes[1] === 0xd8) {
        const j = P.jpeg(bytes);
        if (j.parts === 4 || (j.orientation === 1 && !j.icc)) return await doc.embedJpg(j.clean);
      } else if (bytes[0] === 0x89 && bytes[1] === 0x50) return await doc.embedPng(bytes);
    } catch (e) { /* 아래에서 JPG 로 바꿔 넣음 */ }
    const s = Math.min(1, Math.sqrt(P.MAX_AREA / (it.w * it.h)));
    const blob = await I.encode(it.img, it.w * s, it.h * s, "image/jpeg", 0.93);
    return doc.embedJpg(await blob.arrayBuffer());
  }
  $("go").addEventListener("click", () => P.run(async (say) => {
    const doc = await (await P.lib()).PDFDocument.create(), m = +$("margin").value;
    for (const [i, it] of items.entries()) {
      say(T(`PDF로 만드는 중… ${i + 1}/${items.length}`, `Creating the PDF… ${i + 1}/${items.length}`));
      const img = await embed(doc, it);
      let size;
      if ($("size").value === "fit") { // 긴 쪽을 A4 긴 쪽에 맞추고 여백을 더함
        const s = (A4[1] - m * 2) / Math.max(it.w, it.h);
        size = [it.w * s + m * 2, it.h * s + m * 2];
      } else {
        const d = $("dir").value, wide = d === "l" || (d === "auto" && it.w > it.h);
        size = wide ? [A4[1], A4[0]] : A4;
      }
      const page = doc.addPage(size), s = Math.min((size[0] - m * 2) / it.w, (size[1] - m * 2) / it.h);
      page.drawImage(img, { x: (size[0] - it.w * s) / 2, y: (size[1] - it.h * s) / 2, width: it.w * s, height: it.h * s });
    }
    const bytes = await doc.save();
    P.savePdf(bytes, P.base(items[0].name) + ".pdf");
    say(T(`${items.length}쪽짜리 PDF를 만들었어요 · ${I.size(bytes.length)}`, `Created a PDF with ${P.pagesText(items.length)} · ${I.size(bytes.length)}`));
  }));
  $("clear").addEventListener("click", () => { items.splice(0).forEach((x) => x.close()); render(); });
})();
