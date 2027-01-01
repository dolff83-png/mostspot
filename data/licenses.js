/*
 * 오픈소스 라이선스 안내 (/licenses/) 에 나오는 목록. 한국어·영어 공용.
 * files 는 src/assets/vendor/ 아래의 라이선스 원문이며, 빌드할 때 페이지에 그대로 들어갑니다.
 * 외부 라이브러리·글꼴·데이터를 추가하면 여기에도 넣습니다.
 */
const fs = require("fs");
const path = require("path");
const VENDOR = path.join(__dirname, "..", "src", "assets", "vendor");
const PDFJS = "pdfjs-6.5.438/", PDFLIB = "pdf-lib-1.17.1/";

const list = [
  { name: "PDF.js", ver: "6.5.438", url: "https://github.com/mozilla/pdf.js", by: "Mozilla Foundation", type: "Apache-2.0", use: ["PDF 도구", "PDF tools"], files: [PDFJS + "LICENSE"] },
  { name: "core-js", url: "https://github.com/zloirock/core-js", by: "Denis Pushkarev, CoreJS Company", type: "MIT", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "LICENSE_CORE_JS"] },
  { name: "OpenJPEG", url: "https://github.com/uclouvain/openjpeg", by: "UCLouvain and contributors", type: "BSD-2-Clause", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "wasm/LICENSE_OPENJPEG", PDFJS + "wasm/LICENSE_PDFJS_OPENJPEG"] },
  { name: "PDFium JBig2", url: "https://pdfium.googlesource.com/pdfium/", by: "The PDFium Authors", type: "BSD-3-Clause / Apache-2.0", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "wasm/LICENSE_JBIG2", PDFJS + "wasm/LICENSE_PDFJS_JBIG2"] },
  { name: "qcms", url: "https://github.com/FirefoxGraphics/qcms", by: "Mozilla Corporation, Marti Maria", type: "MIT", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "wasm/LICENSE_QCMS", PDFJS + "wasm/LICENSE_PDFJS_QCMS"] },
  { name: "Adobe CMap Resources", url: "https://github.com/adobe-type-tools/cmap-resources", by: "Adobe Systems Incorporated", type: "BSD-3-Clause", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "cmaps/LICENSE"] },
  { name: "Foxit Fonts", url: "https://pdfium.googlesource.com/pdfium/", by: "The PDFium Authors", type: "BSD-3-Clause", use: ["PDF.js에 포함된 글꼴", "Fonts included in PDF.js"], files: [PDFJS + "standard_fonts/LICENSE_FOXIT"] },
  { name: "Liberation Sans", ver: "2.1.5", url: "https://github.com/liberationfonts/liberation-fonts", by: "Google Corporation, Red Hat, Inc.", type: "OFL-1.1", use: ["PDF 도구의 대체 글꼴", "Fallback font in the PDF tools"], files: [PDFJS + "standard_fonts/LICENSE_LIBERATION"] },
  { name: "CGATS001 Compat ICC Profile", url: "https://github.com/saucecontrol/Compact-ICC-Profiles", by: "Clinton Ingram", type: "CC0-1.0", use: ["PDF.js에 포함", "Included in PDF.js"], files: [PDFJS + "iccs/LICENSE"] },
  { name: "pdf-lib", ver: "1.17.1", url: "https://github.com/Hopding/pdf-lib", by: "Andrew Dillon", type: "MIT", use: ["PDF 도구", "PDF tools"], files: [PDFLIB + "LICENSE.md"] },
  { name: "@pdf-lib/standard-fonts", url: "https://github.com/Hopding/standard-fonts", by: "Andrew Dillon", type: "MIT", use: ["pdf-lib에 포함", "Included in pdf-lib"], files: [PDFLIB + "LICENSE_STANDARD_FONTS"] },
  { name: "UPNG.js", url: "https://github.com/photopea/UPNG.js", by: "Photopea", type: "MIT", use: ["pdf-lib에 포함", "Included in pdf-lib"], files: [PDFLIB + "LICENSE_UPNG"] },
  { name: "pako", url: "https://github.com/nodeca/pako", by: "Vitaly Puzrin, Andrei Tuputcyn", type: "MIT", use: ["pdf-lib에 포함", "Included in pdf-lib"], files: [PDFLIB + "LICENSE_PAKO"] },
  { name: "tslib", url: "https://github.com/microsoft/tslib", by: "Microsoft Corporation", type: "Apache-2.0", use: ["pdf-lib에 포함", "Included in pdf-lib"], files: [PDFJS + "LICENSE"] },
  { name: "QR Code Generator for JavaScript", ver: "2.0.4", url: "https://github.com/kazuhikoarase/qrcode-generator", by: "Kazuhiko Arase", type: "MIT", use: ["QR코드 생성기", "QR Code Generator"], files: ["qrcode-generator-2.0.4/LICENSE"] },
  { name: "korean-lunar-calendar", url: "https://github.com/usingsky/korean_lunar_calendar_js", by: "Jinil Lee", type: "MIT", use: ["음력 양력 변환의 날짜 표", "Date table in the lunar calendar converter"], files: ["korean-lunar-calendar/LICENSE"] },
  { name: "IBM Plex Sans KR", url: "https://fonts.google.com/specimen/IBM+Plex+Sans+KR", by: "IBM Corp.", type: "OFL-1.1", use: ["사이트 글꼴 (Google Fonts에서 불러옴)", "Site font (loaded from Google Fonts)"], files: [] },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const read = (f) => fs.readFileSync(path.join(VENDOR, f), "utf8").replace(/\r\n/g, "\n").trim();

/* i: 0 한국어, 1 영어 */
module.exports = (i) => `<ul class="lic">
${list.map((x) => `<li><a href="${x.url}" rel="noopener" target="_blank"><b>${x.name}</b></a>${x.ver ? " " + x.ver : ""} <span class="lic-type">${x.type}</span>
<div class="muted">${x.use[i]} · ${esc(x.by)}</div>${x.files.length ? `
<details><summary>${["라이선스 전문", "License text"][i]}</summary><pre lang="en" tabindex="0">${esc(x.files.map(read).join("\n\n----------\n\n"))}</pre></details>` : ""}</li>`).join("\n")}
</ul>`;
