(() => {
  "use strict";
  const { $, T, toast, store } = window.MS;
  const I = window.MSImg;
  const items = []; // { file, img, url, w, h, blob, el }
  const s = Object.assign({ fmt: "image/jpeg", q: 80, max: "1920" }, store.get("image-compress", {}));
  $("fmt").value = s.fmt; $("q").value = s.q; $("q-v").textContent = s.q; $("max").value = s.max;

  async function process(it) {
    const max = +$("max").value;
    const scale = max && it.w > max ? max / it.w : 1;
    const type = $("fmt").value;
    it.el.querySelector(".meta span").textContent = T("압축하는 중…", "Compressing…");
    try {
      it.blob = await I.encode(it.img, it.w * scale, it.h * scale, type, +$("q").value / 100);
      it.outW = Math.round(it.w * scale); it.outH = Math.round(it.h * scale);
      const saved = 1 - it.blob.size / it.file.size;
      it.useOriginal = it.blob.size >= it.file.size && scale === 1 && it.file.type === type;
      it.el.querySelector(".meta span").innerHTML = it.useOriginal
        ? `${I.size(it.file.size)} · ${T("이미 충분히 작아요. 원본을 그대로 저장해요", "Already small enough. The original will be saved")}`
        : `${I.size(it.file.size)} → <b style="display:inline;color:${saved > 0 ? "var(--ok)" : "var(--danger)"}">${I.size(it.blob.size)}</b> (${saved > 0 ? Math.round(saved * 100) + T("% 줄었어요", "% smaller") : T("용량이 늘었어요 · 다른 형식을 골라 보세요", "larger than before · try another format")}) · ${it.outW}×${it.outH}`;
    } catch (e) {
      it.blob = null;
      it.el.querySelector(".meta span").textContent = e.message;
    }
    summary();
  }

  function summary() {
    const done = items.filter((i) => i.blob);
    $("summary-bar").hidden = !items.length;
    if (!done.length) { $("summary").textContent = ""; return; }
    const before = done.reduce((a, i) => a + i.file.size, 0);
    const after = done.reduce((a, i) => a + (i.useOriginal ? i.file.size : i.blob.size), 0);
    $("summary").textContent = `${done.length}${T("장", done.length === 1 ? " photo" : " photos")} · ${I.size(before)} → ${I.size(after)} (${Math.max(0, Math.round((1 - after / before) * 100))}% ${T("감소", "smaller")})`;
  }

  function save(it) {
    if (!it.blob) return;
    if (it.useOriginal) I.download(it.file, it.file.name);
    else I.download(it.blob, I.rename(it.file.name, $("fmt").value, "_small"));
  }

  async function add(files) {
    for (const file of files) {
      const el = document.createElement("div");
      el.className = "img-item";
      el.innerHTML = `<img alt=""><div class="meta"><b></b><span>${T("불러오는 중…", "Loading…")}</span></div><button type="button" class="btn">${T("저장", "Save")}</button>`;
      el.querySelector("b").textContent = file.name;
      $("list").appendChild(el);
      const it = { file, el };
      items.push(it);
      el.querySelector("button").addEventListener("click", () => save(it));
      try {
        Object.assign(it, await I.load(file));
        el.querySelector("img").src = it.url;
        await process(it);
      } catch (e) {
        el.querySelector(".meta span").textContent = e.message;
      }
    }
  }

  let t;
  const again = () => {
    store.set("image-compress", { fmt: $("fmt").value, q: +$("q").value, max: $("max").value });
    $("q").disabled = $("fmt").value === "image/png";
    clearTimeout(t);
    t = setTimeout(() => items.filter((i) => i.img).forEach(process), 250);
  };
  $("q").addEventListener("input", () => { $("q-v").textContent = $("q").value; again(); });
  $("fmt").addEventListener("change", again);
  $("max").addEventListener("change", again);
  $("all").addEventListener("click", () => {
    const ready = items.filter((i) => i.blob);
    ready.forEach((it, n) => setTimeout(() => save(it), n * 350));
    if (ready.length > 1) toast(T("여러 파일을 내려받을 수 있게 허용해 주세요", "Please allow multiple downloads if your browser asks"));
  });
  $("clear").addEventListener("click", () => {
    items.splice(0).forEach((i) => { if (i.url) URL.revokeObjectURL(i.url); });
    $("list").innerHTML = "";
    summary();
  });
  $("q").disabled = $("fmt").value === "image/png";
  I.dropzone($("zone"), $("file"), add);
})();
