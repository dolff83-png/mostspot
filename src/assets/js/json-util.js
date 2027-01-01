/* JSON 검사·정리. JSON.parse 로 다시 쓰지 않고 원문의 숫자·문자열을 그대로 옮겨, 큰 숫자나 1.0 이 바뀌지 않게 함 */
(() => {
  "use strict";
  const { T } = window.MS;
  const MAX_DEPTH = 1000;
  // indent: 들여쓰기 문자열. "" 이면 한 줄로 압축. 틀리면 { message, pos } 를 던짐. dup: 겹친 키 목록
  function format(s, indent) {
    let i = 0;
    const out = [], dup = [], nl = indent ? "\n" : "", colon = indent ? ": " : ":";
    const fail = (message, pos = i) => { throw { json: true, message, pos: Math.min(pos, s.length) }; };
    const pad = (d) => indent.repeat(d);
    function ws() {
      while (i < s.length) {
        const c = s.charCodeAt(i);
        if (c === 32 || c === 10 || c === 13 || c === 9) { i++; continue; }
        if (c === 47 && (s[i + 1] === "/" || s[i + 1] === "*")) fail(T("JSON에는 주석을 쓸 수 없어요", "Comments are not allowed in JSON"));
        if (c === 0xa0 || c === 0x3000 || c === 0xfeff || (c >= 0x2000 && c <= 0x200f)) fail(T("눈에 보이지 않는 특수 공백이 섞여 있어요. 지우고 일반 공백을 쓰세요", "There is an invisible special space here. Replace it with a normal space"));
        break;
      }
    }
    function str() {
      const st = i++;
      for (;;) {
        if (i >= s.length) fail(T("따옴표가 닫히지 않았어요", "This string is missing its closing quote"), st);
        const c = s[i];
        if (c === '"') { i++; return s.slice(st, i); }
        if (c === "\n" || c === "\r") fail(T("문자열이 줄 끝까지 닫히지 않았어요. 따옴표를 닫거나 줄바꿈을 \\n으로 쓰세요", "The string is not closed on this line. Close the quote or write the line break as \\n"), st);
        if (c < " ") fail(T("문자열 안의 탭 같은 제어 문자는 \\t처럼 써야 해요", "Control characters such as tabs must be escaped, for example \\t"));
        if (c === "\\") {
          const n = s[i + 1];
          if (n === "u") { if (!/^[0-9a-fA-F]{4}$/.test(s.substr(i + 2, 4))) fail(T("\\u 뒤에는 16진수 4자리가 와야 해요", "\\u must be followed by four hex digits")); i += 6; continue; }
          if (!n || !'"\\/bfnrt'.includes(n)) fail(T("쓸 수 없는 \\ 표시예요. 역슬래시 자체는 \\\\로 쓰세요", "Invalid escape. Write a backslash itself as \\\\"));
          i += 2; continue;
        }
        i++;
      }
    }
    function value(d) {
      ws();
      if (i >= s.length) fail(T("내용이 중간에 끝났어요. 괄호가 모두 닫혔는지 확인하세요", "The JSON ends too early. Check that every bracket is closed"));
      if (d > MAX_DEPTH) fail(T("너무 깊게 겹쳐 있어 처리할 수 없어요", "The nesting is too deep to process"));
      const c = s[i];
      if (c === "{" || c === "[") {
        const obj = c === "{", close = obj ? "}" : "]", keys = obj ? new Set() : null;
        i++; out.push(c); ws();
        if (s[i] === close) { i++; out.push(close); return; }
        for (;;) {
          ws();
          out.push(nl, pad(d + 1));
          if (obj) {
            if (i < s.length && s[i] !== '"') {
              fail(s[i] === "'" ? T("작은따옴표(') 대신 큰따옴표(\")를 쓰세요", "Use double quotes (\") instead of single quotes (')")
                : s[i] === "," ? T("쉼표가 한 번 더 들어갔어요", "There is an extra comma")
                : s[i] === "“" || s[i] === "”" ? T("둥근 따옴표(“ ”) 대신 곧은 따옴표(\")를 쓰세요", "Use straight quotes (\") instead of curly quotes (“ ”)")
                : T("키는 큰따옴표로 감싸야 해요", "Keys must be wrapped in double quotes"));
            }
            if (i >= s.length) fail(T("내용이 중간에 끝났어요. 괄호가 모두 닫혔는지 확인하세요", "The JSON ends too early. Check that every bracket is closed"));
            const st = i, k = str(), name = JSON.parse(k);
            if (keys.has(name)) dup.push({ name, pos: st });
            keys.add(name);
            ws();
            if (s[i] !== ":") fail(T("키 뒤에 콜론(:)이 없어요", "A colon (:) is missing after the key"));
            i++; out.push(k, colon);
          }
          value(d + 1);
          ws();
          if (s[i] === ",") {
            const at = i++;
            ws();
            if (s[i] === close) fail(T("마지막 항목 뒤의 쉼표를 지우세요", "Remove the comma after the last item"), at);
            out.push(","); continue;
          }
          if (s[i] === close) { i++; out.push(nl, pad(d), close); return; }
          if (i >= s.length) fail(T(`괄호 ${close}가 닫히지 않았어요`, `A closing ${close} is missing`));
          fail(s[i] === "}" || s[i] === "]" ? T(`여기에는 ${close}가 와야 해요`, `Expected ${close} here`) : T("항목 사이에 쉼표(,)가 없어요", "A comma (,) is missing between items"));
        }
      }
      if (c === '"') { out.push(str()); return; }
      const w = /[^\s,\]}:"'[{]*/y; w.lastIndex = i;
      const word = w.exec(s)[0];
      if (word === "true" || word === "false" || word === "null" || /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(word)) { i += word.length; out.push(word); return; }
      if (c === "'") fail(T("작은따옴표(') 대신 큰따옴표(\")를 쓰세요", "Use double quotes (\") instead of single quotes (')"));
      if (c === "“" || c === "”") fail(T("둥근 따옴표(“ ”) 대신 곧은 따옴표(\")를 쓰세요", "Use straight quotes (\") instead of curly quotes (“ ”)"));
      if (c === ",") fail(T("쉼표가 한 번 더 들어갔어요", "There is an extra comma"));
      if (/^[-+]?0\d/.test(word)) fail(T("숫자는 0으로 시작할 수 없어요", "Numbers cannot start with an extra 0"));
      if (/^[-+.\d]/.test(word)) fail(T("숫자 형식이 올바르지 않아요", "This is not a valid number"));
      if (/^(true|false|null)$/i.test(word)) fail(T(`${word} 대신 소문자 ${word.toLowerCase()}를 쓰세요`, `Write ${word.toLowerCase()} in lowercase`));
      if (/^(undefined|NaN|None|Infinity)$/.test(word)) fail(T(`JSON에서는 ${word}를 쓸 수 없어요. null로 바꾸세요`, `${word} is not allowed in JSON. Use null instead`));
      fail(word ? T("문자열이라면 큰따옴표로 감싸야 해요", "Wrap text in double quotes") : T("여기에 값이 있어야 해요", "A value is expected here"));
    }
    if (s.charCodeAt(0) === 0xfeff) i = 1; // BOM
    value(0);
    ws();
    if (i < s.length) fail(T("JSON이 끝난 뒤에 다른 내용이 더 있어요", "There is extra content after the JSON"));
    return { text: out.join(""), dup };
  }
  // 글자 위치 → 줄·칸 번호
  function where(s, pos) {
    const before = s.slice(0, pos), st = before.lastIndexOf("\n") + 1;
    return { line: before.split("\n").length, col: pos - st + 1, start: st };
  }
  window.MSJson = { format, where };
})();
