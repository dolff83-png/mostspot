(() => {
  "use strict";
  const { $, T, copy } = window.MS;
  const { rand } = window.MSRand;
  const SETS = { lower: "abcdefghijklmnopqrstuvwxyz", upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ", digit: "0123456789" }, MARKS = "!@#$%^&*-_=+?";
  const BOXES = ["lower", "upper", "digit", "mark", "clear"];
  const s = { len: 16, marks: MARKS, lower: true, upper: true, digit: true, mark: true, clear: false };
  $("len").value = s.len; $("marks").value = s.marks;
  BOXES.forEach((k) => ($(k).checked = s[k]));

  function groups() {
    const g = ["lower", "upper", "digit"].filter((k) => $(k).checked).map((k) => SETS[k]);
    if ($("mark").checked) g.push([...new Set($("marks").value.replace(/[^\x21-\x7e]|[a-z0-9]/gi, ""))].join("")); // 키보드로 칠 수 있는 기호만
    return g.map((x) => ($("clear").checked ? x.replace(/[0Oo1lI|]/g, "") : x)).filter(Boolean);
  }
  // 고른 종류가 모두 들어갈 때까지 통째로 다시 뽑음. 자리마다 종류를 정해 두는 것보다 치우침이 없음
  function make(g, len) {
    const pool = g.join("");
    for (;;) {
      const p = Array.from({ length: len }, () => pool[rand(pool.length)]).join("");
      if (g.every((x) => [...p].some((c) => x.includes(c)))) return p;
    }
  }
  function render() {
    const g = groups(), len = +$("len").value;
    $("len-v").textContent = len;
    $("marks").disabled = !$("mark").checked;
    if (!g.length) { $("list").replaceChildren(); $("strength").textContent = T("문자 종류를 하나 이상 골라 주세요", "Choose at least one type of character"); return; }
    $("list").replaceChildren(...Array.from({ length: 5 }, () => {
      const row = document.createElement("div"), code = document.createElement("code"), b = document.createElement("button");
      row.className = "pw"; code.textContent = make(g, len);
      b.type = "button"; b.className = "btn"; b.textContent = T("복사", "Copy");
      b.addEventListener("click", () => copy(code.textContent, T("비밀번호를 복사했어요", "Password copied")));
      row.append(code, b);
      return row;
    }));
    const bits = Math.floor(len * Math.log2(g.join("").length));
    const [name, cls] = bits < 50 ? [T("약함 · 더 길게 만드세요", "Weak · make it longer"), "msg-over"] : bits < 75 ? [T("보통", "Fair"), ""] : [bits < 100 ? T("강함", "Strong") : T("매우 강함", "Very strong"), "msg-ok"];
    $("strength").innerHTML = `${T("강도", "Strength")}: <span class="${cls}">${name}</span> (${bits}${T("비트", " bits")})`;
  }
  $("again").addEventListener("click", render);
  ["len", "marks", ...BOXES].forEach((k) => $(k).addEventListener("input", render));
  render();
})();
