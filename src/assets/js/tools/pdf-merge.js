(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, P = window.MSPdf;
  const items = []; // P.open 결과 + { name, meta, pic }
  const total = () => items.reduce((a, d) => a + d.pages, 0);
  const render = P.list($("list"), items, () => {
    $("go").hidden = items.length < 2; $("clear").hidden = !items.length;
    P.say(items.length === 1 ? T("합칠 PDF를 하나 더 넣어 주세요", "Add at least one more PDF") : items.length ? T(`파일 ${items.length}개 · 모두 ${total()}쪽`, `${items.length} files · ${total()} pages in total`) : "");
  });
  P.drop((files) => P.run(async (say) => {
    const errors = [];
    for (const [i, file] of files.entries()) {
      say(T(`PDF를 여는 중… ${i + 1}/${files.length}`, `Opening PDFs… ${i + 1}/${files.length}`));
      try {
        const d = await P.open(file);
        items.push(Object.assign(d, { name: file.name, meta: `${P.pagesText(d.pages)} · ${I.size(file.size)}`, pic: await P.thumb(d.view, 0, 128) }));
      } catch (e) { errors.push(`${file.name}: ${e.message}`); }
    }
    $("zone").classList.toggle("compact", !!items.length);
    render();
    if (errors.length) say(errors.join(" / "), true);
  }));
  $("go").addEventListener("click", () => P.run(async (say) => {
    const out = await (await P.lib()).PDFDocument.create();
    for (const [i, d] of items.entries()) {
      say(T(`합치는 중… ${i + 1}/${items.length}`, `Merging… ${i + 1}/${items.length}`));
      const src = await P.edit(d.bytes);
      (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
    }
    const bytes = await out.save();
    P.savePdf(bytes, P.base(items[0].name) + T("_합침.pdf", "_merged.pdf"));
    say(T(`${total()}쪽짜리 PDF로 합쳤어요 · ${I.size(bytes.length)}`, `Merged into a ${total()}-page PDF · ${I.size(bytes.length)}`));
  }));
  $("clear").addEventListener("click", () => { items.splice(0).forEach((d) => d.close()); $("zone").classList.remove("compact"); render(); });
})();
