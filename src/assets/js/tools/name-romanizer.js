(() => {
  "use strict";
  const { $, T } = window.MS;
  // 국어의 로마자 표기법: 초성·중성·종성 (이름은 음절끼리의 소리 변화를 적용하지 않음)
  const CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj", "ch", "k", "t", "p", "h"];
  const JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo", "u", "wo", "we", "wi", "yu", "eu", "ui", "i"];
  const JONG = ["", "k", "k", "k", "n", "n", "n", "t", "l", "k", "m", "l", "l", "l", "p", "l", "m", "p", "p", "t", "t", "ng", "t", "t", "k", "t", "p", "t"];
  const roman = (ch) => {
    const c = ch.charCodeAt(0) - 0xac00;
    return CHO[Math.floor(c / 588)] + JUNG[Math.floor((c % 588) / 28)] + JONG[c % 28];
  };
  // 여권에서 많이 쓰는 성씨 표기 (많은 순). 없으면 표기법 그대로
  const SURNAME = {
    김: "kim gim", 이: "lee yi i", 박: "park bak pak", 정: "jung jeong chung", 최: "choi choe", 조: "cho jo", 강: "kang gang", 윤: "yoon yun youn",
    장: "jang chang", 임: "lim im yim", 신: "shin sin", 유: "yoo yu you", 류: "ryu ryoo yoo", 한: "han", 오: "oh o", 서: "seo suh", 전: "jeon jun chun", 권: "kwon gwon kweon",
    송: "song", 배: "bae", 백: "baek back baik", 구: "koo gu ku", 우: "woo u", 문: "moon mun", 고: "ko go koh", 노: "noh roh no", 주: "joo ju", 안: "ahn an", 허: "heo hur huh",
    심: "shim sim", 곽: "kwak gwak", 성: "sung seong", 차: "cha", 민: "min", 양: "yang", 황: "hwang", 홍: "hong", 손: "son sohn", 남: "nam", 석: "seok suk", 선: "sun seon",
  };
  // 이름에서 흔히 쓰는 다른 표기 (표기법 다음에 보여 줌)
  const GIVEN = {
    영: "young", 현: "hyun", 준: "joon", 우: "woo", 주: "joo", 수: "soo", 선: "sun", 성: "sung", 정: "jung", 경: "kyung", 희: "hee", 연: "youn", 건: "gun kun", 규: "kyu", 기: "ki",
    훈: "hoon", 철: "chul", 윤: "yoon", 유: "yoo", 석: "suk", 숙: "sook", 순: "soon", 국: "kook", 근: "keun", 광: "kwang", 구: "koo", 길: "kil", 권: "kwon", 형: "hyung", 명: "myung",
    병: "byung", 범: "bum", 중: "joong", 춘: "choon", 균: "kyun", 별: "byul", 결: "kyul", 강: "kang", 관: "kwan", 교: "kyo", 금: "keum", 문: "moon", 무: "moo", 신: "shin", 심: "shim",
    이: "yi", 여: "yeo", 운: "woon", 웅: "woong", 욱: "wook", 림: "lim", 란: "ran lan", 라: "la", 리: "lee", 령: "ryung", 률: "ryul", 후: "hoo", 두: "doo", 덕: "duk", 갑: "kap",
  };
  const DOUBLE = ["남궁", "황보", "제갈", "사공", "독고", "서문", "동방", "선우"];
  const uniq = (a) => [...new Set(a)];
  let parts = []; // [{ ch, options, pick, std }] 첫 항목이 성
  let split = 1, touched = false;

  function parse() {
    const raw = $("name").value.trim().replace(/\s+/g, " ");
    const name = raw.replace(/ /g, "");
    if (!name) { parts = []; return T("한글 이름을 성부터 입력하세요.", "Enter a name in Hangul, family name first."); }
    if (!/^[가-힣]+$/.test(name)) { parts = []; return T("완성된 한글로만 입력하세요. 예: 홍길동", "Use complete Hangul syllables only, e.g. 홍길동"); }
    if (name.length < 2) { parts = []; return T("성과 이름을 함께 입력하세요.", "Enter both the family and given name."); }
    const space = raw.indexOf(" ");
    // '선우진'처럼 세 글자면 성이 선인 경우가 많아 자동으로 두 글자 성으로 보지 않음
    const auto = (space === 2 && name.length > 2) || (space < 0 && name.length > 2 && DOUBLE.includes(name.slice(0, 2)) && !(name.startsWith("선우") && name.length === 3));
    if (!touched) $("double").checked = auto;
    split = $("double").checked && name.length > 2 ? 2 : 1;
    const sur = name.slice(0, split), given = [...name.slice(split)];
    const std = [...sur].map(roman).join("");
    const items = [{ ch: sur, std, options: uniq([...(SURNAME[sur] || "").split(" ").filter(Boolean), std]) }];
    for (const ch of given) items.push({ ch, std: roman(ch), options: uniq([roman(ch), ...(GIVEN[ch] || "").split(" ").filter(Boolean)]) });
    // 같은 자리의 글자가 그대로면 고른 표기를 유지
    parts = items.map((x, i) => ({ ...x, pick: parts[i] && parts[i].ch === x.ch ? parts[i].pick : x.options[0] }));
    return "";
  }

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function show() {
    const set = (id, v) => { $(id).textContent = v || "-"; $(id).dataset.copy = v; };
    const ok = parts.length > 1;
    const f = (key) => {
      const sur = parts[0][key], given = parts.slice(1).map((p) => p[key]);
      return { sur, joined: given.join(""), hyphen: given.join("-") };
    };
    const a = ok && f("pick"), b = ok && f("std");
    set("v-pass", ok ? `${a.sur} ${a.joined}`.toUpperCase() : "");
    $("s-pass").textContent = ok ? T(`성 ${a.sur.toUpperCase()} · 이름 ${a.joined.toUpperCase()}`, `Surname ${a.sur.toUpperCase()} · Given name ${a.joined.toUpperCase()}`) : "";
    set("v-hyphen", ok ? `${a.sur} ${a.hyphen}`.toUpperCase() : "");
    set("v-west", ok ? `${cap(a.joined)} ${cap(a.sur)}` : "");
    set("v-std", ok ? `${cap(b.sur)} ${cap(b.joined)}` : "");
    $("picks").hidden = !ok;
    $("rows").innerHTML = parts.map((p, i) => `<div class="nm-row"><b>${p.ch}</b><div role="group" aria-label="${p.ch}">${p.options.map((o) => `<button type="button" class="btn" data-i="${i}" data-o="${o}" aria-pressed="${o === p.pick}">${o.toUpperCase()}</button>`).join("")}</div></div>`).join("");
  }
  function render() { $("msg").textContent = parse(); show(); }

  $("name").addEventListener("input", () => { touched = false; render(); });
  $("double").addEventListener("change", () => { touched = true; render(); });
  $("rows").addEventListener("click", (e) => {
    const b = e.target.closest("[data-o]");
    if (!b) return;
    const { i, o } = b.dataset;
    parts[i].pick = o;
    show();
    $("rows").querySelector(`[data-i="${i}"][data-o="${o}"]`).focus();
  });
  render();
})();
