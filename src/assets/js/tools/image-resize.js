(() => {
  "use strict";
  const { $, T, toast } = window.MS;
  const I = window.MSImg;
  const MAX = 10000; // 브라우저 캔버스 한계를 넘지 않도록
  let cur = null, blob = null, previewUrl = null, timer;

  const outType = () => $("fmt").value || (["image/png", "image/webp", "image/jpeg"].includes(cur.file.type) ? cur.file.type : "image/jpeg");
  const num = (el) => Math.min(MAX, parseInt(el.value.replace(/\D/g, ""), 10) || 0);

  async function render() {
    if (!cur) return;
    const w = num($("w")), h = num($("h"));
    if (!w || !h) { $("info").textContent = T("가로와 세로를 입력하세요", "Enter a width and height"); return; }
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const type = outType();
        blob = await I.encode(cur.img, w, h, type, 0.92);
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        previewUrl = URL.createObjectURL(blob);
        $("preview").src = previewUrl;
        $("info").textContent = `${w}×${h}px · ${I.ext(type).toUpperCase()} · ${I.size(blob.size)}${w > cur.w ? T(" · 원본보다 커서 흐릿할 수 있어요", " · Larger than the original, so it may look blurry") : ""}`;
      } catch (e) { $("info").textContent = e.message; }
    }, 200);
  }

  function setSize(w, h) { $("w").value = Math.round(w); $("h").value = Math.round(h); render(); }

  I.dropzone($("zone"), $("file"), async ([file]) => {
    try {
      if (cur) URL.revokeObjectURL(cur.url);
      cur = Object.assign({ file }, await I.load(file));
      $("orig").textContent = `${T("원본", "Original")}: ${file.name} · ${cur.w}×${cur.h}px · ${I.size(file.size)}`;
      $("editor").hidden = false;
      setSize(cur.w, cur.h);
    } catch (e) { toast(e.message); }
  });

  $("w").addEventListener("input", () => { if ($("lock").checked && cur) $("h").value = Math.round(num($("w")) * cur.h / cur.w) || ""; render(); });
  $("h").addEventListener("input", () => { if ($("lock").checked && cur) $("w").value = Math.round(num($("h")) * cur.w / cur.h) || ""; render(); });
  $("fmt").addEventListener("change", render);
  $("scale").addEventListener("click", (e) => {
    const b = e.target.closest("[data-scale]");
    if (b && cur) setSize(cur.w * b.dataset.scale, cur.h * b.dataset.scale);
  });
  $("save").addEventListener("click", () => {
    if (blob) I.download(blob, I.rename(cur.file.name, outType(), `_${num($("w"))}x${num($("h"))}`));
  });
})();
