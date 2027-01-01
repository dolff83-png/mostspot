(() => {
  "use strict";
  const { $, T, toast } = window.MS;
  const P = window.MSPdf;
  let doc, cells = [], turn = []; // turn: 쪽마다 더 돌릴 각도 (되감기 없이 부드럽게 돌도록 360 을 넘겨도 그대로 둠)
  const label = (i) => { const d = ((turn[i] % 360) + 360) % 360; return T(`${i + 1}쪽, ${d}도 회전`, `Page ${i + 1}, rotated ${d} degrees`); };
  function paint(i) {
    cells[i].querySelector(".pg-img").style.transform = turn[i] ? `rotate(${turn[i]}deg)` : "";
    cells[i].classList.toggle("turned", turn[i] % 360 !== 0);
    cells[i].setAttribute("aria-label", label(i));
  }
  const all = (fn) => () => turn.forEach((v, i) => { turn[i] = fn(v); paint(i); });
  P.single((d) => {
    doc = d;
    turn = Array(d.pages).fill(0);
    cells = P.grid(d, $("grid"), (i) => { turn[i] += 90; paint(i); }, (n) => label(n - 1));
  });
  $("left").addEventListener("click", all((v) => v - 90));
  $("right").addEventListener("click", all((v) => v + 90));
  $("reset").addEventListener("click", all(() => 0));
  $("go").addEventListener("click", () => P.run(async (say) => {
    const n = turn.filter((v) => v % 360).length;
    if (!n) return toast(T("먼저 돌릴 쪽을 눌러 주세요", "Press a page to rotate it first"));
    say(T("저장하는 중…", "Saving…"));
    const { degrees } = await P.lib(), out = await P.edit(doc.bytes);
    out.getPages().forEach((p, i) => { if (turn[i] % 360) p.setRotation(degrees((((p.getRotation().angle + turn[i]) % 360) + 360) % 360)); });
    P.savePdf(await out.save(), P.base(doc.file.name) + T("_회전.pdf", "_rotated.pdf"));
    say(T(`${n}쪽을 돌려서 저장했어요`, `Saved with ${P.pagesText(n)} rotated`));
  }));
})();
