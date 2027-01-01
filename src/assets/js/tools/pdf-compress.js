(() => {
  "use strict";
  const { $, T } = window.MS;
  const I = window.MSImg, P = window.MSPdf;
  // max: 사진의 긴 쪽 픽셀, q: JPG 품질 / dpi, pq: 쪽 전체를 이미지로 바꿀 때
  const LEVELS = [{ max: 2400, q: 0.8, dpi: 170, pq: 0.8 }, { max: 1754, q: 0.7, dpi: 130, pq: 0.7 }, { max: 1240, q: 0.5, dpi: 100, pq: 0.5 }];
  let doc, result = null;
  const reset = () => { result = null; $("save").hidden = $("result").hidden = true; };
  P.single((d) => { doc = d; reset(); });
  ["how", "level"].forEach((id) => $(id).addEventListener("change", () => { reset(); P.say(""); }));

  // PDF 안의 사진(JPG, 8비트 RGB·회색)만 작게 다시 저장. 투명도·마스크·CMYK 등 바꾸면 깨질 수 있는 것은 그대로 둠
  async function photos(level, say) {
    const L = await P.lib(), N = (s) => L.PDFName.of(s), src = await P.edit(doc.bytes), ctx = src.context;
    const images = ctx.enumerateIndirectObjects().filter(([, o]) => o instanceof L.PDFRawStream && o.dict.lookup(N("Subtype")) === N("Image"));
    const masks = new Set();
    for (const [, o] of images) for (const k of ["SMask", "Mask"]) { const r = o.dict.get(N(k)); if (r instanceof L.PDFRef) masks.add(r.toString()); }
    const num = (d, k) => { const v = d.lookup(N(k)); return v instanceof L.PDFNumber ? v.asNumber() : 0; };
    const channels = (d) => {
      const cs = d.lookup(N("ColorSpace"));
      if (cs === N("DeviceRGB")) return 3;
      if (cs === N("DeviceGray")) return 1;
      if (!(cs instanceof L.PDFArray) || !cs.size()) return 0;
      const kind = cs.lookup(0);
      if (kind === N("CalRGB")) return 3;
      if (kind === N("CalGray")) return 1;
      return kind === N("ICCBased") ? num(cs.lookup(1).dict, "N") : 0;
    };
    let done = 0;
    for (const [n, [ref, o]] of images.entries()) {
      say(T(`사진을 줄이는 중… ${n + 1}/${images.length}`, `Compressing images… ${n + 1}/${images.length}`));
      try {
        const d = o.dict, w = num(d, "Width"), h = num(d, "Height"), ch = channels(d);
        if (o.contents.length < 8192 || masks.has(ref.toString()) || (ch !== 1 && ch !== 3) || num(d, "BitsPerComponent") !== 8) continue;
        if (d.has(N("Decode")) || d.lookup(N("Mask")) instanceof L.PDFArray) continue;
        const sm = d.lookup(N("SMask"));
        if (sm && sm.dict.has(N("Matte"))) continue;
        let f = d.lookup(N("Filter")), parms = d.lookup(N("DecodeParms"));
        if (f instanceof L.PDFArray) { if (f.size() !== 1) continue; f = f.lookup(0); }
        if (parms instanceof L.PDFArray) parms = parms.lookup(0);
        let pic;
        if (f === N("DCTDecode")) {
          if (parms instanceof L.PDFDict) continue;
          pic = await createImageBitmap(new Blob([P.jpeg(o.contents).clean], { type: "image/jpeg" }));
          if (pic.width !== w || pic.height !== h) continue;
        } else if (f === N("FlateDecode")) {
          const px = pixels(L.decodePDFRawStream(o).decode(), w, h, ch, parms instanceof L.PDFDict ? { kind: num(parms, "Predictor") || 1, colors: num(parms, "Colors") || 1, columns: num(parms, "Columns") || 1, bits: num(parms, "BitsPerComponent") || 8 } : null);
          if (!px) continue;
          pic = await createImageBitmap(new ImageData(px, w, h));
        } else continue;
        const s = Math.min(1, level.max / Math.max(w, h));
        const blob = await I.encode(pic, w * s, h * s, "image/jpeg", level.q);
        pic.close();
        if (blob.size > o.contents.length * 0.9) continue; // 거의 줄지 않으면 원래 화질을 지킴
        const out = new Uint8Array(await blob.arrayBuffer());
        d.set(N("Width"), L.PDFNumber.of(Math.max(1, Math.round(w * s)))); d.set(N("Height"), L.PDFNumber.of(Math.max(1, Math.round(h * s))));
        d.set(N("Filter"), N("DCTDecode")); d.delete(N("DecodeParms"));
        if (ch === 1) d.set(N("ColorSpace"), N("DeviceRGB")); // 브라우저가 만드는 JPG 는 늘 3채널
        ctx.assign(ref, L.PDFRawStream.of(d, out));
        done++;
      } catch (e) { console.warn(e); /* 이 사진은 그대로 둠 */ }
    }
    return { bytes: await src.save(), photos: done };
  }

  // 압축을 푼 픽셀 → RGBA. PNG 방식 예측값(Predictor 10~15)을 되돌림. 모르는 형식이면 null
  function pixels(raw, w, h, ch, pr) {
    const line = w * ch, png = pr && pr.kind >= 10;
    if (pr && pr.kind !== 1 && (!png || pr.colors !== ch || pr.columns !== w || pr.bits !== 8)) return null;
    if (raw.length < (line + (png ? 1 : 0)) * h) return null;
    const out = new Uint8ClampedArray(w * h * 4);
    let prev = new Uint8Array(line), row = new Uint8Array(line);
    for (let y = 0, p = 0, q = 0; y < h; y++) {
      const t = png ? raw[p++] : 0;
      for (let x = 0; x < line; x++) {
        const a = x >= ch ? row[x - ch] : 0, b = prev[x], c = x >= ch ? prev[x - ch] : 0;
        let add = 0;
        if (t === 1) add = a; else if (t === 2) add = b; else if (t === 3) add = (a + b) >> 1;
        else if (t === 4) { const e = a + b - c, pa = Math.abs(e - a), pb = Math.abs(e - b), pc = Math.abs(e - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
        row[x] = raw[p++] + add;
      }
      for (let x = 0; x < line; x += ch) { out[q++] = row[x]; out[q++] = row[x + (ch > 1 ? 1 : 0)]; out[q++] = row[x + (ch > 1 ? 2 : 0)]; out[q++] = 255; }
      [prev, row] = [row, prev];
    }
    return out;
  }

  async function pages(level, say) {
    const out = await (await P.lib()).PDFDocument.create();
    for (let i = 0; i < doc.pages; i++) {
      say(T(`쪽을 이미지로 바꾸는 중… ${i + 1}/${doc.pages}`, `Converting pages… ${i + 1}/${doc.pages}`));
      const { canvas, width, height } = await P.draw(doc.view, i, () => level.dpi / 72);
      const img = await out.embedJpg(await (await P.toBlob(canvas, "image/jpeg", level.pq)).arrayBuffer());
      canvas.width = canvas.height = 0;
      out.addPage([width, height]).drawImage(img, { x: 0, y: 0, width, height });
    }
    return { bytes: await out.save(), photos: -1 };
  }

  $("go").addEventListener("click", () => P.run(async (say) => {
    reset();
    const level = LEVELS[+$("level").value], whole = $("how").value === "page", before = doc.file.size;
    const r = await (whole ? pages : photos)(level, say);
    if (r.bytes.length >= before * 0.99) {
      return say(whole ? T("이 방법으로는 더 작아지지 않아요. '사진만 압축'을 고르거나 원본을 그대로 쓰세요", "This method does not make the file smaller. Try compressing images only, or keep the original")
        : T("더 줄일 사진이 없어요. 이미 작은 파일이거나 글자 위주의 PDF예요", "There are no images left to shrink. The file is already small or mostly text"));
    }
    result = r.bytes;
    $("v-before").textContent = I.size(before); $("v-after").textContent = I.size(result.length);
    $("v-saved").textContent = Math.round((1 - result.length / before) * 100) + "%";
    $("result").hidden = $("save").hidden = false;
    say(whole ? T("다 줄였어요. 저장한 뒤 글자가 잘 보이는지 확인해 보세요", "Done. Check that the text is readable after saving")
      : !r.photos ? T("줄일 사진이 없어 파일 구조만 정리했어요. 화질은 그대로예요", "There were no images to shrink, so only the file structure was tidied. Quality is unchanged")
      : T(`사진 ${r.photos}개를 줄였어요. 글자는 그대로예요`, `Compressed ${r.photos} ${r.photos === 1 ? "image" : "images"}. Text was not changed`));
  }));
  $("save").addEventListener("click", () => result && P.savePdf(result, P.base(doc.file.name) + T("_줄임.pdf", "_small.pdf")));
})();
