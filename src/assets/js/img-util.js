/* 이미지 도구 공통: 파일 선택·끌어놓기, 불러오기, 다시 저장 */
(() => {
  "use strict";
  const { T } = window.MS;
  const I = {
    size(b) {
      return b < 1024 ? b + "B" : b < 1048576 ? (b / 1024).toFixed(1) + "KB" : (b / 1048576).toFixed(2) + "MB";
    },
    // 드롭존과 파일 입력 연결. onFiles(File[]). 이미지가 아닌 파일을 받으려면 accept 와 안내 문구를 넘김
    dropzone(zone, input, onFiles, accept = (f) => /^image\//.test(f.type) || /\.(heic|heif)$/i.test(f.name), wrong = T("이미지 파일을 골라 주세요", "Please choose an image file")) {
      const pick = (list) => {
        const files = [...list].filter(accept);
        if (files.length) onFiles(files);
        else window.MS.toast(wrong);
      };
      input.addEventListener("change", () => { pick(input.files); input.value = ""; });
      ["dragenter", "dragover"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.add("drag"); }));
      ["dragleave", "drop"].forEach((ev) => zone.addEventListener(ev, (e) => { e.preventDefault(); zone.classList.remove("drag"); }));
      zone.addEventListener("drop", (e) => pick(e.dataTransfer.files));
      // 붙여넣기(Ctrl+V)로도 넣을 수 있게
      document.addEventListener("paste", (e) => {
        const files = [...(e.clipboardData?.files || [])];
        if (files.length) pick(files);
      });
    },
    load(file) {
      return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => resolve({ img, url, w: img.naturalWidth, h: img.naturalHeight });
        img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(T("이 브라우저에서 열 수 없는 이미지예요", "This browser cannot open that image"))); };
        img.src = url;
      });
    },
    // 지정 크기로 그린 뒤 Blob 으로 저장. JPG 는 투명 부분을 흰색으로 채움
    encode(img, w, h, type, quality) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      const ctx = c.getContext("2d");
      if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return new Promise((resolve, reject) =>
        c.toBlob((b) => (b ? resolve(b) : reject(new Error(T("저장하지 못했어요", "Could not save the image")))), type, quality));
    },
    ext: (type) => ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type] || "jpg"),
    rename: (name, type, suffix = "") => name.replace(/\.[^.]+$/, "") + suffix + "." + I.ext(type),
    download(blob, name) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    },
  };
  window.MSImg = I;
})();
