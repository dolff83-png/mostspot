(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, P = window.MSPdf;
  let doc, files = []; // { name, blob }
  function reset() { files = []; $("grid").replaceChildren(); $("all").hidden = true; }
  P.single((d) => { doc = d; $("range").value = ""; reset(); }, false);
  ["fmt", "dpi", "range"].forEach((id) => $(id).addEventListener("input", () => { if (files.length) { reset(); P.say(""); } }));
  $("go").addEventListener("click", () => P.run(async (say) => {
    reset();
    const pages = $("range").value.trim() ? [...new Set(P.parseRange($("range").value, doc.pages).flat())] : Array.from({ length: doc.pages }, (_, i) => i);
    const type = $("fmt").value, dpi = +$("dpi").value, pad = String(doc.pages).length;
    let reduced = false;
    for (const [n, i] of pages.entries()) {
      say(T(`이미지로 바꾸는 중… ${n + 1}/${pages.length}`, `Converting… ${n + 1}/${pages.length}`));
      const { canvas, width } = await P.draw(doc.view, i, () => dpi / 72);
      if (canvas.width < Math.floor((width * dpi) / 72) - 1) reduced = true;
      const blob = await P.toBlob(canvas, type, 0.92), name = `${P.base(doc.file.name)}_${String(i + 1).padStart(pad, "0")}.${I.ext(type)}`;
      files.push({ name, blob });
      const s = 220 / Math.max(canvas.width, canvas.height), small = document.createElement("canvas"), b = document.createElement("button");
      small.width = Math.max(1, canvas.width * s); small.height = Math.max(1, canvas.height * s);
      const ctx = small.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(canvas, 0, 0, small.width, small.height);
      b.type = "button"; b.className = "pg";
      b.setAttribute("aria-label", T(`${i + 1}쪽 저장`, `Save page ${i + 1}`));
      b.innerHTML = `<span class="pg-img"></span><span class="pg-n">${i + 1} · ${canvas.width}×${canvas.height}</span><span class="pg-save">${T("저장", "Save")} ${I.size(blob.size)}</span>`;
      b.firstChild.append(small);
      b.addEventListener("click", () => I.download(blob, name));
      $("grid").append(b);
      canvas.width = canvas.height = 0; // 큰 캔버스 메모리를 바로 돌려줌
    }
    $("all").hidden = files.length < 2;
    say(T(`이미지 ${files.length}장을 만들었어요. 그림을 누르면 한 장씩 저장돼요`, `${files.length} ${files.length === 1 ? "image" : "images"} ready. Press one to save it`) + (reduced ? T(" · 너무 큰 쪽은 해상도를 낮췄어요", " · very large pages were reduced") : ""));
  }));
  $("all").addEventListener("click", () => P.run(async (say) => {
    say(T("ZIP 파일로 묶는 중…", "Creating the ZIP file…"));
    const list = [];
    for (const f of files) list.push({ name: f.name, data: new Uint8Array(await f.blob.arrayBuffer()) });
    I.download(P.zip(list), P.base(doc.file.name) + T("_이미지.zip", "_images.zip"));
    say(T(`이미지 ${files.length}장을 ZIP 파일로 저장했어요`, `Saved ${files.length} images in a ZIP file`));
  }));
})();
