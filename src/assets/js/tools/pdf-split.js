(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, P = window.MSPdf;
  let doc, mode = "pick", cells = [];
  const HINT = {
    pick: T("아래에서 쪽을 누르거나 번호를 입력하세요. 고른 쪽이 PDF 하나로 저장돼요.", "Press pages below or type their numbers. They are saved as one PDF."),
    range: T("쉼표로 나눈 범위마다 PDF가 하나씩 만들어져요. 예: 1-3, 4-6 → 파일 2개", "Each range separated by a comma becomes its own PDF. 1-3, 4-6 makes 2 files."),
    each: T("모든 쪽을 한 쪽짜리 PDF로 나눠요.", "Every page becomes its own PDF."),
  };
  const read = () => P.parseRange($("range").value, doc.pages);
  function paint() {
    let on = new Set();
    try { if (mode !== "each") on = new Set(read().flat()); } catch (e) { /* 입력하는 중 */ }
    cells.forEach((c, i) => c.setAttribute("aria-pressed", String(mode === "each" || on.has(i))));
  }
  function setMode(m) {
    mode = m;
    document.querySelectorAll("#mode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
    $("range-box").hidden = m === "each";
    $("hint").textContent = HINT[m];
    paint();
  }
  function toggle(i) {
    if (mode !== "pick") return;
    let on;
    try { on = new Set(read().flat()); } catch (e) { on = new Set(); }
    if (!on.delete(i)) on.add(i);
    $("range").value = P.formatRange(on);
    paint();
  }
  P.single((d) => {
    doc = d;
    $("range").value = "";
    cells = P.grid(d, $("grid"), toggle, (n) => T(`${n}쪽`, `Page ${n}`));
    setMode(mode);
  });
  $("mode").addEventListener("click", (e) => { const b = e.target.closest("[data-mode]"); if (b) setMode(b.dataset.mode); });
  $("range").addEventListener("input", paint);
  $("go").addEventListener("click", () => P.run(async (say) => {
    const groups = mode === "each" ? Array.from({ length: doc.pages }, (_, i) => [i]) : mode === "range" ? read() : [[...new Set(read().flat())]];
    const { PDFDocument } = await P.lib(), src = await P.edit(doc.bytes), files = [], name = P.base(doc.file.name);
    for (const [n, g] of groups.entries()) {
      say(T(`나누는 중… ${n + 1}/${groups.length}`, `Splitting… ${n + 1}/${groups.length}`));
      const out = await PDFDocument.create();
      (await out.copyPages(src, g)).forEach((p) => out.addPage(p));
      const label = mode === "pick" ? T("고른 쪽", "pages") : g.length === 1 ? g[0] + 1 : `${g[0] + 1}-${g[g.length - 1] + 1}`;
      // 같은 범위를 두 번 적어도 ZIP 안에서 이름이 겹치지 않게 순번을 붙임
      files.push({ name: `${groups.length > 1 ? String(n + 1).padStart(String(groups.length).length, "0") + "_" : ""}${name}_${label}.pdf`, data: await out.save() });
    }
    if (files.length === 1) P.savePdf(files[0].data, files[0].name);
    else I.download(P.zip(files), name + T("_나눔.zip", "_split.zip"));
    say(files.length === 1 ? T(`${groups[0].length}쪽을 PDF로 저장했어요`, `Saved ${P.pagesText(groups[0].length)} as a PDF`) : T(`PDF ${files.length}개를 ZIP 파일로 저장했어요`, `Saved ${files.length} PDFs in a ZIP file`));
  }));
})();
