/*
 * 도구 설명 영어 번역. data/tools.js 의 같은 slug 항목 위에 덮어씁니다.
 * (cat, pop, updated, related, scripts 는 한국어 데이터의 값을 그대로 씀)
 * 새 도구를 추가하면 여기에도 같은 slug 를 넣어야 빌드가 됩니다. 도구 화면 문구는 ui.js 에 있습니다.
 */
const salaryTable = require("../salary-table.js");

module.exports = {
  "char-count": {
    name: "Character Counter",
    badge: "Ab",
    desc: "With or without spaces, plus bytes",
    keywords: "character count letter count word count byte counter essay length text length",
    title: "Character Counter: With or Without Spaces, Words and Bytes",
    lead: "Paste your text to count characters, words and bytes instantly",
    metaDesc:
      "Count characters with and without spaces, bytes, words and lines as you type. Set a target length and see how much room you have left.",
    howto: [
      "Paste or type your text in the box. The numbers update as you type.",
      "Under <b>Target length</b>, choose what to count (with spaces, without spaces or bytes) and enter the limit. You will see how much is left or how far over you are.",
      "Select part of the text to see the count for just that part.",
      "<b>Copy all</b> copies the whole text and <b>Clear all</b> empties the box. If you cleared it by mistake, press <b>Undo</b>. To tidy up spaces or line breaks, use the <a href=\"/en/text/whitespace-remover/\">Whitespace Remover</a>.",
    ],
    sections: [
      {
        h: "How characters are counted",
        html: `<ul>
<li><b>With spaces</b>: every space and line break counts as one character.</li>
<li><b>Without spaces</b>: spaces, tabs and line breaks are left out.</li>
<li><b>Korean 2-byte</b>: Korean and Chinese characters count as 2 bytes, English letters, digits and spaces as 1 byte, and a line break as 2 bytes. Older Korean text messages (EUC-KR family) used this method.</li>
<li><b>UTF-8</b>: the most common encoding on the web. English letters and digits take 1 byte and a Korean character takes 3 bytes.</li>
<li>Emoji and combined characters count as one character, just as they appear on screen.</li>
</ul>`,
      },
      {
        h: "Fitting a character limit",
        html: `<p>Application forms do not all count the same way. Text that fits comfortably within "1,000 characters including spaces" can be far over "1,000 bytes" if it is written in Korean, because each Korean character takes 2 or 3 bytes.</p>
<p>Look for a note such as "including spaces" or "bytes" next to the field, and set the target here to match. If there is no note, counting with spaces is usually the safer choice.</p>
<p>It also helps to leave a little room. Some sites count a line break as two characters, so text that fits exactly may run over once you paste it.</p>`,
      },
      {
        h: "Word and manuscript page counts are estimates",
        html: `<p>Words are counted as chunks of text separated by spaces. Manuscript pages (<i>wongoji</i>) are the sheets of 200 squares used for Korean writing. The figure here is the character count with spaces divided by 200 and rounded up, so a real manuscript that follows indentation and punctuation rules may need slightly more pages.</p>`,
      },
    ],
    faq: [
      { q: "Should I count with or without spaces?", a: "It depends on where you are submitting. Check the instructions next to the field and use the same setting here. If nothing is stated, counting with spaces is safer." },
      { q: "Another site shows a different count.", a: "Sites differ in whether a line break counts as one or two characters and in how they count bytes. Follow the site you are submitting to and leave a little room." },
      { q: "Is my text stored on a server?", a: "No. Everything is calculated in your browser and your text is not saved. It is gone when you refresh or close the page, so copy anything you need first." },
      { q: "Is the manuscript page count exact?", a: "It is an estimate based on 200 characters per page, including spaces. Real manuscript paper has layout rules that can add a little more." },
    ],
  },
  "case-converter": {
    name: "Case Converter",
    badge: "Aa",
    desc: "UPPERCASE, lowercase and more",
    keywords: "uppercase lowercase title case sentence case camelCase snake_case kebab-case capitalize",
    title: "Case Converter: Uppercase, Lowercase, Title Case, camelCase",
    lead: "Switch text between uppercase, lowercase, title case and code styles",
    metaDesc:
      "Convert text to uppercase, lowercase, title case or sentence case, or to camelCase, PascalCase, snake_case and kebab-case for code.",
    howto: [
      "Paste the text you want to change in the top box.",
      "Press a conversion button and the result appears below. Digits and Korean characters stay as they are.",
      "Press <b>Copy result</b> and paste it where you need it.",
    ],
    sections: [
      {
        h: "Conversion styles at a glance",
        html: `<ul>
<li><b>UPPERCASE</b>: hello world → HELLO WORLD</li>
<li><b>lowercase</b>: Hello World → hello world</li>
<li><b>Title Case</b>: hello world → Hello World. Used for titles and names.</li>
<li><b>Sentence case</b>: HELLO. NICE TO MEET YOU → Hello. Nice to meet you</li>
<li><b>camelCase</b>: user name → userName. Common for JavaScript variables.</li>
<li><b>PascalCase</b>: user name → UserName. Common for class names.</li>
<li><b>snake_case</b>: user name → user_name. Common for Python variables and database columns.</li>
<li><b>kebab-case</b>: user name → user-name. Common in URLs and CSS class names.</li>
</ul>`,
      },
      {
        h: "Before you use Title Case for a heading",
        html: `<p>Style guides such as APA and Chicago keep short articles and prepositions like a, an, the, of and in lowercase unless they come first. This tool capitalizes every word, so check those words again if the title is for a paper or publication.</p>
<p>Names with fixed capitalization, such as iPhone, McDonald or NASA, may also change and need correcting.</p>`,
      },
    ],
    faq: [
      { q: "Can the text include other languages?", a: "Yes. Korean text, digits and symbols are left alone. Code styles such as camelCase remove the spaces and symbols that separate words." },
      { q: "Can I fix text typed with Caps Lock on?", a: "Yes. Press <b>Swap case</b> to turn uppercase into lowercase and the reverse, so hELLO becomes Hello." },
      { q: "Is my text saved?", a: "No. The conversion happens in your browser and the text is gone when you close the page." },
    ],
  },
  "whitespace-remover": {
    name: "Whitespace Remover",
    badge: "¶",
    desc: "Clean up line breaks and spaces",
    keywords: "remove line breaks remove spaces extra spaces blank lines pdf copy text cleaner newline",
    title: "Whitespace and Line Break Remover: Clean Up Text Copied from PDFs",
    lead: "Fix odd line breaks and spaces in text copied from a PDF or web page",
    metaDesc:
      "Clean up broken lines, repeated spaces, blank lines and tabs in text copied from a PDF or web page. Choose only the cleanup options you need.",
    howto: [
      "Paste the text you want to clean up.",
      "Tick the options you want. The result updates each time you change one.",
      "Check the result and how much shorter it is, then press <b>Copy result</b>.",
    ],
    sections: [
      {
        h: "Why does text copied from a PDF break into lines?",
        html: `<p>A PDF often stores text by the line on the page rather than by the sentence. When you copy it, a sentence is cut wherever the line ended on the page. <b>Join lines, keep paragraphs</b> keeps paragraphs that are separated by a blank line and replaces the line breaks inside them with spaces.</p>
<p>If a word was split at the end of a line, a space or hyphen may be left in the middle of it. Read through the result once to check.</p>`,
      },
      {
        h: "What each option does",
        html: `<ul>
<li><b>Trim each line</b>: removes spaces at the start and end of every line.</li>
<li><b>Collapse repeated spaces</b>: reduces two or more spaces to one. Tabs also become spaces.</li>
<li><b>Remove blank lines</b>: deletes every empty line.</li>
<li><b>Remove all line breaks</b>: joins everything into one line, for a spreadsheet cell or a single-line field.</li>
<li><b>Remove all spaces</b>: deletes every space, which is useful for account or phone numbers.</li>
<li><b>Remove invisible characters</b>: cleans up non-breaking spaces (NBSP) and zero-width spaces that come along with web text. You cannot see them, but they can break searches and comparisons.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can I keep my paragraphs?", a: "Yes. Use <b>Join lines, keep paragraphs</b>. Paragraphs separated by a blank line stay, and only the line breaks inside them are joined." },
      { q: "Can I get the original back?", a: "The text in the input box never changes. Untick every option and the result matches the original." },
      { q: "Is my text sent to a server?", a: "No. Everything is processed in your browser." },
    ],
  },
  "korean-english-typo": {
    name: "Korean Keyboard Typo Fixer",
    badge: "한",
    desc: "Turn dkssud into 안녕",
    keywords: "korean english keyboard converter hangul typo dkssud qwerty to hangul dubeolsik 2-set layout",
    title: "Korean Keyboard Typo Fixer: dkssud → 안녕, ㅗ디ㅣㅐ → hello",
    lead: "Recover text typed with the wrong Korean/English keyboard mode",
    metaDesc:
      "Forgot to switch keyboards? Turn Korean typed in English mode (dkssudgktpdy → 안녕하세요) or English typed in Korean mode (ㅗ디ㅣㅐ → hello) back to what you meant.",
    howto: [
      "Paste the mistyped text.",
      "With <b>Auto</b>, text that contains Korean is converted to English and anything else is converted to Korean. You can also choose the direction yourself.",
      "Check the result and press <b>Copy result</b>.",
    ],
    sections: [
      {
        h: "How it works",
        html: `<p>On the <b>standard 2-set (dubeolsik) layout</b>, the most common keyboard in Korea, each letter key also has a Korean letter. For example, d is ㅇ, k is ㅏ and s is ㄴ, so typing 안녕 ("hello") in English mode gives dkssud. This tool maps each English letter to the Korean letter on the same key, then combines them into syllables the way a Korean input method does.</p>
<p>In the other direction, typing hello in Korean mode gives ㅗ디ㅣㅐ. Each syllable is split into its letters, and each letter is replaced with the English letter on the same key.</p>`,
      },
      {
        h: "Good to know",
        html: `<ul>
<li>The double consonants (ㄲ, ㄸ, ㅃ, ㅆ, ㅉ) and ㅒ, ㅖ need Shift, so they match the capitals R, E, Q, T, W, O and P. Other capitals are treated like lowercase when converting to Korean.</li>
<li>Results will be wrong for text typed on a 3-set or other layout.</li>
<li>If real English words are mixed in, they are converted too. Paste only the part you need to fix.</li>
<li>Korean text has no upper or lower case, so converted English comes out in lowercase, except for letters that came from double consonants.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Are numbers and symbols changed?", a: "No. Numbers, spaces and symbols stay as they are. Only letters are converted." },
      { q: "The result looks jumbled.", a: "The original probably had a typo or contained real English words. Try pasting only the mistyped part." },
      { q: "Is my text saved?", a: "No. The conversion happens in your browser." },
    ],
  },
  "text-compare": {
    name: "Text Compare",
    badge: "A≠B",
    desc: "Side by side, changes highlighted",
    keywords: "text compare diff checker winmerge online side by side difference between two texts compare documents changes before after",
    title: "Text Compare: Find the Differences Between Two Texts",
    lead: "Paste two texts and see every change marked right where you typed",
    metaDesc:
      "Compare two texts side by side with changed lines and words highlighted as you type. Jump from one difference to the next. Your text never leaves your browser.",
    howto: [
      "Paste the original on the left and the changed text on the right. Differences are highlighted as soon as both are in and update as you edit.",
      "Yellow lines have changed, with the exact parts in darker yellow. Red lines are only in the original and green lines only in the changed text.",
      "Use <b>Next</b> (Alt + ↓) and <b>Previous</b> (Alt + ↑) to go through the differences. Both boxes scroll to the right place.",
    ],
    sections: [
      {
        h: "By word or by character",
        html: `<ul>
<li><b>By word</b>: if any part of a word differs, the whole word is marked. This is easier to read when sentences were rewritten.</li>
<li><b>By character</b>: only the changed letters are marked. This is best for typos and small edits.</li>
</ul>`,
      },
      {
        h: "When to use it",
        html: `<ul>
<li>Checking what changed after you edited an essay or article</li>
<li>Seeing whether the wording of a contract matches an earlier version</li>
<li>Finding what a spelling checker corrected</li>
<li>Comparing two versions of a settings file or code</li>
</ul>
<p>Text copied from PDF or Word often has different line breaks. In that case, clean up the line breaks in both texts with the <a href="/en/text/whitespace-remover/">whitespace remover</a> first. For important documents, check the originals too. Tables, images and formatting are not compared.</p>`,
      },
    ],
    faq: [
      { q: "Is my text sent to a server?", a: "No. The comparison runs in your browser and nothing is saved. It is gone when you close the page." },
      { q: "The texts look the same but are marked as different.", a: "They may contain invisible characters or different kinds of spaces. Clean them with the <a href=\"/en/text/whitespace-remover/\">whitespace remover</a> and compare again." },
      { q: "How long can the texts be?", a: "There is no fixed limit, but very long texts with many differences may be marked as one block. Compare them in parts instead." },
    ],
  },
  "line-sorter": {
    name: "Remove Duplicate Lines and Sort",
    badge: "A–Z",
    desc: "Clean up and sort a list",
    keywords: "remove duplicate lines sort lines alphabetically list cleaner dedupe emails shuffle random order",
    title: "Remove Duplicate Lines and Sort a List Alphabetically",
    lead: "Remove duplicates from a list with one item per line and sort it",
    metaDesc:
      "Paste a list to remove duplicate lines and sort it alphabetically, by number or by length. You can also show only the duplicates or shuffle the lines.",
    howto: [
      "Paste a list with one item per line. A column copied from a spreadsheet works too.",
      "Under <b>Duplicate lines</b>, choose whether to keep one of each or show only repeated lines.",
      "Choose an order under <b>Sort</b>.",
      "Press <b>Copy result</b> and paste it where you need it.",
    ],
    sections: [
      {
        h: "Ways to sort",
        html: `<ul>
<li><b>A to Z</b>: dictionary order. Numbers are compared by size, so \"Item 2\" comes before \"Item 10\".</li>
<li><b>By number</b>: uses the first number in each line, so \"Apple 1,200\" counts as 1200. Lines without a number go last.</li>
<li><b>By length</b>: counts the characters in each line.</li>
<li><b>Shuffle</b>: useful for a random order of speakers or seats. To pick one person, use <a href="/en/util/roulette/">Spin the Wheel</a>.</li>
</ul>`,
      },
      {
        h: "If duplicates are not removed",
        html: `<ul>
<li>A line with a space at the end counts as different. Keep <b>Trim each line</b> on.</li>
<li>To treat Apple and apple as the same, turn on <b>Ignore case</b>. The first one is kept.</li>
<li>The same phone number written in two formats counts as two lines. Use one format first.</li>
</ul>
<p>To remove duplicates without changing the order, leave the sort on <b>Original order</b>. The first copy of each line is kept.</p>`,
      },
    ],
    faq: [
      { q: "Can I find items that are in both of two lists?", a: "Yes, if neither list has duplicates of its own. Paste one after the other and choose <b>Show only repeated lines</b>." },
      { q: "Does it work with comma-separated lists?", a: "It works line by line only. Replace the commas with line breaks first." },
      { q: "Is it safe to paste a list of names?", a: "Your list is not sent to a server or saved. On a shared computer, close the page when you are done." },
    ],
  },
  "nickname-generator": {
    name: "Random Nickname Generator",
    badge: "Nick",
    desc: "English and Korean nicknames",
    keywords: "random nickname generator username ideas gamertag cute funny cool korean nickname",
    title: "Random Nickname Generator: English and Korean Usernames",
    lead: "Choose a style to get 12 nicknames at a time",
    metaDesc:
      "Generate random nicknames in English, or in Korean in cute, funny, dreamy and cool styles. Add your own word, limit the length and press a name to copy it.",
    howto: [
      "Choose a style to see 12 nicknames. <b>English</b> gives English names, and the other styles are in Korean.",
      "Press <b>Generate</b> for a new set.",
      "Enter a favorite animal or word under <b>Word to include</b> to get names that end with it.",
      "If there is a length limit, choose the <b>maximum length</b>. Press a name to copy it.",
    ],
    sections: [
      {
        h: "Choosing a nickname",
        html: `<ul>
<li><b>Is it easy to say?</b> Short names work best in games with voice chat.</li>
<li><b>Will you still like it later?</b> Some services charge for a change or make you wait.</li>
<li><b>Does it reveal anything?</b> Leave out your real name, birth year, phone number and school.</li>
<li><b>Will you use it everywhere?</b> The same name makes your accounts on different sites easy to connect.</li>
</ul>`,
      },
      {
        h: "If the name is taken",
        html: `<ul>
<li>Turn on <b>Add numbers</b> to put two digits at the end.</li>
<li>Swap the words or add a letter.</li>
<li>Some services allow <a href="/en/text/special-characters/">special characters</a>, but they make a name harder to search for and say.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can I use these names freely?", a: "Yes. They are random pairs of common words. One could match a business name or trademark by chance, so check first if it is for a business." },
      { q: "How is the length counted?", a: "Each letter, Korean syllable and digit counts as one. Some games count a Korean syllable as two, so check the rules." },
      { q: "Are the names saved?", a: "No. A new set replaces the old one, so copy the names you like." },
    ],
  },
  "special-characters": {
    name: "Special Characters",
    badge: "★",
    desc: "Press any symbol to copy it",
    keywords: "special characters symbols copy paste star heart arrow check mark circled numbers roman numerals units math currency",
    title: "Special Characters to Copy and Paste: Stars, Hearts, Arrows",
    lead: "Press a symbol to copy it",
    metaDesc:
      "Copy special characters with one press: stars, hearts, arrows, check marks, circled numbers, Roman numerals, units, math and currency symbols, sorted by type.",
    howto: [
      "Choose a type to narrow the list, or <b>All</b> to see everything.",
      "Press a character to copy it, then paste it where you need it.",
      "To use several, keep pressing. They collect in the box at the top, and <b>Copy all</b> copies them together. You can also type in the box.",
      "Your last 20 characters are saved in this browser and shown first next time.",
    ],
    sections: [
      {
        h: "Typing symbols from the keyboard",
        html: `<ul>
<li><b>Windows</b>: press the Windows key + period (.) to open the emoji and symbol panel.</li>
<li><b>Windows with a Korean keyboard</b>: type a single consonant and press the Hanja key. ㅁ lists shapes and arrows, ㄹ units, ㅇ circled letters and numbers, and ㅈ Roman numerals.</li>
<li><b>Mac</b>: press Control + Command + Space.</li>
<li><b>Phones</b>: hold down some keys on the symbol keyboard to see related characters.</li>
</ul>`,
      },
      {
        h: "When a character looks different or shows as a box",
        html: `<p>These are text characters, not images, so their look depends on the reader's device and font. Some, such as ♥ and ☀, may appear as color emoji on phones.</p>
<p>A box (□) or question mark means the font does not have that character. In documents many people will open, common ones such as ● ■ → ① are safer.</p>`,
      },
      {
        h: "Where to be careful",
        html: `<ul>
<li><b>File names</b>: Windows does not allow \\ / : * ? " &lt; &gt; |</li>
<li><b>User names and passwords</b>: each service allows different characters. A password with symbols you cannot type may lock you out on another device.</li>
<li><b>Online forms</b>: check the preview, because some characters may not display or may count differently.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Where is the square meter sign (㎡)?", a: "Under <b>Units</b>, with ㎥, ㎝ and ℃. For just a small 2, use ² under <b>Superscript and subscript</b>." },
      { q: "Can I use these commercially?", a: "They are characters in Unicode, the worldwide text standard, so you do not need permission to use them. The design belongs to the font, so check the font's license for logos and print." },
      { q: "Will my recent characters appear on other devices?", a: "No. They are saved only in this browser and disappear if you clear its site data." },
    ],
  },
  "name-romanizer": {
    name: "Korean Name Romanizer",
    badge: "NAME",
    desc: "Hangul names to passport spelling",
    keywords: "korean name romanization hangul to english name converter passport spelling surname kim lee park revised romanization",
    title: "Korean Name Romanizer: Hangul to Passport Spelling",
    lead: "Convert a Korean name in Hangul to the letters used in passports",
    metaDesc:
      "Convert a Korean name from Hangul to the Roman letters used in Korean passports. Compare common surname spellings with the official romanization and choose each syllable.",
    howto: [
      "Enter the name in Hangul, family name first. Most two-syllable surnames are detected. If not, turn on <b>Two-syllable surname</b>.",
      "The top result is written as in a passport. The surname uses the most common spelling and the given name follows the official system.",
      "Under <b>Choose a spelling for each syllable</b>, press another spelling to change the result.",
      "Press a result to copy it.",
    ],
    sections: [
      {
        h: "How names are written in Korean passports",
        html: `<ul>
<li>The Hangul name in the family register is written <b>syllable by syllable</b> by sound, following the official romanization. For example, 김빛나 is KIM BITNA.</li>
<li>The given name is normally <b>written as one word</b> (GILDONG). A hyphen (GIL-DONG) or a space is also allowed.</li>
<li>If the Korean name sounds the same as a foreign name, the foreign spelling can be used, such as KIM ESTHER for 김에스더.</li>
</ul>
<p>With a space, the second syllable may be mistaken for a middle name abroad, so one word is safer.</p>`,
      },
      {
        h: "It is hard to change later",
        html: `<p>A new passport must keep the spelling of the old one unless there is a reason allowed by law. Before the first application, check:</p>
<ul>
<li>that family members spell the surname the same way</li>
<li>that it matches existing foreign documents, language test results and bank cards</li>
<li>that flight tickets use exactly the same spelling as the passport</li>
</ul>`,
      },
      {
        h: "Surnames often differ from the official system",
        html: `<p>By the official system, 김 is Gim, 이 is I and 박 is Bak, but most passports use other spellings. Some surnames have several common ones.</p>
<div style="overflow-x:auto"><table class="table"><thead><tr><th>Surname</th><th>Common</th><th>Official system</th></tr></thead><tbody>
<tr><td>김</td><td>KIM</td><td>GIM</td></tr>
<tr><td>이</td><td>LEE</td><td>I</td></tr>
<tr><td>박</td><td>PARK</td><td>BAK</td></tr>
<tr><td>최</td><td>CHOI</td><td>CHOE</td></tr>
<tr><td>정</td><td>JUNG, JEONG</td><td>JEONG</td></tr>
<tr><td>조</td><td>CHO, JO</td><td>JO</td></tr>
<tr><td>윤</td><td>YOON, YUN</td><td>YUN</td></tr>
<tr><td>유</td><td>YOO, YU, YOU</td><td>YU</td></tr>
<tr><td>임</td><td>LIM, IM</td><td>IM</td></tr>
</tbody></table></div>`,
      },
    ],
    faq: [
      { q: "Can I use this result for a passport?", a: "Use it as a reference. The office that accepts the application confirms the final spelling. See the <a href=\"https://www.passport.go.kr/home/kor/contents.do?menuPos=37\" target=\"_blank\" rel=\"noopener\">Ministry of Foreign Affairs passport site</a> (in Korean) for the rules." },
      { q: "Why does the spelling differ from the pronunciation?", a: "Sound changes between the syllables of a name are not written. 빛나 is pronounced [binna] but spelled BITNA." },
      { q: "Which part is the first name?", a: "Koreans write the family name first. For 홍길동, the first (given) name is GILDONG and the last name (surname) is HONG." },
    ],
  },
  "number-to-hangul": {
    name: "Number to Korean Amount",
    badge: "₩ 일",
    desc: "1,000,000 → 일금 일백만원정",
    keywords: "number to korean hangul amount in words won contract receipt hanja numerals korean money converter",
    title: "Number to Korean Words: Won Amounts for Contracts and Receipts",
    lead: "Turn a number into the Korean wording used on contracts and receipts",
    metaDesc:
      "Write won amounts in Korean words for contracts and receipts, such as 일금 일백만원정 for 1,000,000. Also gives Hanja, mixed and English versions to copy.",
    howto: [
      "Enter the amount in won. Commas are added for you.",
      "You can also add amounts with buttons such as <b>+1M</b>.",
      "Press the format you need to copy it.",
      "Turn on <b>Space every four digits</b> to make the Korean easier to read.",
    ],
    sections: [
      {
        h: "Why Korean contracts spell out amounts",
        html: `<p>Digits are easy to alter, so contracts, loan notes and receipts in Korea give the amount in words as well.</p>
<ul>
<li><b>일금</b> (<i>ilgeum</i>, "the sum of") goes before the amount and <b>원정</b> (<i>wonjeong</i>, "won exactly") after it, so nothing can be added at either end.</li>
<li>The words are written <b>without spaces</b>, so nothing can be inserted.</li>
<li>One million is written <b>일백만</b>, with 일 (one) in front, instead of the everyday 백만.</li>
</ul>
<p>Compare the words with the digits once more before you sign.</p>`,
      },
      {
        h: "Common amounts",
        html: `<div style="overflow-x:auto"><table class="table"><thead><tr><th>Number</th><th>Korean</th><th>Hanja</th></tr></thead><tbody>
<tr><td>₩100,000</td><td>일금 일십만원정</td><td>金 壹拾萬원整</td></tr>
<tr><td>₩500,000</td><td>일금 오십만원정</td><td>金 五拾萬원整</td></tr>
<tr><td>₩1,000,000</td><td>일금 일백만원정</td><td>金 壹百萬원整</td></tr>
<tr><td>₩5,500,000</td><td>일금 오백오십만원정</td><td>金 五百五拾萬원整</td></tr>
<tr><td>₩10,000,000</td><td>일금 일천만원정</td><td>金 壹千萬원整</td></tr>
<tr><td>₩100,000,000</td><td>일금 일억원정</td><td>金 壹億원整</td></tr>
</tbody></table></div>`,
      },
      {
        h: "Reading Korean numbers",
        html: `<p>Korean groups large numbers by four digits, not three: 만 is 10,000, 억 is 100 million and 조 is one trillion. So 12,345,678 is read as 1,234만 5,678. The <b>Easy to read</b> format shows this grouping.</p>
<p>In the Hanja version, 壹, 貳, 參 and 拾 replace the simple characters for 1, 2, 3 and 10, which are easy to alter.</p>`,
      },
    ],
    faq: [
      { q: "What is the difference between 원 and 원정?", a: "정 means that nothing follows the amount. 원 is enough in ordinary text, and 원정 is common on contracts and receipts." },
      { q: "Can I use it on a gift envelope?", a: "Yes. For weddings and funerals, people write the amount inside the envelope, such as 금 오만원정 for 50,000 won. Many now use digits only." },
      { q: "How large can the number be?", a: "Up to 20 digits. Decimals and negative numbers are not supported." },
    ],
  },
  age: {
    name: "Korean Age Calculator",
    badge: "Age",
    desc: "International age, Korean age, zodiac",
    keywords: "korean age international age man nai counting age year age zodiac birthday age calculator",
    title: "Korean Age Calculator: International Age, Korean Age and Zodiac",
    lead: "Enter a date of birth to see your international age, Korean age and zodiac animal",
    metaDesc:
      "Enter your date of birth to get your international age, year age and traditional Korean age, plus your zodiac animal and the days until your next birthday.",
    howto: [
      "Enter a date of birth.",
      "The reference date is today. Change it to find an age on another date, such as a contract or exam date.",
      "You will see the international age, year age, Korean age, zodiac animal and the days until the next birthday.",
    ],
    sections: [
      {
        h: "How international age is calculated",
        html: `<p>International age (<i>man-nai</i> in Korean) starts at 0 on the day you are born and goes up by one on each birthday. The formula is <b>reference year − birth year</b>, minus 1 if the birthday has not come yet that year.</p>
<p>For example, someone born on August 15, 2000 is 25 on August 14, 2026 and turns 26 on August 15.</p>
<p>People born on February 29 have no birthday in common years. Under the rule for calculating periods in Korea's Civil Act (Article 160), a year is complete at the end of February 28, so this calculator adds a year from March 1 in common years.</p>`,
      },
      {
        h: "International age, year age and Korean age",
        html: `<ul>
<li><b>International age</b>: based on your birthday. Since June 28, 2023, ages in Korean laws, contracts and official documents mean international age unless stated otherwise.</li>
<li><b>Year age</b>: current year − birth year. Everyone gains a year on January 1. Some Korean laws, such as the Military Service Act and the Youth Protection Act, still use it.</li>
<li><b>Korean age</b>: you are 1 at birth and gain a year every New Year. It equals year age plus 1 and is the age traditionally used in everyday conversation in Korea.</li>
</ul>
<p>If you are not sure which one applies, check the document or law in question.</p>`,
      },
      {
        h: "How the zodiac animal is decided",
        html: `<p>The animal follows a 12-year cycle: Rat, Ox, Tiger, Rabbit, Dragon, Snake, Horse, Sheep, Monkey, Rooster, Dog and Pig. This calculator uses the solar calendar year of birth. Traditionally the year changes at Lunar New Year or at <i>ipchun</i> (around February 4), so people born in January or early February are sometimes given the animal of the previous year.</p>`,
      },
    ],
    faq: [
      { q: "Which age should I use in Korea?", a: "Laws, contracts and official documents use international age unless they say otherwise. Year age applies where a law sets it, such as military service and the legal age for buying alcohol or tobacco." },
      { q: "Does my age change on my birthday itself?", a: "Yes. Your international age goes up at midnight at the start of your birthday." },
      { q: "Can I use a lunar birthday?", a: "This calculator uses the solar calendar. Convert a lunar birthday to the solar date for that year first." },
    ],
  },
  dday: {
    name: "D-Day Calculator",
    badge: "D",
    desc: "Count days until or since a date",
    keywords: "d-day countdown days until days since date calculator anniversary 100 days add days",
    title: "D-Day Calculator: Countdown, Days Since, Anniversaries, Add Days",
    lead: "Count the days to a date, the days since one, and find 100-day and yearly anniversaries",
    metaDesc:
      "Find out how many days are left until an exam or trip, or how many have passed since a start date. Also lists 100-day and yearly anniversaries and adds days to a date.",
    howto: [
      "On the <b>D-day</b> tab, enter a target date to see the countdown from today.",
      "On the <b>Anniversary</b> tab, enter a start date to see which day today is, along with dates such as day 100, day 200 and the first anniversary.",
      "On the <b>Add days</b> tab, find the date a number of days after (or before) another date.",
    ],
    sections: [
      {
        h: "How D-day is counted",
        html: `<p>D-day is the difference in days between today and the target date. The target date itself is <b>D-Day</b>, the day before is <b>D-1</b>, and the day after is <b>D+1</b>. Only dates are compared, so the result is the same all day long.</p>`,
      },
      {
        h: "Anniversaries count the first day as day 1",
        html: `<p>In Korea, couples celebrate their 100th day together and families celebrate a baby's 100th day. The starting day is normally counted as <b>day 1</b>, so day 100 falls 99 days after the start. For example, if you start on January 1, 2026, day 100 is April 10.</p>
<p>If you only need the difference between dates (such as 30 days after signing a contract), the start should count as day 0. Turn off <b>Count the start date as day 1</b> to use that method.</p>
<p>Yearly anniversaries use the same month and day. If the start date is February 29, common years show February 28.</p>`,
      },
      {
        h: "Legal deadlines may work differently",
        html: `<p>Under Korea's Civil Act, a period set in days generally does not include the first day, and a period that ends on a public holiday runs to the following day. Other countries have their own rules. For lawsuits, tax filings or contract deadlines, treat this calculator as a guide and check with the relevant authority.</p>`,
      },
    ],
    faq: [
      { q: "Is the target date D-0 or D-1?", a: "The target date is D-Day (D-0). The day before is D-1." },
      { q: "Is day 100 exactly 100 days after the start?", a: "Usually the start date counts as day 1, so day 100 is 99 days later. Turn off 'Count the start date as day 1' to count from 0." },
      { q: "Are my dates saved?", a: "No. Everything is calculated in your browser and is gone when you refresh or close the page." },
    ],
  },
  pyeong: {
    name: "Pyeong Converter",
    badge: "㎡",
    desc: "Convert ㎡ and Korean pyeong",
    keywords: "pyeong to square meters sqm to pyeong korean area unit apartment size pyung m2",
    title: "Pyeong Converter: ㎡ to Pyeong and Korean Apartment Sizes",
    lead: "Convert between square meters (㎡) and pyeong, the Korean unit of floor area",
    metaDesc:
      "Convert ㎡ to pyeong and back. 1 pyeong is about 3.3058 ㎡. Includes common Korean apartment sizes (59 ㎡, 84 ㎡) and the difference between exclusive and supply area.",
    howto: [
      "Enter the value you know in the ㎡ or pyeong box. The other box updates right away.",
      "The table below lists common sizes. Select a row to put its value in the box above.",
    ],
    sections: [
      {
        h: "How big is 1 pyeong?",
        html: `<p>One pyeong is a square with sides of 6 <i>ja</i> (1 ja = 10/33 m), which is <b>400/121 ㎡ ≈ 3.3058 ㎡</b> (about 35.6 square feet). In the other direction, 1 ㎡ is <b>0.3025 pyeong</b>.</p>
<ul>
<li>㎡ → pyeong: ㎡ × 0.3025 (or ÷ 3.3058)</li>
<li>pyeong → ㎡: pyeong × 3.3058</li>
</ul>
<p>For a quick estimate, multiply ㎡ by 0.3. An 84 ㎡ home is about 25 pyeong.</p>`,
      },
      {
        h: "Exclusive area, supply area and apartment types",
        html: `<p>A "34-pyeong" apartment in a Korean listing is not 34 pyeong inside.</p>
<ul>
<li><b>Exclusive area</b> (<i>jeonyong</i>): the space inside your front door that only your household uses. This is the figure on the property register and sales contract. Balconies are not included.</li>
<li><b>Shared residential area</b>: stairs, hallways and elevators shared with others in the building.</li>
<li><b>Supply area</b> (<i>gonggeup</i>): exclusive area plus shared residential area. The "pyeong type" people mention is usually the supply area converted to pyeong.</li>
</ul>
<p>That is why an apartment with 84 ㎡ of exclusive area (about 25.4 pyeong) is often called a 33- or 34-pyeong type. The share of common space varies by complex, so check the sales notice or building register for exact figures.</p>`,
      },
      {
        h: "Official documents use ㎡",
        html: `<p>Since July 2007, Korean law on units of measurement has required ㎡ instead of pyeong in official commerce, including property sales and advertising. Registers, contracts and sales notices are written in ㎡, but many people still think in pyeong.</p>`,
      },
    ],
    faq: [
      { q: "How many pyeong is 84 ㎡?", a: "84 × 0.3025 = about 25.41 pyeong. An apartment with 84 ㎡ of exclusive area is commonly called a 33- or 34-pyeong type, based on its supply area." },
      { q: "How many pyeong is a 20 ㎡ studio?", a: "About 6.05 pyeong." },
      { q: "Does an extended balcony count?", a: "No. A balcony is 'service area' and is not part of the exclusive area. Extending it does not change the exclusive area on paper." },
    ],
  },
  percent: {
    name: "Percentage Calculator",
    badge: "%",
    desc: "Discounts, changes and ratios",
    keywords: "percentage calculator percent discount percent change increase decrease ratio",
    title: "Percentage Calculator: Ratio, Discount and Percent Change",
    lead: "Work out percentages, sale prices and how much a value has changed",
    metaDesc:
      "Find B% of A, what percent A is of B, the percent change from A to B, and the price after a discount, all on one screen. Also explains percent vs percentage points.",
    howto: [
      "Find the calculation you need and fill in the blanks. The result appears as you type.",
      "You can use all four at the same time. Select a result to copy it.",
    ],
    sections: [
      {
        h: "Common percentage formulas",
        html: `<ul>
<li><b>B% of A</b> = A × B ÷ 100. Example: 15% of 50,000 = 7,500</li>
<li><b>A as a percent of B</b> = A ÷ B × 100. Example: 68 correct out of 80 = 85%</li>
<li><b>Percent change</b> = (new − old) ÷ old × 100. Example: 200 → 250 is a 25% increase</li>
<li><b>Sale price</b> = price × (1 − discount ÷ 100). Example: 30% off 39,000 = 27,300</li>
</ul>`,
      },
      {
        h: "Percent and percentage points are different",
        html: `<p>If an interest rate goes from 2% to 3%, it rose by 1 percentage point. As a percent change, that is (3 − 2) ÷ 2 × 100 = 50%. Use percentage points for the difference between two percentages, and percent for how much the value itself changed. Knowing this makes news about polls, unemployment and interest rates easier to read.</p>`,
      },
      {
        h: "What do two discounts add up to?",
        html: `<p>30% off followed by another 20% off is not 50% off. A 10,000 item drops to 7,000 and then to 5,600, so the real discount is 44%. Discounts multiply rather than add: (1 − 0.3) × (1 − 0.2) = 0.56.</p>
<p>In the same way, rising and falling by the same percent does not bring you back. 100 plus 50% is 150, and 150 minus 50% is 75.</p>`,
      },
    ],
    faq: [
      { q: "How many decimal places are shown?", a: "Up to four, with trailing zeros removed." },
      { q: "Do negative numbers work?", a: "Yes. If the value went down, the change is shown as a decrease." },
    ],
  },
  vat: {
    name: "Korean VAT Calculator",
    badge: "₩",
    desc: "Supply value, 10% VAT and total",
    keywords: "vat calculator korea value added tax 10% supply value total tax invoice net gross",
    title: "Korean VAT Calculator: Supply Value, 10% VAT and Total",
    lead: "Get the total from the supply value, or split a total into supply value and VAT",
    metaDesc:
      "Calculate Korea's 10% VAT in either direction: supply value to total, or a VAT-inclusive total to supply value and VAT. Choose how amounts below 1 won are rounded.",
    howto: [
      "Choose whether your amount is the <b>supply value</b> (VAT excluded) or the <b>total</b> (VAT included).",
      "Enter the amount to see the supply value, VAT and total together.",
      "Choose how to handle amounts below 1 won: round down, round to nearest or round up. The default is round down.",
    ],
    sections: [
      {
        h: "VAT formulas",
        html: `<p>The VAT rate for general taxpayers in Korea is 10%.</p>
<ul>
<li><b>If you know the supply value</b>: VAT = supply value × 0.1, total = supply value × 1.1</li>
<li><b>If you know the total</b>: supply value = total ÷ 1.1, VAT = total − supply value</li>
</ul>
<p>For example, a VAT-inclusive price of ₩110,000 has a supply value of ₩100,000 and VAT of ₩10,000. Multiplying the total by 0.1 (₩11,000) gives the wrong answer.</p>`,
      },
      {
        h: "What the terms mean",
        html: `<ul>
<li><b>Supply value</b> (<i>gonggeup-gaaek</i>): the price of the goods or service without VAT. It has its own field on Korean tax invoices.</li>
<li><b>VAT</b>: the tax added to the supply value. The seller collects it and pays it to the government.</li>
<li><b>Total</b>: supply value + VAT, the amount the customer actually pays.</li>
</ul>
<p>If a quote says "VAT excluded", the amount shown is the supply value and you will pay 10% more.</p>`,
      },
      {
        h: "Amounts below 1 won",
        html: `<p>Dividing a total by 1.1 often leaves a fraction of a won. On tax invoices, the fraction of the VAT is usually dropped and the supply value is set to the total minus VAT. Clients and accounting software may do this differently, so you can switch to rounding to nearest or up.</p>
<p>Simplified taxpayers calculate their tax differently, using a value-added rate for each industry. This calculator only covers amounts at the 10% rate. For the tax you need to report, check the National Tax Service's Hometax site.</p>`,
      },
    ],
    faq: [
      { q: "Can I just subtract 10% from the VAT-inclusive price?", a: "No. ₩110,000 minus 10% is ₩99,000, but the real supply value is 110,000 ÷ 1.1 = ₩100,000. Always divide by 1.1." },
      { q: "What about VAT-exempt items?", a: "Exempt items, such as unprocessed farm, livestock and fishery products, have no VAT, so you do not need this calculator for them." },
    ],
  },
  salary: {
    name: "Korean Take-Home Pay Calculator",
    badge: "Pay",
    desc: "Net pay after insurance and tax",
    keywords: "korea salary calculator take home pay net pay after tax income tax national pension health insurance annual salary 2027",
    title: "Korean Salary Calculator 2027: Take-Home Pay After Tax",
    lead: "Enter an annual salary or monthly pay to see what you receive after insurance and tax",
    metaDesc:
      "Estimate monthly take-home pay in Korea with 2027 rates for national pension, health and employment insurance, and income tax. Includes a net pay table by salary.",
    howto: [
      "Choose <b>Annual</b> or <b>Monthly</b> and enter the amount before tax.",
      "Enter tax-free pay, such as a meal allowance, in <b>Monthly tax-free pay</b>. It starts at 200,000 won. Change it to 0 if you have none.",
      "Choose the number of dependents including yourself, and how many of them are children aged 8 to 20.",
      "If your contract salary includes severance pay, turn on <b>Salary includes severance</b>. The salary is then divided by 13 instead of 12.",
    ],
    sections: [
      {
        h: "Monthly take-home pay by salary, 2027",
        html: `<p>Estimates in won, for 200,000 won of tax-free pay a month and one dependent (yourself).</p>
${salaryTable(["Annual salary", "Gross monthly", "Deductions", "Take-home"], (a) => `₩${(a / 1000000).toLocaleString("en-US")}M`)}`,
      },
      {
        h: "What is deducted (employee share, 2027)",
        html: `<ul>
<li><b>National pension, 5%</b>: up from 4.75% in 2026. It applies to monthly income up to 6.59 million won (through June 2027), so the contribution stops rising above that.</li>
<li><b>Health insurance, 3.595%</b>: unchanged from 2026.</li>
<li><b>Long-term care insurance</b>: 13.90% of the health insurance premium, up from 13.14%.</li>
<li><b>Employment insurance, 1.0%</b>: up from 0.9%, as approved by the Cabinet on December 29, 2026.</li>
<li><b>Income tax</b>: 100% of the amount in the National Tax Service's simplified withholding table (revised February 27, 2026).</li>
<li><b>Local income tax</b>: 10% of the income tax.</li>
</ul>
<p>Insurance and tax are charged on pay after the tax-free amount is taken out.</p>`,
      },
      {
        h: "Why your payslip may differ",
        html: `<ul>
<li>Pension and health insurance are based on the income your employer reported, which may not match this month's pay.</li>
<li>You can choose to have 80%, 100% or 120% of the table amount withheld. This calculator uses 100%.</li>
<li>Monthly income tax is a prepayment. It is settled in the year-end tax adjustment.</li>
<li>The 19% flat tax option for foreign workers, social security agreements, tax reductions and bonuses are not included.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Do I count myself as a dependent?", a: "Yes. Choose 1 if you are single, or 2 if you also support a spouse with no income." },
      { q: "What does \"severance included\" mean?", a: "The salary is split into 13 parts: 12 are paid as monthly wages and one is set aside as severance pay. Monthly pay is lower than at a company that pays severance separately." },
      { q: "How much of a meal allowance is tax-free?", a: "Up to 200,000 won a month, if your employer does not also provide meals. Check the meal allowance on your payslip." },
    ],
  },
  "holiday-pay": {
    name: "Weekly Holiday Pay and Wage Converter",
    badge: "₩/h",
    desc: "Juhyu pay, hourly ↔ monthly",
    keywords: "korea weekly holiday pay juhyu sudang minimum wage 2027 hourly to monthly wage part time 209 hours",
    title: "Korean Weekly Holiday Pay Calculator: Hourly to Monthly Wage",
    lead: "Get weekly holiday pay, weekly pay and monthly pay from your hourly wage and hours",
    metaDesc:
      "Calculate Korean weekly holiday pay (juhyu sudang), weekly pay and monthly pay from an hourly wage, or convert monthly pay to an hourly wage and check the minimum wage.",
    howto: [
      "Under <b>From hourly wage</b>, enter your wage and weekly hours, not counting breaks.",
      "If you are paid monthly, choose <b>Monthly to hourly</b> to see your hourly wage.",
      "<b>Use minimum wage</b> fills in this year's minimum. A message appears if your wage is below it.",
    ],
    sections: [
      {
        h: "Who gets weekly holiday pay and how it is calculated",
        html: `<p>If your contract is for <b>15 hours a week or more</b> and you worked every scheduled day that week, you are owed one extra day of pay. This includes part-time workers and workplaces with fewer than five employees.</p>
<ul>
<li><b>40 hours a week or more</b>: 8 hours × hourly wage</li>
<li><b>15 to under 40 hours</b>: (weekly hours ÷ 40) × 8 × hourly wage</li>
</ul>
<p>For example, 20 hours a week at 10,700 won gives 4 paid holiday hours, or 42,800 won.</p>`,
      },
      {
        h: "Why monthly pay uses 209 hours",
        html: `<p>For a 40-hour week, you are paid for 40 hours plus 8 holiday hours, or 48 hours. A month has about 4.345 weeks, and 48 × 4.345 is about 209. The 2027 minimum wage of 10,700 won × 209 hours is <b>2,236,300 won</b> a month.</p>
<p>For other schedules, this calculator rounds (weekly hours + holiday hours) × 365 ÷ 7 ÷ 12 to the nearest hour. Some employers round up or use actual working days, so the result may differ slightly.</p>`,
      },
      {
        h: "Minimum wage by year",
        html: `<table class="table"><thead><tr><th>Year</th><th style="text-align:right">Hourly</th><th style="text-align:right">Monthly (40 h/week)</th></tr></thead><tbody>
<tr><td>2027</td><td class="num">₩10,700</td><td class="num">₩2,236,300</td></tr>
<tr><td>2026</td><td class="num">₩10,320</td><td class="num">₩2,156,880</td></tr>
</tbody></table>
<p>Workers with a contract of a year or more can be paid 90% of the minimum wage for up to three months of probation. This does not apply to simple manual jobs.</p>`,
      },
    ],
    faq: [
      { q: "What if I worked more hours than agreed?", a: "Weekly holiday pay is based on the hours in your contract, not on extra hours. Going over 15 hours once because of overtime does not create it." },
      { q: "Do I lose it if I miss a day?", a: "Yes, for that week, if you are absent on a scheduled day. Arriving late or leaving early is not an absence." },
      { q: "What if my wage \"includes\" weekly holiday pay?", a: "The wage without holiday pay must still meet the minimum. For a 40-hour week in 2027, an all-inclusive wage should be at least 12,840 won (10,700 × 1.2)." },
    ],
  },
  severance: {
    name: "Korean Severance Pay Calculator",
    badge: "Exit",
    desc: "Severance pay and tax estimate",
    keywords: "korea severance pay calculator toejikgeum average wage ordinary wage retirement income tax quitting job",
    title: "Korean Severance Pay Calculator: Average Wage, Tax and Net",
    lead: "Enter your dates and pay to estimate your severance pay",
    metaDesc:
      "Estimate Korean severance pay from your start date, last working day and last three months of pay. Compares average and ordinary wages and estimates the tax.",
    howto: [
      "Choose your start date and the last day you will work.",
      "Enter your average monthly pay before tax for the last three months. If it varies, divide the three-month total by 3.",
      "Enter any bonuses and annual leave pay from the last year. Three twelfths of each is added to the average wage.",
      "Enter your base salary plus fixed monthly allowances as the <b>monthly ordinary wage</b> to compare it with the average wage and use the higher one.",
    ],
    sections: [
      {
        h: "The formula",
        html: `<p><b>Severance pay = average daily wage × 30 × (days employed ÷ 365)</b></p>
<p>The average daily wage is your pay for the last three months divided by the number of <b>calendar days</b> in that period (89 to 92), not working days. Three twelfths of a year's bonuses and annual leave pay is added. Payment for unused leave that you receive because you are leaving is not included.</p>`,
      },
      {
        h: "Why the ordinary wage matters",
        html: `<p>By law, if the average wage is lower than the ordinary wage, the ordinary wage must be used. Suppose your monthly pay of 3 million won is all ordinary wage and the three months have 92 days:</p>
<ul>
<li>Average daily wage: 9,000,000 ÷ 92 = about 97,826 won</li>
<li>Ordinary daily wage: 3,000,000 ÷ 209 hours × 8 hours = about 114,833 won</li>
</ul>
<p>Here the ordinary wage is higher, so it is used. Pay that changes every month, such as overtime, is not part of the ordinary wage.</p>`,
      },
      {
        h: "Who qualifies and when it is paid",
        html: `<ul>
<li>You qualify after one year of continuous service if you work 15 hours a week or more on average. Contract and part-time workers are included.</li>
<li>Your employer must pay within 14 days of the day you leave, unless you both agree to a later date.</li>
<li>With a defined contribution (DC) pension, you receive the contributions and investment returns, so the amount will differ.</li>
</ul>
<p>The tax is an estimate that applies the service-year and converted-pay deductions. If severance is paid into an IRP account, the tax is deferred until you withdraw it.</p>`,
      },
    ],
    faq: [
      { q: "Do I qualify if I work exactly one year?", a: "Yes. If you start on January 1, working through December 31 completes one year. Even one day less means no statutory severance pay." },
      { q: "Does probation count?", a: "Yes. If you moved from probation or an internship without a break, count from your first day." },
      { q: "What if I was on leave during the last three months?", a: "Some periods, such as parental leave or leave for a work injury, are left out of the average wage. This calculator does not handle that, so ask the Ministry of Employment and Labor (call 1350)." },
    ],
  },
  "annual-leave": {
    name: "Korean Annual Leave Calculator",
    badge: "Off",
    desc: "Leave days and unused leave pay",
    keywords: "korea annual leave calculator yeoncha paid leave days unused leave pay hire date fiscal year first year",
    title: "Korean Annual Leave Calculator: Days Earned and Unused Leave Pay",
    lead: "Enter your start date to see the leave you have earned and when more is due",
    metaDesc:
      "See how many annual leave days you have earned in Korea and when, by hire date or fiscal year, including monthly leave in the first year and pay for unused leave.",
    howto: [
      "Choose how your company grants leave. If you are not sure, keep <b>By hire date</b>.",
      "Enter your start date. The reference date is today, and you can change it to another day, such as your last day of employment.",
      "Check the table to see when each day was earned.",
      "To estimate pay for unused leave, enter your monthly ordinary wage and the days left.",
    ],
    sections: [
      {
        h: "How annual leave is earned",
        html: `<ul>
<li><b>First year</b>: 1 day for each full month without absence, up to 11 days.</li>
<li><b>After one year</b>: 15 days if you worked at least 80% of the year.</li>
<li><b>Three years or more</b>: 1 more day every two years, up to 25. You get 16 days after three years and 17 after five.</li>
</ul>
<p>These rules in the Labor Standards Act apply to workplaces with <b>five or more</b> employees, and not to contracts under 15 hours a week.</p>`,
      },
      {
        h: "365 days and 366 days",
        html: `<p>Leave is earned on the <b>day after</b> the period is completed. If you work exactly one year and leave, you have earned at most 11 days. If you are still employed on day 366, another 15 days are added, for up to 26. The Ministry of Employment and Labor has used this rule since December 2021, following a Supreme Court ruling.</p>
<p>To see your leave when you quit, set the reference date to your last day of employment.</p>`,
      },
      {
        h: "Hire date or fiscal year",
        html: `<p>The law counts from each employee's hire date, but many companies grant leave to everyone on January 1. On the first January 1 after you join, you get a share of the 15 days for the days you worked in the first year. This calculator rounds that up to one decimal place. Some companies round up to half or full days.</p>
<p>If the fiscal-year method gave you fewer days than the hire-date method, you can claim the difference when you leave. Compare the totals under both options.</p>`,
      },
    ],
    faq: [
      { q: "How is unused leave paid?", a: "Usually as ordinary daily wage × days left. For a 40-hour week, the ordinary daily wage is the monthly ordinary wage ÷ 209 × 8. Company rules may use the average wage instead." },
      { q: "Is all unused leave paid out?", a: "In principle, yes. But if the employer followed the legal procedure to urge you to use your leave and you did not, it does not have to pay." },
      { q: "Does parental leave count as attendance?", a: "Yes. Parental leave, maternity leave and time off for a work injury or illness count as days worked when the attendance rate is calculated." },
    ],
  },
  "military-discharge": {
    name: "Korean Military Discharge Calculator",
    badge: "ETS",
    desc: "Discharge date, progress, ranks",
    keywords: "korean military service discharge date calculator army navy air force marine enlistment jeonyeok kpop idol days left",
    title: "Korean Military Discharge Date Calculator: Days Left and Ranks",
    lead: "Enter an enlistment date to see the discharge date, days left and progress",
    metaDesc:
      "Calculate a Korean military discharge date from the enlistment date and branch. See days left, service progress and estimated promotion dates.",
    howto: [
      "Enter the enlistment date, or the call-up date for social service.",
      "Choose the type of service. If it is not listed, choose <b>Custom</b> and enter the months.",
      "If service was extended, for example by disciplinary training, enter the <b>extra days</b>.",
      "The dates are saved in this browser, so the result is ready next time.",
    ],
    sections: [
      {
        h: "Length of service",
        html: `<div style="overflow-x:auto"><table class="table"><thead><tr><th>Type</th><th>Length</th></tr></thead><tbody>
<tr><td>Army, Marine Corps, full-time reserve</td><td>18 months</td></tr>
<tr><td>Navy</td><td>20 months</td></tr>
<tr><td>Air Force</td><td>21 months</td></tr>
<tr><td>Social service</td><td>21 months</td></tr>
<tr><td>Industrial technical personnel</td><td>34 months (active duty), 23 months (supplementary)</td></tr>
<tr><td>Technical research personnel</td><td>36 months</td></tr>
</tbody></table></div>
<p>The discharge date is <b>one day before</b> the date you get by adding the months. Someone who joins the Army on October 14, 2026 is discharged on April 13, 2028. Basic training is included.</p>`,
      },
      {
        h: "How promotion dates are estimated",
        html: `<p>The minimum time before promotion is 2 months as a private, 6 as a private first class and 6 as a corporal. Promotions take effect on the first of a month, and months are usually counted from the first of the month after enlistment.</p>
<p>For enlistment on October 14, 2026, that means private first class on January 1, 2027, corporal on July 1 and sergeant on January 1, 2028.</p>
<p>Promotion is not automatic: there is a review, and it can come early or late. Someone who enlists on the first of a month may be promoted a month earlier.</p>`,
      },
      {
        h: "When the real date differs",
        html: `<ul>
<li>Days of disciplinary training or absence without leave do not count, so discharge is later.</li>
<li>Using saved leave at the end means leaving the base earlier, but the discharge date stays the same.</li>
<li>The government can change the length of service. The unit or the Military Manpower Administration confirms the final date.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Which option is right for KATUSA?", a: "KATUSA soldiers serve 18 months like the rest of the Army, so choose the first option." },
      { q: "How is progress calculated?", a: "The enlistment date is day 1. Days served so far are divided by total days. The figure is rounded down so it does not show 100% too early." },
      { q: "Can I save more than one person?", a: "Only one. Entering someone else's dates replaces the saved ones." },
    ],
  },
  pregnancy: {
    name: "Pregnancy Week and Due Date Calculator",
    badge: "Due",
    desc: "Current week, due date, test dates",
    keywords: "pregnancy calculator due date weeks pregnant last period ivf embryo transfer gestational age trimester",
    title: "Pregnancy Week Calculator: Due Date and Test Dates",
    lead: "Find out how many weeks pregnant you are from your last period or due date",
    metaDesc:
      "Calculate pregnancy weeks and a due date from your last period, a due date from your clinic, or an embryo transfer date, with date ranges for common prenatal tests.",
    howto: [
      "Choose the date you know: <b>Last period</b>, <b>Due date</b> or <b>Embryo transfer</b>. If your clinic gave you a due date, that is the most accurate option.",
      "Enter the date. For your last period, use the day it <b>started</b>.",
      "Change the cycle length if yours is not 28 days.",
      "Change the reference date to see the week on another day, such as an appointment or trip.",
    ],
    sections: [
      {
        h: "How weeks and the due date are calculated",
        html: `<ul>
<li><b>Last period</b>: the due date is 280 days (40 weeks) after the first day. It moves later for cycles longer than 28 days and earlier for shorter ones.</li>
<li><b>Embryo transfer</b>: 261 days after transfer for a day-5 embryo, or 263 days for a day-3 embryo.</li>
<li><b>Due date</b>: the current week is found by counting back 280 days.</li>
</ul>
<p>Weeks are counted from the last period, about two weeks before conception. That is why many people are already 4 to 5 weeks along when they find out. In Korea, a month of pregnancy means four weeks.</p>`,
      },
      {
        h: "Why your due date may change",
        html: `<p>If your cycle is irregular or you ovulated late, the week based on your last period may be off. Clinics measure the baby by ultrasound in early pregnancy to set or correct the due date. If you have a date from your clinic, use the <b>Due date</b> option.</p>
<p>A due date marks 40 weeks, not the exact day of birth. Many babies are born between 37 weeks and just before 42 weeks.</p>`,
      },
      {
        h: "What to plan for in Korea",
        html: `<ul>
<li><b>Tests</b>: the nuchal translucency scan is usually done from 11 weeks to 13 weeks 6 days, the detailed ultrasound at 20 to 24 weeks and the gestational diabetes test at 24 to 28 weeks. Timing varies by clinic and health.</li>
<li><b>Shorter working hours</b>: employees can ask for up to two fewer hours a day without a pay cut within the first 12 weeks and after 32 weeks.</li>
<li><b>Maternity leave</b>: 90 days, with at least 45 after the birth. For twins or more, it is 120 days with at least 60 after the birth.</li>
</ul>
<p>Contact a doctor right away, whatever the week, if you have bleeding, severe abdominal pain or feel the baby moving less.</p>`,
      },
    ],
    faq: [
      { q: "Is 12 weeks 3 days the 13th week?", a: "Yes. You have completed 12 weeks and are 3 days into the 13th. Clinics usually say completed weeks, as in \"12 weeks 3 days\"." },
      { q: "What if I do not remember my last period?", a: "Have the week checked by ultrasound, then enter the date you are given under <b>Due date</b>." },
      { q: "Are my dates saved?", a: "No. Everything is calculated in your browser and is gone when you close the page." },
    ],
  },
  gpa: {
    name: "Korean GPA Converter",
    badge: "GPA",
    desc: "4.5 ↔ 4.3 ↔ 4.0 ↔ 100 points",
    keywords: "gpa converter korea 4.5 scale 4.3 scale 4.0 scale percentage convert korean gpa university transcript",
    title: "Korean GPA Converter: 4.5, 4.3 and 4.0 Scales to 100 Points",
    lead: "Convert a GPA between Korean scales, the 4.0 scale and 100 points",
    metaDesc:
      "Convert a Korean GPA between the 4.5, 4.3 and 4.0 scales and a 100-point score. Compare the simple ratio method with matching by letter grade.",
    howto: [
      "Check your transcript and choose the maximum of your GPA scale.",
      "Enter your average GPA to see it on the other scales.",
      "Choose <b>By ratio</b> or <b>By grade</b> to match the instructions you were given. If there are none, see the notes below.",
      "Press a score to copy it.",
    ],
    sections: [
      {
        h: "By ratio or by grade",
        html: `<ul>
<li><b>By ratio</b>: your GPA ÷ its maximum × the new maximum. It is simple and common on Korean job applications.</li>
<li><b>By grade</b>: A0 is matched with A0, B+ with B+ and so on. For 100 points, a GPA on the 4.5 scale is multiplied by 10 and 55 is added (4.5 → 100, 4.0 → 95). Some Korean universities use tables like this.</li>
</ul>
<p>The two methods give different results for a GPA on the 4.5 scale:</p>
<div style="overflow-x:auto"><table class="table"><thead><tr><th>4.5 scale</th><th style="text-align:right">4.3 (ratio)</th><th style="text-align:right">4.3 (grade)</th><th style="text-align:right">100 (ratio)</th><th style="text-align:right">100 (grade)</th></tr></thead><tbody>
<tr><td>4.3</td><td class="num">4.11</td><td class="num">4.18</td><td class="num">95.56</td><td class="num">98</td></tr>
<tr><td>4.0</td><td class="num">3.82</td><td class="num">4.00</td><td class="num">88.89</td><td class="num">95</td></tr>
<tr><td>3.8</td><td class="num">3.63</td><td class="num">3.72</td><td class="num">84.44</td><td class="num">93</td></tr>
<tr><td>3.5</td><td class="num">3.34</td><td class="num">3.30</td><td class="num">77.78</td><td class="num">90</td></tr>
<tr><td>3.0</td><td class="num">2.87</td><td class="num">3.00</td><td class="num">66.67</td><td class="num">85</td></tr>
</tbody></table></div>`,
      },
      {
        h: "Which score should I use?",
        html: `<p>No single official conversion is shared by all Korean universities and employers. Check in this order:</p>
<ol>
<li><b>Instructions from the school or employer</b>: if they give a method, follow it.</li>
<li><b>A field for the scale</b>: if you can choose the maximum, enter the GPA and scale on your transcript without converting.</li>
<li><b>Your university's own conversion</b>: use the percentage on your transcript or your university's table if there is one.</li>
<li>If none of these apply, use the ratio method and ask the recruiter if you are unsure.</li>
</ol>
<p>Your GPA may be checked against your transcript later, so use a score you can explain.</p>`,
      },
    ],
    faq: [
      { q: "Is a 100-point score the same as a percentile?", a: "No. The 100-point score is your GPA on a different scale, while a percentile shows your position among all students. Korean forms sometimes use the word for percentile to mean the converted score, so check the instructions." },
      { q: "Can I round my GPA?", a: "Follow the instructions you were given. This converter rounds to two decimal places." },
      { q: "Can I use this for a university abroad?", a: "Only as a reference. Many universities ask for your original GPA and scale, convert grades course by course, or require an evaluation from a service such as WES." },
    ],
  },
  loan: {
    name: "Loan Interest Calculator",
    badge: "Loan",
    desc: "Payments, total interest, schedule",
    keywords: "loan calculator interest monthly payment mortgage amortization schedule equal principal interest only korea",
    title: "Loan Calculator: Monthly Payment, Total Interest and Schedule",
    lead: "Enter an amount, interest rate and term to see your payments and total interest",
    metaDesc:
      "Calculate monthly loan payments and total interest. Compare equal payments, equal principal and interest-only loans, add an interest-only period and view the schedule.",
    howto: [
      "Choose a repayment type. If you have not decided, pick any: all three are compared below the result.",
      "Enter the loan amount in won, the yearly interest rate and the term in months, or use a term button.",
      "If you pay only interest at first, enter that <b>interest-only period</b>. It counts as part of the term.",
      "Check the <b>payment schedule</b> for the principal, interest and balance each month.",
    ],
    sections: [
      {
        h: "Three ways to repay",
        html: `<ul>
<li><b>Equal payments</b>: you pay the same amount every month. Interest makes up more of it at first, principal more of it later.</li>
<li><b>Equal principal</b>: you repay the same principal each month plus interest. Payments start higher and fall, and total interest is the lowest.</li>
<li><b>Interest only</b>: you pay interest each month and all the principal at the end. Monthly payments are low, but total interest is the highest.</li>
</ul>
<p>For 100 million won at 4% a year over 10 years (120 months):</p>
<div style="overflow-x:auto"><table class="table"><thead><tr><th>Repayment</th><th style="text-align:right">First month</th><th style="text-align:right">Total interest</th></tr></thead><tbody>
<tr><td>Equal payments</td><td class="num">about ₩1.01M</td><td class="num">about ₩21.49M</td></tr>
<tr><td>Equal principal</td><td class="num">about ₩1.17M</td><td class="num">about ₩20.17M</td></tr>
<tr><td>Interest only</td><td class="num">about ₩0.33M</td><td class="num">about ₩40.00M</td></tr>
</tbody></table></div>`,
      },
      {
        h: "Formulas",
        html: `<ul>
<li><b>Monthly interest</b> = balance × yearly rate ÷ 12</li>
<li><b>Equal payment</b> = loan × r × (1 + r)<sup>n</sup> ÷ ((1 + r)<sup>n</sup> − 1)<br>r is the monthly rate (yearly rate ÷ 12) and n is the number of months in which you repay principal.</li>
<li><b>Equal principal per month</b> = loan ÷ n</li>
</ul>
<p>Fractions of a won in the interest are dropped, and the last payment clears the balance. Banks may charge interest by the actual number of days, so amounts can differ slightly.</p>`,
      },
      {
        h: "What else to compare",
        html: `<ul>
<li><b>Rate type</b>: with a variable rate, your payment changes. Try a rate 1 to 2 percentage points higher to see what you would pay if rates rise.</li>
<li><b>Early repayment fee</b>: a charge for paying the loan off early. In Korea it usually ends three years after you borrow.</li>
<li><b>Other costs</b>: stamp duty, guarantee fees and similar costs are not included.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Does an interest-only period cost more?", a: "Yes. The principal does not go down during that time, so total interest rises. Payments afterward are also higher because the principal is repaid over fewer months." },
      { q: "Which type is best at the same rate?", a: "Equal principal has the lowest total interest. Its first payments are the highest, so check that you can afford them." },
      { q: "Which one fits a jeonse loan?", a: "Choose interest only if you pay interest monthly and repay the principal at the end. Some jeonse loans repay principal over time, so check your contract." },
    ],
  },
  savings: {
    name: "Savings and Deposit Interest Calculator",
    badge: "Save",
    desc: "Interest after tax and final amount",
    keywords: "savings calculator korea installment savings jeokgeum deposit yegeum interest simple compound tax 15.4% maturity",
    title: "Korean Savings Calculator: Interest After Tax at Maturity",
    lead: "See the interest after tax and the amount you receive at maturity",
    metaDesc:
      "Calculate what a Korean installment savings account or time deposit pays at maturity, with simple or monthly compound interest and 15.4% tax or tax-free options.",
    howto: [
      "Choose <b>Installment savings</b> if you pay in every month, or <b>Time deposit</b> if you put in one amount.",
      "Enter the amount in won, the yearly interest rate and the term in months. Add any bonus rate you will get.",
      "Choose how interest is calculated. Most Korean products use simple interest unless they say monthly compound.",
      "Change the tax option if the product is tax-free or has a different rate.",
    ],
    sections: [
      {
        h: "Why installment savings pay less than you expect",
        html: `<p>The yearly rate applies to money kept for <b>a full year</b>. Your first deposit earns 12 months of interest, but your last earns only one.</p>
<p>Compare 500,000 won a month for 12 months with 6 million won deposited at the start, both at 4% simple interest:</p>
<div style="overflow-x:auto"><table class="table"><thead><tr><th>Product</th><th style="text-align:right">Before tax</th><th style="text-align:right">After tax</th></tr></thead><tbody>
<tr><td>Installment savings</td><td class="num">₩130,000</td><td class="num">₩109,980</td></tr>
<tr><td>Time deposit</td><td class="num">₩240,000</td><td class="num">₩203,040</td></tr>
</tbody></table></div>
<p>A one-year installment account earns a little over half the interest of a deposit at the same rate. If you already have the money, a deposit can be better even when its rate looks lower.</p>`,
      },
      {
        h: "Formulas",
        html: `<ul>
<li><b>Installment, simple</b>: monthly deposit × yearly rate ÷ 12 × n(n + 1) ÷ 2, where n is the number of months</li>
<li><b>Deposit, simple</b>: amount × yearly rate × months ÷ 12</li>
<li><b>Monthly compound</b>: each month's interest is added to the balance before the next month's is calculated.</li>
</ul>
<p>Over a short term the difference is small. For 6 million won at 4% for one year, it is about 4,400 won before tax.</p>`,
      },
      {
        h: "Tax on interest",
        html: `<p>Banks in Korea withhold <b>15.4%</b> of the interest: 14% income tax and 1.4% local income tax. The principal is not taxed.</p>
<p>Tax-free savings for eligible people and deposits at mutual finance cooperatives have different rates. Conditions can change, so check with the institution and enter the rate under <b>Custom</b>. If your interest and dividends total more than 20 million won a year, comprehensive taxation may apply. Non-residents may be taxed at a different rate.</p>`,
      },
    ],
    faq: [
      { q: "What if I close the account early?", a: "A much lower early-termination rate applies. It depends on the product and how long you kept it, so check the terms." },
      { q: "Should I include bonus rates?", a: "Add them if you are sure you will meet every condition. Otherwise, start with the base rate." },
      { q: "Why is the bank's figure slightly different?", a: "Banks often count the exact days from each deposit to maturity. This calculator works in whole months." },
    ],
  },
  "image-compress": {
    name: "Image Compressor",
    badge: "↓",
    desc: "Smaller files, good quality",
    keywords: "compress image reduce photo size jpg png webp shrink file size upload limit",
    title: "Image Compressor: Reduce JPG, PNG and WebP File Size",
    lead: "Shrink photos that are over an upload limit, right in your browser",
    metaDesc:
      "Compress JPG, PNG and WebP photos in your browser without uploading them. Set the quality and maximum width, shrink several at once and see how much you saved.",
    howto: [
      "Press <b>Choose photos</b> or drag photos in. You can add several at once.",
      "Choose the format, quality and maximum width. Photos are compressed again when you change a setting.",
      "Check the new sizes, then press <b>Save</b> on each photo or <b>Save all</b>.",
    ],
    sections: [
      {
        h: "What reduces file size the most",
        html: `<p>File size depends mainly on the <b>number of pixels</b> and the <b>compression quality</b>. Photos from recent phones are often more than 4,000 pixels wide, while 1,600 to 2,000 pixels looks sharp enough on websites and in messengers. Reducing the maximum width saves a lot without lowering the quality much.</p>
<p>At around 80% quality, the difference is often hard to see. Below 60%, blotches start to appear in even areas such as sky and skin.</p>`,
      },
      {
        h: "JPG, PNG or WebP?",
        html: `<ul>
<li><b>JPG</b>: good for photos and opens almost everywhere. Transparent areas become white.</li>
<li><b>WebP</b>: often smaller than JPG at the same quality, and supports transparency. Some older programs and sites do not accept it.</li>
<li><b>PNG</b>: lossless, so the quality setting does not apply. Photos can even get larger as PNG. It suits screenshots with text and logos.</li>
</ul>`,
      },
      {
        h: "Your photos are not uploaded",
        html: `<p>This tool saves photos again on your own device using the browser's canvas feature. Nothing is sent over the internet, so it is safe for photos of personal documents too. Metadata (EXIF) such as location and device details is removed along the way.</p>`,
      },
    ],
    faq: [
      { q: "The file got bigger after compressing.", a: "This can happen when the photo was already well compressed or when you save as PNG. If the original is already the smaller one, the tool says so and saves the original." },
      { q: "Do iPhone HEIC photos work?", a: "Only in browsers that can open HEIC, such as Safari. Otherwise, choose Most Compatible under Settings > Camera > Formats on your iPhone to take photos as JPG." },
      { q: "How many photos can I add at once?", a: "There is no fixed limit, but photos use your device's memory. Batches of about 20 are more reliable." },
    ],
  },
  "image-resize": {
    name: "Image Resizer",
    badge: "⤢",
    desc: "Set width and height in pixels",
    keywords: "resize image change photo size pixels resolution width height scale",
    title: "Image Resizer: Change Photo Width and Height in Pixels",
    lead: "Change a photo's width and height to the size you need",
    metaDesc:
      "Resize a photo by pixels or percentage and save it. Keep the aspect ratio and choose the output format. Photos are never sent to a server.",
    howto: [
      "Press <b>Choose photo</b> or drag a photo in.",
      "Enter a width or height, or press 75%, 50% or 25%. With <b>Keep aspect ratio</b> on, the other side adjusts by itself.",
      "Check the preview and press <b>Save</b>.",
    ],
    sections: [
      {
        h: "Why the aspect ratio matters",
        html: `<p>If you change the width and height by different amounts, the photo looks stretched or squashed. If you need a specific size such as 1080 × 1080 and the original has a different ratio, crop it to that ratio before resizing.</p>`,
      },
      {
        h: "Common image sizes",
        html: `<ul>
<li><b>Instagram square post</b>: 1080 × 1080 pixels</li>
<li><b>Instagram portrait post</b>: 1080 × 1350 pixels (4:5)</li>
<li><b>YouTube thumbnail</b>: 1280 × 720 pixels (16:9)</li>
<li><b>Full HD screen</b>: 1920 × 1080 pixels</li>
</ul>
<p>Recommended sizes can change, so check each service's guide before uploading.</p>`,
      },
      {
        h: "What happens when you enlarge a small photo?",
        html: `<p>Enlarging fills in missing pixels with nearby colors, so the photo gets blurry rather than sharper. If quality matters, stay at or below the original size. Print resolution (DPI) depends on the pixel count and the printed size, so ask the print shop how many pixels it needs.</p>`,
      },
    ],
    faq: [
      { q: "Does the file size get smaller too?", a: "Usually, because there are fewer pixels. To reduce it further, lower the quality in the Image Compressor." },
      { q: "Is my photo uploaded?", a: "No. All conversion happens in the browser on your device." },
    ],
  },
  "pdf-merge": {
    name: "Merge PDF",
    badge: "+",
    desc: "Combine PDFs into one file",
    keywords: "merge pdf combine pdf join pdf files pdf merger",
    title: "Merge PDF: Combine PDF Files Without Uploading",
    lead: "Join several PDFs into one file, in the order you choose",
    metaDesc:
      "Combine several PDF files into one in any order. No sign-up and no installation. Your files are merged in your browser and never uploaded.",
    howto: [
      "Press <b>Choose PDFs</b> or drag files in. You can add several at once or add more later.",
      "Use <b>↑ ↓</b> to change the order. Files are joined from top to bottom. Press <b>✕</b> to remove one.",
      "Press <b>Merge PDFs</b> to save the combined file.",
    ],
    sections: [
      {
        h: "What stays the same and what changes",
        html: `<ul>
<li><b>Stays the same</b>: text, images, page size and orientation. Nothing is compressed again, so quality is unchanged and text can still be selected and searched.</li>
<li><b>May be lost or changed</b>: bookmarks, form fields and digital signatures. A signature can no longer be verified once the file changes, so submit signed documents as they are.</li>
</ul>
<p>You can mix portrait and landscape pages or different paper sizes. Each page keeps its own size.</p>`,
      },
      {
        h: "Putting documents together for submission",
        html: `<p>Merge the files in the order the instructions ask for, then open the result and check the page count and order. Turn photos of documents into PDF first with <a href="/en/pdf/image-to-pdf/">Image to PDF</a>. If the result is over an upload limit, try <a href="/en/pdf/pdf-compress/">Compress PDF</a>.</p>`,
      },
    ],
    faq: [
      { q: "Are my files uploaded?", a: "No. Files are read and merged in your browser. Nothing is kept after you close the page." },
      { q: "How many files can I merge?", a: "There is no fixed limit. Files use your device's memory, so a total of several hundred MB may be slow or fail." },
      { q: "Can I merge password-protected PDFs?", a: "No. Remove the password or editing restriction first, then add the unlocked file." },
    ],
  },
  "pdf-split": {
    name: "Split PDF",
    badge: "÷",
    desc: "Extract pages or split a file",
    keywords: "split pdf extract pages from pdf separate pdf pages delete pages",
    title: "Split PDF: Extract Pages or Separate a PDF",
    lead: "Take out the pages you need or split a PDF into several files",
    metaDesc:
      "Extract selected pages from a PDF, split it by ranges or save every page separately. Choose pages from a preview. Files are never uploaded.",
    howto: [
      "Add a PDF and wait for the page previews.",
      "Choose how to split it. With <b>Extract pages</b>, press the pages you want or type their numbers.",
      "Press <b>Split PDF</b>. If there are several files, they are saved together as a ZIP.",
    ],
    sections: [
      {
        h: "Three ways to split",
        html: `<ul>
<li><b>Extract pages</b>: puts the pages you choose into one PDF, in the order you type them. <code>5, 1-3</code> puts page 5 first.</li>
<li><b>Split by range</b>: makes one file for each range separated by a comma. <code>1-3, 4-10</code> makes 2 files.</li>
<li><b>Every page</b>: saves each page as its own file.</li>
</ul>
<p>Leave out the last number, as in <code>8-</code>, to go to the end.</p>`,
      },
      {
        h: "Removing pages you don't need",
        html: `<p>Choose the pages to keep. To remove page 4 from a 10-page document, type <code>1-3, 5-10</code> under <b>Extract pages</b>. Your original file is not changed.</p>
<p>Page numbers here are <b>counted from the first page of the file</b>. They may differ from printed numbers if the document has a cover or contents page, so check the numbers under the previews.</p>`,
      },
    ],
    faq: [
      { q: "Does splitting reduce quality?", a: "No. Pages are copied as they are, so text and images look the same." },
      { q: "Why is a single page still a large file?", a: "That page may contain a large image or fonts. Try <a href=\"/en/pdf/pdf-compress/\">Compress PDF</a> to shrink the images." },
      { q: "How do I open the ZIP file?", a: "Double-click it on Windows or Mac. On a phone, open it in the built-in Files app to extract it." },
    ],
  },
  "pdf-to-image": {
    name: "PDF to Image",
    badge: "JPG",
    desc: "Turn PDF pages into JPG or PNG",
    keywords: "pdf to jpg pdf to png convert pdf to image pdf to picture",
    title: "PDF to Image: Convert PDF Pages to JPG or PNG",
    lead: "Convert each page of a PDF into a JPG or PNG image",
    metaDesc:
      "Convert PDF pages to JPG or PNG images. Choose the resolution and pages, then save them one by one or as a ZIP. Files are never uploaded.",
    howto: [
      "Add the PDF you want to convert.",
      "Choose the format and resolution. If you only need some pages, type them like <code>1-3, 5</code>.",
      "Press <b>Convert to images</b>, then press an image to save it or <b>Save all</b> for a ZIP.",
    ],
    sections: [
      {
        h: "Choosing a resolution",
        html: `<p>An A4 page becomes about this size:</p>
<ul>
<li><b>96 dpi</b>: about 794×1123 pixels, for messengers and quick viewing</li>
<li><b>150 dpi</b>: about 1240×1754 pixels, for posting online or zooming in on text</li>
<li><b>300 dpi</b>: about 2480×3508 pixels, for printing again or very small text. Files are large.</li>
</ul>
<p>If a picture inside the PDF is blurry to begin with, a higher resolution will not make it sharper.</p>`,
      },
      {
        h: "JPG or PNG?",
        html: `<p><b>JPG</b> is smaller for pages with many photos. <b>PNG</b> is cleaner for text, tables and drawings with sharp lines. Text in an image cannot be selected or searched, so keep the original PDF as well.</p>`,
      },
    ],
    faq: [
      { q: "Some letters appear as boxes or look different.", a: "The PDF does not include its fonts, so similar ones are used instead. Save the PDF again with fonts embedded in the program that created it." },
      { q: "Can I extract only the photos inside a PDF?", a: "No. This tool turns each whole page into one image." },
      { q: "Does it work with long PDFs?", a: "Yes, but dozens of pages at 300 dpi use a lot of memory. On a phone, convert them in smaller page ranges." },
    ],
  },
  "image-to-pdf": {
    name: "Image to PDF",
    badge: "PDF",
    desc: "Put photos into one PDF",
    keywords: "image to pdf jpg to pdf png to pdf photos to pdf pictures to pdf",
    title: "Image to PDF: Turn JPG and PNG Photos into a PDF",
    lead: "Combine photos into one PDF, in the order you choose",
    metaDesc:
      "Turn JPG and PNG photos into one PDF in any order. Choose A4 or fit to photo, and set the margins. Photos are never uploaded.",
    howto: [
      "Press <b>Choose photos</b> or drag photos in. You can also paste a screenshot with Ctrl + V.",
      "Use <b>↑ ↓</b> to set the order, then choose the paper size, orientation and margins. Each photo becomes one page.",
      "Press <b>Create PDF</b> to save the file.",
    ],
    sections: [
      {
        h: "Choosing a paper size",
        html: `<ul>
<li><b>A4</b>: best for submitting or printing documents. Photos are centered inside the margins and never cropped.</li>
<li><b>Fit to photo</b>: the page has the same shape as the photo, so there is no empty space. Best for viewing on a screen.</li>
</ul>`,
      },
      {
        h: "Photographing documents",
        html: `<ul>
<li>Use good light without shadows and hold the camera level, directly above the paper.</li>
<li>If a lot of the desk is visible, crop the photo on your phone first.</li>
<li>Phone photos are often several MB each, so the PDF can be large. Shrink them first with the <a href="/en/image/image-compress/">Image Compressor</a>, or put the finished PDF through <a href="/en/pdf/pdf-compress/">Compress PDF</a>.</li>
</ul>
<p>Location and device details (EXIF) in your photos are not included in the PDF.</p>`,
      },
    ],
    faq: [
      { q: "Does the photo quality drop?", a: "Ordinary JPG and PNG files are added without being compressed again. Photos with rotation data or a color profile, such as phone photos, and WebP files are converted to high-quality JPG." },
      { q: "Can I select the text in the PDF?", a: "No. Text in a photo is part of the picture. This tool does not recognize text (OCR)." },
      { q: "Do iPhone HEIC photos work?", a: "Only in browsers that can open HEIC, such as Safari. Otherwise, choose Most Compatible under Settings > Camera > Formats on your iPhone to take photos as JPG." },
    ],
  },
  "pdf-compress": {
    name: "Compress PDF",
    badge: "↓",
    desc: "Smaller images, same text",
    keywords: "compress pdf reduce pdf size shrink pdf smaller pdf file size",
    title: "Compress PDF: Reduce PDF File Size Without Uploading",
    lead: "Shrink the images in a PDF to get under an upload limit",
    metaDesc:
      "Reduce PDF file size by compressing the images inside. Keep the text untouched or convert whole pages for other files. Nothing is uploaded.",
    howto: [
      "Add the PDF you want to shrink.",
      "Choose a method and a level, then press <b>Compress</b>. Start with <b>Images only</b> and <b>Medium</b>.",
      "Check the new size and press <b>Save</b>. If it is still too large, try a stronger level.",
    ],
    sections: [
      {
        h: "The two methods",
        html: `<ul>
<li><b>Images only</b>: saves just the images at a smaller size. Text stays sharp and can be selected and searched. Best for documents with photos and for color scans.</li>
<li><b>Whole pages as images</b>: turns each page into one picture. Worth trying when the first method does not help, but text can no longer be selected or searched, and links and form fields are lost.</li>
</ul>`,
      },
      {
        h: "PDFs that hardly get smaller",
        html: `<p>Images take up most of the space in a PDF. Text documents are already small, and turning their pages into images can even make them larger. This tool only lets you save a result that is smaller than the original.</p>
<p>Black-and-white scans, CMYK images for printing and images used for transparency could break if converted, so <b>Images only</b> leaves them alone. Removing pages you don't need with <a href="/en/pdf/pdf-split/">Split PDF</a> is sometimes more effective.</p>`,
      },
    ],
    faq: [
      { q: "Can I set an exact size, such as 10 MB?", a: "No. Try the levels from light to strong and use the first one that fits your limit." },
      { q: "The images look blurry after compressing.", a: "Try one level lower. Your original file is not changed, so you can add it again." },
      { q: "Can I compress a signed PDF?", a: "Compressing changes the file, so the digital signature can no longer be verified. Use the original for signed contracts and certificates." },
    ],
  },
  "pdf-rotate": {
    name: "Rotate PDF Pages",
    badge: "↻",
    desc: "Turn sideways pages upright",
    keywords: "rotate pdf pages turn pdf sideways save rotated pdf landscape portrait",
    title: "Rotate PDF Pages and Save the Result",
    lead: "Turn sideways or upside-down pages the right way up",
    metaDesc:
      "Fix sideways or upside-down PDF pages. Press single pages in the preview or rotate all of them at once, then save. Files are never uploaded.",
    howto: [
      "Add the PDF you want to fix.",
      "Press a page to turn it 90 degrees clockwise. If every page is sideways, use <b>All left</b> or <b>All right</b>.",
      "Press <b>Save rotated PDF</b>.",
    ],
    sections: [
      {
        h: "How this differs from rotating in a viewer",
        html: `<p>The rotate button in a PDF viewer often changes <b>only how the page is shown</b>. When you reopen the file or send it to someone, it is sideways again. This tool saves the direction in the file, so it opens the right way up everywhere.</p>
<p>Only the direction is changed. Text and image quality stay the same, and so does the file size, more or less.</p>`,
      },
      {
        h: "When to use it",
        html: `<ul>
<li>A few pages of a scan went in upside down</li>
<li>A wide table or drawing is lying on its side</li>
<li>You joined files with different directions using <a href="/en/pdf/pdf-merge/">Merge PDF</a></li>
</ul>
<p>Pages turn in steps of 90 degrees. A scan that is tilted by a few degrees cannot be straightened here.</p>`,
      },
    ],
    faq: [
      { q: "I turned a page too far.", a: "Keep pressing it. Four presses bring it back to the start. <b>Reset</b> puts every page back." },
      { q: "Is my original file changed?", a: "No. The result is saved as a new file." },
      { q: "Can I save only the rotated pages?", a: "This tool saves all pages. Put the saved file through <a href=\"/en/pdf/pdf-split/\">Split PDF</a> to take out the pages you need." },
    ],
  },
  "password-generator": {
    name: "Password Generator",
    badge: "***",
    desc: "Strong random passwords",
    keywords: "password generator random password strong password maker secure",
    title: "Password Generator: Create Strong Random Passwords",
    lead: "Choose a length and character types to get five strong passwords",
    metaDesc:
      "Create strong random passwords with the length, letters, digits and symbols you choose. Limit the symbols a site allows. Nothing is saved or sent.",
    howto: [
      "Set the length and choose the character types. New passwords appear whenever you change a setting.",
      "If a site allows only some symbols, keep just those in the <b>Symbols to use</b> box.",
      "Press <b>Copy</b> next to the one you like, or <b>Generate again</b> for more.",
    ],
    sections: [
      {
        h: "What makes a password strong",
        html: `<ul>
<li><b>Length</b>: every extra character multiplies the possible combinations many times. Adding length helps more than forcing in symbols. Use 16 or more.</li>
<li><b>Randomness</b>: names, birthdays, phone numbers and keyboard patterns are tried first.</li>
<li><b>A different one for each site</b>: attackers often try leaked passwords on other sites.</li>
</ul>
<p>Save them in the password manager in your browser or phone, and turn on two-step verification for important accounts.</p>`,
      },
      {
        h: "What does the strength in bits mean?",
        html: `<p>It is the number of possible passwords written as a power of two. One more bit doubles the number. Twelve characters from 62 letters and digits give about 71 bits, and sixteen give about 95.</p>
<p>The number is only right for random passwords. One made up by a person is much weaker at the same length.</p>`,
      },
    ],
    faq: [
      { q: "Are the passwords stored anywhere?", a: "No. They are made on your device with the browser's cryptographic random numbers (crypto.getRandomValues). Nothing is saved, so store your password before closing the page." },
      { q: "The site says a character is not allowed.", a: "Each site allows different symbols. Keep only the ones it lists in the Symbols to use box and generate again." },
      { q: "Should I change passwords regularly?", a: "There is little need if each one is long, random and used on one site only. Change it right away if there is a leak or you suspect one." },
    ],
  },
  "qr-code": {
    name: "QR Code Generator",
    badge: "QR",
    desc: "For links, Wi-Fi and contacts",
    keywords: "qr code generator free qr code maker wifi qr code contact vcard svg",
    title: "QR Code Generator: Links, Wi-Fi and Contacts, No Expiry",
    lead: "Enter a link, text, Wi-Fi details or a contact and get a QR code right away",
    metaDesc:
      "Create QR codes for links, text, Wi-Fi and contacts. They never expire and have no scan limit. Change the colors and size and save as PNG or SVG.",
    howto: [
      "Choose <b>Link or text</b>, <b>Wi-Fi</b> or <b>Contact</b> and fill it in. The code updates as you type.",
      "Change the size, colors or error correction if you need to.",
      "Scan it with your phone, then press <b>Save PNG</b> or <b>Save SVG</b>. SVG stays sharp at any size, so it is best for printing.",
    ],
    sections: [
      {
        h: "Making a code that scans well",
        html: `<ul>
<li>Use a <b>dark color on a light background</b>. Some apps cannot read inverted colors.</li>
<li><b>Keep the empty border</b>. Cameras need it to find the code.</li>
<li>Shorter content makes larger squares that are easier to read. Shorten long links.</li>
<li>As a rule of thumb, print at least 2 cm wide for business cards and at least one tenth of the scanning distance for posters.</li>
</ul>`,
      },
      {
        h: "When to raise error correction",
        html: `<p>A QR code holds extra data so it can be read even when part of it is covered or damaged. Choose <b>High</b> or <b>Highest</b> for stickers and outdoor signs that may get scratched. The squares become smaller, so <b>Medium</b> is better for small codes.</p>`,
      },
    ],
    faq: [
      { q: "Do the codes expire?", a: "No. Your content is stored in the code itself, so it works without this site. It stops being useful only if the linked page goes away." },
      { q: "Can I change the content later?", a: "No. You need to make a new code. Always scan it before printing." },
      { q: "Can anyone see my Wi-Fi password?", a: "Yes. Anyone who scans the code can find the password. A separate guest network is safer." },
      { q: "Can I use the codes commercially?", a: "Yes. Use them freely on prints, products and ads. QR Code is a registered trademark of DENSO WAVE." },
    ],
  },
  "unit-converter": {
    name: "Unit Converter",
    badge: "⇄",
    desc: "Length, weight, temperature, data",
    keywords: "unit converter inches cm feet pounds kg fahrenheit celsius gallon liter geun don mb gb",
    title: "Unit Converter: Length, Weight, Temperature, Volume and Data",
    lead: "Convert inches, feet, pounds, Fahrenheit, gallons and traditional Korean units at once",
    metaDesc:
      "Convert cm and inches, kg and pounds, °C and °F, liters and gallons, MB and GB. Also covers traditional Korean units such as geun, don and ja.",
    howto: [
      "Choose length, weight, temperature, volume or data from the tabs.",
      "Enter a value and unit. The table shows it in every other unit at once.",
      "Select a value in the table to copy it.",
    ],
    sections: [
      {
        h: "Common conversions",
        html: `<ul>
<li><b>1 inch</b> = 2.54 cm (exact, by international agreement)</li>
<li><b>1 foot</b> = 12 inches = 30.48 cm, <b>1 yard</b> = 3 feet = 91.44 cm</li>
<li><b>1 mile</b> = 1,609.344 m</li>
<li><b>1 pound (lb)</b> = 0.45359237 kg, <b>1 ounce (oz)</b> = about 28.35 g</li>
<li><b>1 US gallon</b> = 3.785411784 L</li>
<li><b>Fahrenheit (°F)</b> = Celsius (°C) × 9/5 + 32. So 0 °C is 32 °F and 100 °C is 212 °F.</li>
</ul>`,
      },
      {
        h: "Traditional Korean units",
        html: `<p>Official trade in Korea uses metric units, but traditional ones are still common in daily life.</p>
<ul>
<li><b>1 don</b> = 3.75 g. Used for the weight of gold and silver.</li>
<li><b>1 geun</b> = 600 g. This is the figure for meat. For vegetables and fruit, 1 geun is sometimes 375 g. This converter uses 600 g.</li>
<li><b>1 gwan</b> = 3.75 kg</li>
<li><b>1 ja</b> = 10/33 m ≈ 30.3 cm</li>
</ul>`,
      },
      {
        h: "Is 1 GB 1,000 MB or 1,024 MB?",
        html: `<p>Both are used. In the International System of Units (SI), giga means one billion, so 1 GB = 1,000 MB, and storage makers label capacity this way. Operating systems such as Windows count in 1,024s but still write GB, so a 500 GB drive shows up as about 465 GB. The precise names for the 1,024-based units are KiB, MiB and GiB. This converter shows both.</p>`,
      },
    ],
    faq: [
      { q: "Are UK and US gallons different?", a: "Yes. A UK gallon is about 4.546 L and a US gallon is about 3.785 L. This converter uses the US gallon." },
      { q: "How many digits are shown?", a: "Results are shortened to a readable number of digits. Select a value to copy it." },
    ],
  },
  roulette: {
    name: "Spin the Wheel",
    badge: "◎",
    desc: "Add options and spin to decide",
    keywords: "spin the wheel roulette random picker name picker decision maker draw lunch",
    title: "Spin the Wheel: Random Picker for Names, Lunch and Turns",
    lead: "Add your options and spin to choose a meal, a turn or a name fairly",
    metaDesc:
      "Let a wheel decide what to eat, who goes first or whose turn it is. Enter one option per line and spin. You can also remove picked options and spin again.",
    howto: [
      "Enter one option per line, up to 30.",
      "Press <b>Spin</b>. When the wheel stops, the option under the arrow at the top is the result.",
      "Turn on <b>Remove picked option</b> to take each result off the list, which is handy for deciding an order.",
    ],
    sections: [
      {
        h: "How the result is chosen",
        html: `<p>The moment you press the button, the browser's cryptographic random number generator (<code>crypto.getRandomValues</code>) picks the result, and the wheel turns until it stops there. Every option takes up the same space and has the same chance. Earlier results do not affect later ones.</p>`,
      },
      {
        h: "Ways to use it",
        html: `<ul>
<li><b>Choosing lunch</b>: add the candidates and spin.</li>
<li><b>Order of presentations or chores</b>: add every name, turn on Remove picked option and keep spinning.</li>
<li><b>Party games</b>: spin on a shared screen so everyone sees the result.</li>
</ul>
<p>Your list is not saved. Refreshing the page starts over.</p>`,
      },
    ],
    faq: [
      { q: "Does entering an option twice raise its chances?", a: "Yes. Two lines give it two slices, so it is twice as likely to be picked." },
      { q: "Can the result be rigged?", a: "No. It is picked at random when you press the button, and there is no setting to favor an option." },
    ],
  },
  ladder: {
    name: "Ladder Game",
    badge: "|-|",
    desc: "Ghost Leg for 2 to 12 players",
    keywords: "ladder game ghost leg sadari amidakuji random assignment draw",
    title: "Ladder Game (Ghost Leg): Assign Prizes and Chores at Random",
    lead: "Add players and results, then follow the ladder to see who gets what",
    metaDesc:
      "Play the Korean ladder game, also known as Ghost Leg or Amidakuji. Add 2 to 12 players and results, then follow each path or show them all.",
    howto: [
      "Enter players and results, one per line. Missing results are filled with \"Nothing\".",
      "Press <b>Make the ladder</b>, then press a name to follow its path.",
      "Press <b>Show all</b> to see every result or <b>Shuffle again</b> for a new ladder.",
    ],
    sections: [
      {
        h: "Is every starting place equally fair?",
        html: `<p>A ladder with rungs drawn at random is not really fair. With few rungs, you are more likely to land <b>near the place you started</b>.</p>
<p>This tool first picks who gets which result evenly, then draws a ladder that leads there. Every result is equally likely from every starting place.</p>`,
      },
      {
        h: "Ways to use it",
        html: `<ul>
<li><b>Who buys coffee</b>: add one line for buying coffee and leave the rest empty.</li>
<li><b>Sharing roles</b>: enter as many roles as there are people.</li>
<li><b>Deciding an order</b>: enter 1st, 2nd, 3rd and so on.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can I see the results first?", a: "Results stay hidden as \"?\" until someone reaches them." },
      { q: "What if there are more than 12 people?", a: "Larger ladders are hard to read. Try <a href=\"/en/util/draw-lots/\">Draw Lots</a> or the <a href=\"/en/util/team-maker/\">Team Maker</a>." },
    ],
  },
  "draw-lots": {
    name: "Draw Lots",
    badge: "✓",
    desc: "Pick winners or open lots",
    keywords: "draw lots random name picker raffle winner picker prize draw presenter",
    title: "Draw Lots: Random Name Picker and Online Lots",
    lead: "Open lots one by one or pick several people from a list",
    metaDesc:
      "Shuffle lots and open them one by one, or pick any number of people from a list at random. Leave out people already drawn. Good for prize draws.",
    howto: [
      "With <b>Open lots</b>, set the number of lots and winners, then take turns pressing a number.",
      "With <b>Pick from a list</b>, enter one name per line, set how many to pick and press <b>Draw</b>.",
      "Keep <b>Leave out people already drawn</b> on to avoid picking the same person twice.",
    ],
    sections: [
      {
        h: "Is it better to go first?",
        html: `<p>No. With 10 lots and 1 winner, the first person has a 1 in 10 chance. The second wins only if the first did not (9 in 10) and then picks the winner from the 9 left (1 in 9), which is again 1 in 10. Everyone has the same chance.</p>
<p>The winning lots are fixed when you press <b>Shuffle again</b> and do not change with the order of picking.</p>`,
      },
      {
        h: "Using it for a prize draw",
        html: `<ul>
<li>Check the list for missing or repeated names first. A name on two lines is twice as likely to be picked.</li>
<li>For first and second prizes, draw several times. The order is recorded below.</li>
<li>Share or record the screen so everyone can see the draw.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "How many names can I add?", a: "There is no fixed limit. You can pick up to 500 people at once." },
      { q: "Can I use a spreadsheet?", a: "Yes. Copy the cells with the names and paste them. Each name goes on its own line." },
      { q: "Is the record saved?", a: "No. The list and the record are gone when you refresh or close the page. Use Copy result to keep them." },
    ],
  },
  "team-maker": {
    name: "Team Maker",
    badge: "A|B",
    desc: "Split a list into random teams",
    keywords: "random team generator group maker split names into teams class groups leader",
    title: "Random Team Maker: Split Names into Even Groups",
    lead: "Paste a list of names and split it into even teams",
    metaDesc:
      "Enter names and choose the number of teams or people per team. Team sizes differ by one at most, and you can pick leaders too.",
    howto: [
      "Enter one name per line or paste them from a spreadsheet.",
      "Choose <b>Number of teams</b> or <b>People per team</b> and enter a number.",
      "Press <b>Make teams</b>. Press it again for a new split, or use <b>Copy result</b> to share it.",
    ],
    sections: [
      {
        h: "When the numbers don't divide evenly",
        html: `<p>Extra people are spread across teams, so sizes never differ by more than one. Splitting 22 people into 4 teams gives 6, 6, 5 and 5.</p>
<p>With <b>People per team</b>, no team goes over the number you enter. 22 people in teams of 5 make 5 teams of 4 or 5.</p>`,
      },
      {
        h: "For classes and events",
        html: `<ul>
<li>To balance skills, split each skill group separately and join the teams with the same number.</li>
<li>Turn on <b>Pick leaders too</b> to mark one person in each team.</li>
<li>To seat people next, paste your list into the <a href="/en/util/seat-arrangement/">Seating Chart</a>.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can I keep two people apart?", a: "There is no such setting. Make the teams again or swap people by hand." },
      { q: "Can other people see my list?", a: "No. It is not saved or sent, and it is gone when you refresh or close the page." },
    ],
  },
  "seat-arrangement": {
    name: "Seating Chart",
    badge: "▦",
    desc: "Random seats to print",
    keywords: "seating chart generator classroom seating random seats seat assignment pairs print",
    title: "Random Seating Chart Maker for Classrooms and Offices",
    lead: "Set the rows, paste your names and assign seats at random",
    metaDesc:
      "Assign classroom or office seats at random. Supports paired desks, unused seats and a teacher's view. Swap any two seats and print the chart.",
    howto: [
      "Set the number of columns and rows and enter your names. Turn on <b>Put desks in pairs</b> if people sit in twos.",
      "To leave seats empty, turn on <b>Choose unused seats</b> and press them.",
      "Press <b>Assign seats</b>. To swap two people, press one seat and then the other.",
    ],
    sections: [
      {
        h: "When someone needs a certain seat",
        html: `<p>Assign everyone at random first. Then press that person's seat and a seat in the front row to swap them. The other seats stay as they are.</p>
<p>If there are more seats than people, seats fill from the front and the back stays empty. To leave other seats empty, mark them as unused first.</p>`,
      },
      {
        h: "Using it as a chart",
        html: `<ul>
<li><b>Teacher's view</b> flips the chart front to back and left to right, so it matches what you see from the front.</li>
<li><b>Print</b> prints only the chart. Choose landscape if there are many columns.</li>
<li>Paste the result of <b>Copy as table</b> into a spreadsheet or document.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Is the chart saved?", a: "No. Refreshing the page starts over. Print the chart or use Copy as table to keep it." },
      { q: "Can I arrange desks in groups?", a: "Only pairs are supported. For groups, use the <a href=\"/en/util/team-maker/\">Team Maker</a> first." },
      { q: "How many seats can I have?", a: "Up to 12 columns and 15 rows, or 180 seats." },
    ],
  },
  lotto: {
    name: "Korean Lotto Number Generator",
    badge: "6/45",
    desc: "Spin the reels for 6 numbers",
    keywords: "korean lotto 6/45 number generator lottery random numbers slot machine 777",
    title: "Korean Lotto 6/45 Number Generator with Slot Reels",
    lead: "Spin the reels to draw six numbers for Korea's Lotto 6/45",
    metaDesc:
      "Spin slot-style reels to draw random numbers for Korean Lotto 6/45. Fix or exclude numbers and make five games at once. Just for fun.",
    howto: [
      "Press <b>Spin</b>. The six reels stop one after another from the left.",
      "Press <b>5 games at once</b> to fill a whole slip.",
      "Enter numbers you want under <b>Always include</b> and ones you don't under <b>Exclude</b>, then spin.",
    ],
    sections: [
      {
        h: "Odds of Lotto 6/45",
        html: `<p>There are 8,145,060 ways to choose 6 numbers from 45. Every combination has the same <b>1 in 8,145,060</b> chance of winning first prize.</p>
<ul>
<li>3 matches (5th prize): about 1 in 45</li>
<li>4 matches (4th prize): about 1 in 733</li>
<li>5 matches (3rd prize): about 1 in 35,724</li>
</ul>
<p>Numbers that came up often, or not for a long time, have the same chance in the next draw. Each draw starts fresh.</p>`,
      },
      {
        h: "How numbers are drawn",
        html: `<p>The browser's cryptographic random numbers decide the result first, and the reels stop there. Ball colors match the real lottery: yellow for 1–10, blue for 11–20, red for 21–30, gray for 31–40 and green for 41–45.</p>
<p>Only spend what you can afford for fun. If it is hard to stop, Korea's gambling helpline <b>1336</b> offers free advice 24 hours a day.</p>`,
      },
    ],
    faq: [
      { q: "Do these numbers improve my odds?", a: "No. They are random, so the odds are the same as choosing your own or buying a quick pick." },
      { q: "Can I buy tickets here?", a: "No. This page only makes numbers. In Korea, tickets are sold to people aged 19 or over at shops and on the official site." },
      { q: "What does the 7 on the reels mean?", a: "It is only decoration for the slot machine look. It does not affect the numbers." },
    ],
  },
  "lunar-calendar": {
    name: "Korean Lunar Calendar Converter",
    badge: "☾",
    desc: "Find lunar birthdays and dates",
    keywords: "korean lunar calendar converter lunar to solar solar to lunar birthday leap month zodiac seollal chuseok",
    title: "Korean Lunar Calendar Converter: Lunar to Solar Dates",
    lead: "Convert between lunar and solar dates and see the next 10 years",
    metaDesc:
      "Convert Korean lunar dates to solar dates and back. See leap months, the zodiac animal and when a lunar birthday falls in the next 10 years.",
    howto: [
      "Choose <b>Solar → Lunar</b> or <b>Lunar → Solar</b>.",
      "Enter the date. In years with a leap month, it also appears in the month list.",
      "Check the table below to see when the same lunar date comes around in the coming years.",
    ],
    sections: [
      {
        h: "Why lunar dates move every year",
        html: `<p>A lunar month follows the phases of the moon and lasts 29 or 30 days. Twelve of them add up to about 354 days, some 11 days shorter than a solar year. The same lunar date therefore falls about 11 days earlier each year.</p>
<p>To keep the calendar in step with the seasons, an extra <b>leap month</b> is added every two or three years. After that, the dates move later again.</p>`,
      },
      {
        h: "Birthdays and memorial days",
        html: `<ul>
<li><b>Born in a leap month</b>: the same leap month may not return for many years, so the regular month is usually used. The table does the same.</li>
<li><b>Day 30</b>: in years when that month has 29 days, the last day is shown.</li>
<li><b>Memorial rites</b>: families differ on the time, and some hold them the night before. Check with your family.</li>
</ul>
<p>The zodiac animal changes at Lunar New Year here. Some traditions change it at Ipchun, the start of spring.</p>`,
      },
    ],
    faq: [
      { q: "Which country's lunar calendar is this?", a: "Korea's. The data follows the standard of the Korea Astronomy and Space Science Institute. Because of the time difference, it can rarely differ from the Chinese calendar by a day or a month." },
      { q: "Which years are supported?", a: "Solar dates from January 31, 1900 to December 31, 2050." },
      { q: "I don't know whether my registered birthday is lunar.", a: "Enter it as a lunar date and compare the solar date and weekday with what your family remembers. The record alone cannot tell you." },
    ],
  },
  "rgb-color": {
    name: "RGB Color Chart",
    badge: "RGB",
    desc: "Pick a color and copy its code",
    keywords: "rgb color chart color code color picker hex hsl css color names palette eyedropper converter",
    title: "RGB Color Chart: Color Picker with HEX and HSL Codes",
    lead: "Pick a color to get its RGB, HEX and HSL codes",
    metaDesc:
      "Pick any color and copy its RGB, HEX or HSL code. Includes a chart of basic colors and CSS color names grouped by color family.",
    howto: [
      "Click or drag in the color area at the top and use the rainbow bar to change the hue. You can also use the R, G and B sliders or type numbers.",
      "If you already have a code, enter it like <code>#2457F5</code> or <code>rgb(36, 87, 245)</code>. The other formats update right away.",
      "Press <b>Copy</b> next to RGB, HEX or HSL.",
      "Select a color in the chart below to copy its code and load it into the picker. Choose the format with <b>Copy RGB</b> or <b>Copy HEX</b> above the chart.",
    ],
    sections: [
      {
        h: "What is the difference between RGB, HEX and HSL?",
        html: `<ul>
<li><b>RGB</b>: the strength of red, green and blue light, each from 0 to 255. All zeros is black and all 255 is white. That makes 256 × 256 × 256 = 16,777,216 colors.</li>
<li><b>HEX</b>: the same RGB values written as two hexadecimal digits each. 255 is FF, so <code>rgb(255, 0, 0)</code> is <code>#FF0000</code>. When each pair repeats, it can be shortened to three digits, like <code>#F00</code>.</li>
<li><b>HSL</b>: hue (0 to 360 degrees), saturation and lightness. You can keep the hue and change only the lightness, which makes lighter and darker versions of a color easy.</li>
</ul>
<p>HSL values here are rounded to whole numbers, so converting back to RGB may be off by 1 or 2. Use RGB or HEX when you need the exact color.</p>`,
      },
      {
        h: "CSS color names that are easy to mix up",
        html: `<ul>
<li><code>green</code> is <code>rgb(0, 128, 0)</code>, not <code>rgb(0, 255, 0)</code>. The brightest green is <code>lime</code>.</li>
<li><code>darkgray</code> (169) is lighter than <code>gray</code> (128), despite its name.</li>
<li><code>aqua</code> and <code>cyan</code> are the same color, and so are <code>fuchsia</code> and <code>magenta</code>.</li>
<li>Names with <code>gray</code> also work spelled <code>grey</code>.</li>
</ul>
<p>The names in the chart are defined in the CSS standard, so you can use them directly, as in <code>color: tomato;</code>.</p>`,
      },
      {
        h: "Choosing text and background colors",
        html: `<p>Text is hard to read when it is about as bright as its background. The web accessibility guidelines (WCAG) at level AA call for a contrast ratio of at least 4.5:1 for normal-size text. Yellow text on white, for example, falls far short.</p>
<p>The same code can look slightly different depending on the monitor and its color settings. Print uses CMYK rather than RGB, so printed colors may differ from the screen.</p>`,
      },
    ],
    faq: [
      { q: "How do I convert RGB to HEX?", a: "Enter the RGB values, such as <code>255, 99, 71</code>, and the HEX code <code>#FF6347</code> appears. It works from HEX to RGB too." },
      { q: "Can I pick a color from my screen?", a: "In browsers with an eyedropper, such as Chrome and Edge on a computer, a <b>Pick from screen</b> button appears. Press it and click anywhere. The button is hidden in browsers that do not support it." },
      { q: "Can I set transparency?", a: "This tool only handles solid colors. In CSS, add a fourth value from 0 (transparent) to 1 (solid), as in <code>rgba(36, 87, 245, 0.5)</code>." },
    ],
  },
  base64: {
    name: "Base64 Encoder & Decoder",
    badge: "64",
    desc: "Convert text and images",
    keywords: "base64 encode decode encoder decoder image to base64 data uri url text string",
    title: "Base64 Encoder and Decoder: Text and Images",
    lead: "Convert text and images to Base64 and back again",
    metaDesc:
      "Encode text or images to Base64 and decode Base64 back. Works with emoji and any language, and copies images as a Data URI, HTML or CSS.",
    howto: [
      "Choose a conversion at the top. Text and images both work in either direction.",
      "<b>Text</b> is converted as you type. Press <b>Convert result back</b> to check that it returns to the original.",
      "For <b>Image → Base64</b>, choose an image or drag one in, pick an output format (Data URI, string only, HTML or CSS) and copy it. You can also paste a screenshot with Ctrl+V.",
      "For <b>Base64 → Image</b>, paste the string to see a preview, then press <b>Save image</b> to download it.",
    ],
    sections: [
      {
        h: "What is Base64 and when is it used?",
        html: `<p>Base64 writes data using 64 characters: upper and lowercase letters, digits, <code>+</code> and <code>/</code>. Every 3 bytes become 4 characters, and <code>=</code> is added at the end when the length is not a multiple of 3. It lets you put data such as images in places that only accept text.</p>
<ul>
<li>Placing small icons directly in HTML or CSS (Data URI)</li>
<li>Sending files through a JSON API</li>
<li>Sending email attachments</li>
<li>Reading HTTP Basic authentication headers or the contents of a JWT</li>
</ul>`,
      },
      {
        h: "Before you embed an image as Base64",
        html: `<p>Base64 makes data about 33% larger, so a 30 KB image becomes a string of about 40 KB. An image embedded in HTML or CSS is also not cached separately, so it is downloaded again whenever that file changes.</p>
<p>It is convenient for icons of a few KB or less, but larger images such as photos are generally better kept as files. If you must embed one, shrink it first with the <a href="/en/image/image-compress/">Image Compressor</a>.</p>`,
      },
      {
        h: "Base64 is not encryption",
        html: `<p>It looks unreadable, but anyone can turn it straight back into the original. Do not use it to hide passwords or personal information.</p>`,
      },
      {
        h: "Standard Base64 and URL-safe Base64",
        html: `<p>The characters <code>+</code>, <code>/</code> and <code>=</code> have other meanings in web addresses. URL-safe Base64 (Base64URL) uses <code>-</code> instead of <code>+</code> and <code>_</code> instead of <code>/</code>, and usually drops <code>=</code>. The decoder reads both formats automatically.</p>`,
      },
    ],
    faq: [
      { q: "Does it work with other languages and emoji?", a: "Yes. Text is converted as UTF-8, so everything comes back intact. Base64 made from another encoding, such as EUC-KR, may show a message that it is not UTF-8." },
      { q: "Which image formats can I use?", a: "PNG, JPG, GIF, WebP, SVG and other image files are converted as they are, with no recompression and no loss of quality. One image at a time, up to 10 MB." },
      { q: "Decoding does not work.", a: "The string is often cut off or has other characters mixed in. Line breaks, spaces and a missing <code>=</code> at the end are handled automatically." },
      { q: "Is what I enter sent to a server?", a: "No. Text and images are converted in your browser and are not stored." },
    ],
  },
  "json-formatter": {
    name: "JSON Formatter & Validator",
    badge: "{ }",
    desc: "Format JSON and find errors",
    keywords: "json formatter validator json beautifier pretty print minify json viewer lint syntax error checker",
    title: "JSON Formatter and Validator: Beautify, Minify, Find Errors",
    lead: "Paste JSON to format it right away and see exactly where any error is",
    metaDesc:
      "Paste JSON or open a file to beautify or minify it instantly. If something is wrong, see the line, column and a plain explanation. Your data never leaves your browser.",
    howto: [
      "Paste JSON into the input box, or press <b>Open file</b> to choose a JSON file. You can also drag a file in. The result appears right away.",
      "Choose the indentation, or press <b>Minify</b> to remove all whitespace.",
      "If there is an error, you will see the line number and the reason. <b>Go to error</b> selects the exact character.",
      "Press <b>Copy result</b>, or <b>Save as file</b> to download a <code>.json</code> file.",
    ],
    sections: [
      {
        h: "Common JSON errors",
        html: `<ul>
<li><b>Trailing comma</b>: <code>[1, 2, 3,]</code> is fine in JavaScript but not in JSON.</li>
<li><b>Single quotes</b>: keys and strings must use double quotes.</li>
<li><b>Unquoted keys</b>: write <code>{"name": "a"}</code>, not <code>{name: "a"}</code>.</li>
<li><b>Comments</b>: <code>//</code> and <code>/* */</code> are not part of the JSON standard. Only some config files (JSONC) allow them.</li>
<li><b>Other values</b>: <code>undefined</code>, <code>NaN</code> and Python's <code>None</code> or <code>True</code> are not allowed. Use <code>null</code>, <code>true</code> or <code>false</code>.</li>
</ul>`,
      },
      {
        h: "Numbers and strings stay exactly as written",
        html: `<p>Many formatters read JSON into program values and write it out again. That can change the last digits of a large number such as <code>12345678901234567890</code>, or turn <code>1.0</code> into <code>1</code>.</p>
<p>This tool changes only spaces and line breaks. Numbers, strings and the order of keys are kept. JavaScript itself may still change such large numbers when it reads them, so it is safer to send long IDs as strings.</p>`,
      },
      {
        h: "When to format and when to minify",
        html: `<p>Indented JSON is easier to read and compare. Minified JSON is smaller to send and store. They differ only in whitespace and hold the same data.</p>`,
      },
    ],
    faq: [
      { q: "Is it safe to paste private data?", a: "Your JSON is processed in your browser and is never saved or sent. Even so, it is a good habit to remove passwords and API keys first." },
      { q: "Why does it say a key is repeated?", a: "It is not a syntax error, but most programs keep only the last value. Remove one if it was not intended." },
      { q: "How large can the JSON be?", a: "Files up to 30 MB can be opened. If the content is very long, only the beginning is shown, but checking, copying and saving cover all of it." },
    ],
  },
  "url-encode": {
    name: "URL Encoder & Decoder",
    badge: "%20",
    desc: "Percent-encode and decode text",
    keywords: "url encode url decode percent encoding encodeuricomponent encodeuri url encoder decoder online query string",
    title: "URL Encoder and Decoder: Percent-Encode Text Online",
    lead: "Turn text into a form that is safe in a URL, and back again",
    metaDesc:
      "Encode text and special characters for use in a URL, or decode %20-style addresses back to readable text. Choose a single value or a whole URL.",
    howto: [
      "Choose Encode or Decode and enter your text. The result appears right away.",
      "For a <b>single value</b> such as a search term, just encode it. For a full address starting with <code>https://</code>, turn on <b>Encode a whole URL</b>.",
      "Press <b>Convert result back</b> to check that it returns to the original.",
    ],
    sections: [
      {
        h: "Why URLs need encoding",
        html: `<p>A URL can contain only English letters, digits and a few symbols. Anything else is turned into UTF-8 bytes, and each byte is written as <code>%</code> and two hex digits. A space becomes <code>%20</code> and é becomes <code>%C3%A9</code>.</p>
<p><code>&amp;</code>, <code>=</code>, <code>?</code> and <code>#</code> separate the parts of a URL. If a search term contains <code>&amp;</code> and is not encoded, everything after it is read as another parameter.</p>`,
      },
      {
        h: "A single value or a whole URL",
        html: `<ul>
<li><b>Default (encodeURIComponent)</b>: also encodes <code>: / ? &amp; = #</code>. Use it for one value that goes inside a URL.</li>
<li><b>Whole URL (encodeURI)</b>: keeps those separators and encodes only spaces and non-English letters. Use it for a complete address.</li>
</ul>
<p>Encoding a full address the default way gives <code>https%3A%2F%2F</code>, which does not open as a link. Using the whole-URL way on a value with <code>&amp;</code> in it will cut the value short.</p>`,
      },
      {
        h: "Is a space %20 or +?",
        html: `<p>Both are used. <code>%20</code> is the standard within a URL, while web forms write a space as <code>+</code>. This tool encodes spaces as <code>%20</code> and reads both as a space when decoding. If your value has a real plus sign, turn off <b>Read + as a space</b>.</p>`,
      },
    ],
    faq: [
      { q: "Why do I see %25 everywhere?", a: "The text was encoded twice, so each % became %25. Decode it twice to get the original." },
      { q: "Which characters are not encoded?", a: "Letters, digits and <code>- _ . ! ~ * ' ( )</code> stay as they are, just like JavaScript's encodeURIComponent." },
      { q: "Which character set does it use?", a: "UTF-8. When decoding, text that is not valid UTF-8 is also tried as EUC-KR, which older Korean sites use." },
    ],
  },
  "uuid-generator": {
    name: "UUID Generator",
    badge: "ID",
    desc: "Bulk v4 and v7 UUIDs",
    keywords: "uuid generator guid generator uuid v4 uuid v7 bulk uuid random unique id",
    title: "UUID Generator: Create v4 and v7 GUIDs in Bulk",
    lead: "Create up to 1,000 unique IDs at once",
    metaDesc:
      "Generate random UUID v4 or time-ordered UUID v7, up to 1,000 at once, and copy them all. Uppercase and no-hyphen formats included.",
    howto: [
      "Five UUIDs are ready when the page opens. Choose the version (v4 or v7) and how many you need.",
      "Turn on <b>Uppercase</b> or <b>No hyphens</b> if needed. Only the format changes, not the values.",
      "Press <b>Copy all</b> to copy them, one per line.",
    ],
    sections: [
      {
        h: "Should I use v4 or v7?",
        html: `<ul>
<li><b>v4</b>: 122 bits are random. It reveals nothing about when it was made, so it is a good choice for public IDs.</li>
<li><b>v7</b>: the first 48 bits are the creation time in milliseconds and most of the rest is random. UUIDs sort in the order they were made, which keeps database indexes compact when used as a primary key.</li>
</ul>
<p>Anyone can read the creation time from a v7 UUID. Use v4 if that should stay hidden. Version 7 was defined in RFC 9562 in 2024.</p>`,
      },
      {
        h: "Can two UUIDs be the same?",
        html: `<p>In theory yes, but you can ignore it in practice. There are 2 to the power of 122, about 5.3×10<sup>36</sup>, possible v4 UUIDs. Even after a billion of them, the chance of any match is about 10<sup>-19</sup>.</p>
<p>This tool uses the browser's cryptographic random numbers (crypto.getRandomValues). Still, UUIDs were not designed as secrets. For a password, use the <a href="/en/util/password-generator/">password generator</a>.</p>`,
      },
    ],
    faq: [
      { q: "Is a GUID different from a UUID?", a: "They are the same thing. GUID is Microsoft's name for it, often written in uppercase or inside braces." },
      { q: "Is it still the same UUID without hyphens?", a: "Yes. Hyphens only make it easier to read. Some programs do require them, though." },
      { q: "How can I tell the version?", a: "Look at the first character of the third group. <code>xxxxxxxx-xxxx-4xxx-...</code> is v4, and a 7 there means v7." },
    ],
  },
  "hash-generator": {
    name: "Hash Generator",
    badge: "#",
    desc: "MD5, SHA-256 and file checksums",
    keywords: "hash generator md5 generator sha256 generator sha1 sha512 checksum calculator file hash verify online",
    title: "Hash Generator: MD5, SHA-256, SHA-512 and File Checksums",
    lead: "Get MD5 and SHA hashes of text or a file at once, and compare them",
    metaDesc:
      "Enter text or choose a file to get its MD5, SHA-1, SHA-256, SHA-384 and SHA-512 hashes at once. Paste a checksum to verify a download. Files are never uploaded.",
    howto: [
      "Enter text, or press <b>File</b> and choose one. All five hashes appear at once.",
      "Press <b>Copy</b> on the line you need. Turn on <b>Uppercase</b> if required.",
      "To verify a download, paste the published hash into <b>Hash to compare</b>. A match is highlighted in green.",
    ],
    sections: [
      {
        h: "Which hash should I use?",
        html: `<table class="table"><thead><tr><th>Type</th><th>Length (hex)</th><th>Use</th></tr></thead><tbody>
<tr><td>MD5</td><td>32</td><td>Checking for transfer errors only, never for security</td></tr>
<tr><td>SHA-1</td><td>40</td><td>Only to match older systems</td></tr>
<tr><td>SHA-256</td><td>64</td><td>The usual choice for file checks and signatures</td></tr>
<tr><td>SHA-384</td><td>96</td><td>Where a longer hash is required</td></tr>
<tr><td>SHA-512</td><td>128</td><td>Where a longer hash is required</td></tr></tbody></table>
<p>It is possible to deliberately create different files with the same MD5 or SHA-1 hash. Use SHA-256 or stronger in anything new.</p>`,
      },
      {
        h: "Not for storing passwords",
        html: `<p>These hashes are very fast, so an attacker can try huge numbers of passwords quickly. To store passwords, use a deliberately slow method such as <b>Argon2</b>, <b>bcrypt</b> or <b>scrypt</b>, with a different salt for each user.</p>`,
      },
      {
        h: "The text is the same but the hash is different",
        html: `<p>A single different character changes the whole hash. The cause is often something you cannot see.</p>
<ul>
<li>A line break or space at the end. The <code>echo</code> command adds a line break.</li>
<li>Windows (CRLF) and Mac or Linux (LF) line breaks. The text box here uses LF.</li>
<li>Character encoding. This tool uses UTF-8.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can a hash be turned back into the text?", a: "No. Hashing works in one direction only. Short, common texts can still be found in precomputed tables, though." },
      { q: "Can I check a file on my own computer?", a: "Yes. Use <code>certutil -hashfile FILE SHA256</code> on Windows, <code>shasum -a 256 FILE</code> on a Mac or <code>sha256sum FILE</code> on Linux." },
      { q: "Is my file uploaded?", a: "No. It is hashed in your browser. Files up to 500 MB work, and large ones take some time." },
    ],
  },
  "unix-timestamp": {
    name: "Unix Timestamp Converter",
    badge: "UTC",
    desc: "Epoch time to date and back",
    keywords: "unix timestamp converter epoch converter epoch time to date milliseconds utc iso 8601 current timestamp 2038",
    title: "Unix Timestamp Converter: Epoch to Date and Back",
    lead: "Convert a timestamp to a date, or a date to a timestamp",
    metaDesc:
      "Convert Unix timestamps to your local time and UTC, or a date to seconds and milliseconds. Units are detected automatically. Shows the current timestamp live.",
    howto: [
      "The current timestamp is at the top and updates every second.",
      "Enter a number under <b>Timestamp → Date</b> to see it in your time zone and in UTC. Seconds and milliseconds are told apart by the number of digits.",
      "Under <b>Date → Timestamp</b>, choose a date and time and whether it is in your time zone or UTC.",
    ],
    sections: [
      {
        h: "What is a Unix timestamp?",
        html: `<p>It is the number of seconds since midnight UTC on January 1, 1970. The same moment has the same number in every time zone, so servers and databases use it to record and exchange times.</p>`,
      },
      {
        h: "Seconds or milliseconds?",
        html: `<table class="table"><thead><tr><th>Unit</th><th>Digits today</th><th>Used by</th></tr></thead><tbody>
<tr><td>Seconds</td><td>10</td><td>Linux, PHP, MySQL, JWT</td></tr>
<tr><td>Milliseconds</td><td>13</td><td>JavaScript, Java</td></tr>
<tr><td>Microseconds</td><td>16</td><td>PostgreSQL internally, some logs</td></tr></tbody></table>
<p>Seconds read as milliseconds give a date in January 1970. Milliseconds read as seconds give a date tens of thousands of years from now. If you see either, check the unit first.</p>`,
      },
      {
        h: "The year 2038 problem",
        html: `<p>Programs that store timestamps as a signed 32-bit integer can only reach <code>2147483647</code>, which is 03:14:07 UTC on January 19, 2038. One second later the value becomes negative and jumps to 1901. Use 64-bit integers in anything new.</p>`,
      },
    ],
    faq: [
      { q: "Does it work for dates before 1970?", a: "Yes. They are negative timestamps. For example, <code>-86400</code> is midnight UTC on December 31, 1969." },
      { q: "The unit was detected wrongly.", a: "Detection uses the number of digits, so milliseconds before 1973 are read as seconds. Divide such values by 1,000 first." },
      { q: "Are leap seconds counted?", a: "No. Unix time treats every day as 86,400 seconds, and so does this tool." },
    ],
  },
  "base-converter": {
    name: "Number Base Converter",
    badge: "0x",
    desc: "Binary, octal, decimal and hex",
    keywords: "base converter binary to decimal decimal to binary hex to decimal decimal to hex octal converter radix",
    title: "Number Base Converter: Binary, Octal, Decimal and Hex",
    lead: "Type in any box and the other bases update right away",
    metaDesc:
      "Convert between binary, octal, decimal and hexadecimal. Type in any box to update the rest. Supports bases 2 to 36 and very large numbers exactly.",
    howto: [
      "Enter a number in the box for the base you have. The other boxes change at the same time.",
      "For another base, choose any from 2 to 36 in the list at the bottom.",
      "Prefixes such as <code>0x</code> and <code>0b</code>, spaces, underscores and commas are all accepted.",
    ],
    sections: [
      {
        h: "Why binary and hex go together",
        html: `<p>One hex digit matches exactly four binary digits. Split a long binary number into groups of four and you can read it straight off as hex.</p>
<table class="table"><thead><tr><th>Decimal</th><th>Binary</th><th>Hex</th></tr></thead><tbody>
<tr><td>5</td><td>0101</td><td>5</td></tr><tr><td>10</td><td>1010</td><td>A</td></tr><tr><td>15</td><td>1111</td><td>F</td></tr><tr><td>16</td><td>0001 0000</td><td>10</td></tr><tr><td>255</td><td>1111 1111</td><td>FF</td></tr></tbody></table>
<p>One byte (8 bits) is two hex digits. The color code <code>#FF6347</code> is red FF, green 63 and blue 47 written together.</p>`,
      },
      {
        h: "Converting by hand",
        html: `<ul>
<li><b>Decimal to binary</b>: keep dividing by 2 and read the remainders backwards. 13 ÷ 2 = 6 r 1, 6 ÷ 2 = 3 r 0, 3 ÷ 2 = 1 r 1, 1 ÷ 2 = 0 r 1, so 13 is <code>1101</code>.</li>
<li><b>Binary to decimal</b>: multiply by 1, 2, 4, 8 from the right and add. <code>1101</code> = 8 + 4 + 0 + 1 = 13.</li>
</ul>`,
      },
      {
        h: "How negative numbers are shown",
        html: `<p>This tool puts a minus sign in front, as in <code>-1010</code>. Computers usually use <b>two's complement</b> instead. In 8 bits, -10 is 256 - 10 = 246, or <code>11110110</code>. To get that form, subtract from the power of two for your size (256 for 8 bits, 65,536 for 16) and enter the result.</p>`,
      },
    ],
    faq: [
      { q: "Are very large numbers exact?", a: "Yes. Numbers of up to 3,000 digits are converted without rounding." },
      { q: "Can it convert fractions?", a: "Only whole numbers. Many decimals that look simple, such as 0.1, never end in binary." },
      { q: "Why does it stop at base 36?", a: "Ten digits and 26 letters make 36 symbols. Base 36 is often used for short links and codes." },
    ],
  },
  "regex-tester": {
    name: "Regex Tester",
    badge: ".*",
    desc: "Highlight matches as you type",
    keywords: "regex tester regular expression tester regexp javascript regex checker match groups replace online",
    title: "Regex Tester: Test JavaScript Regular Expressions Online",
    lead: "See matches, groups and replacements as you write your pattern",
    metaDesc:
      "Type a regular expression to highlight matches in your text right away. Check groups, positions and replacements, or start from email, URL and date examples.",
    howto: [
      "Enter a pattern and some text. Matches are highlighted inside the text. New to regex? Press one of the <b>examples</b>.",
      "Turn on the flags you need. Without <b>g</b>, only the first match is found.",
      "To replace text, fill in <b>Replace with</b>. <code>$1</code> is the first group and <code>$&amp;</code> is the whole match.",
    ],
    sections: [
      {
        h: "Common symbols",
        html: `<table class="table"><thead><tr><th>Symbol</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>\\d</code> <code>\\w</code> <code>\\s</code></td><td>Digit / letter, digit or underscore / whitespace</td></tr>
<tr><td><code>.</code></td><td>Any one character except a line break</td></tr>
<tr><td><code>*</code> <code>+</code> <code>?</code></td><td>0 or more / 1 or more / 0 or 1</td></tr>
<tr><td><code>{2,4}</code></td><td>2 to 4 times</td></tr>
<tr><td><code>[abc]</code> <code>[^abc]</code></td><td>One of a, b, c / any character except a, b, c</td></tr>
<tr><td><code>^</code> <code>$</code></td><td>Start / end of the text (of each line with m)</td></tr>
<tr><td><code>(…)</code> <code>(?:…)</code></td><td>Group and capture / group only</td></tr>
<tr><td><code>(?=…)</code> <code>(?!…)</code></td><td>Followed by … / not followed by …</td></tr></tbody></table>
<p><code>\\w</code> covers only English letters. To match letters in any language, turn on <b>u</b> and use <code>\\p{L}</code>.</p>`,
      },
      {
        h: "When it matches too much",
        html: `<p><code>*</code> and <code>+</code> take as much as they can. In <code>&lt;b&gt;one&lt;/b&gt; &lt;b&gt;two&lt;/b&gt;</code>, the pattern <code>&lt;b&gt;.*&lt;/b&gt;</code> matches everything from start to end. Add a question mark, <code>.*?</code>, to take as little as possible and get two matches.</p>`,
      },
      {
        h: "Patterns that take too long",
        html: `<p>A repeat inside a repeat, such as <code>(a+)+$</code>, can need an enormous number of attempts when the text does not match. Running such a pattern on user input can freeze a server (ReDoS). This tool stops after 2 seconds and tells you.</p>`,
      },
    ],
    faq: [
      { q: "Which regex flavor is this?", a: "JavaScript. The basics are close to Python and Java, but named groups and flags are written a little differently." },
      { q: "Can one regex fully validate an email address?", a: "It can only check the format. To know whether the address exists, you need to send a confirmation email." },
      { q: "Can I paste <code>/abc/gi</code> from my code?", a: "Yes. Paste it while the pattern box is empty, and the pattern and flags are filled in separately." },
    ],
  },
  "jwt-decoder": {
    name: "JWT Decoder",
    badge: "JWT",
    desc: "Read a token and its expiry",
    keywords: "jwt decoder decode jwt json web token viewer payload header exp expiry bearer token",
    title: "JWT Decoder: Read the Payload and Expiry of a Token",
    lead: "Paste a JWT to see its header, payload and time left",
    metaDesc:
      "Paste a JWT to decode its header and payload and see when it was issued and when it expires in your time zone. The token stays in your browser.",
    howto: [
      "Paste a token. A leading <code>Bearer</code> is fine.",
      "You first see whether it has expired and how much time is left, then the formatted header and payload.",
      "Press <b>Copy payload</b> to copy the formatted JSON.",
    ],
    sections: [
      {
        h: "What is inside a JWT",
        html: `<p>A JWT is three parts joined by dots: <code>header.payload.signature</code>.</p>
<ul>
<li><b>Header</b>: the signing algorithm (<code>alg</code>) and type (<code>typ</code>)</li>
<li><b>Payload</b>: data such as the user ID, role and expiry</li>
<li><b>Signature</b>: proves that the first two parts were not changed</li>
</ul>
<table class="table"><thead><tr><th>Claim</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>iss</code></td><td>Who issued it</td></tr><tr><td><code>sub</code></td><td>Who it is about, usually a user ID</td></tr><tr><td><code>aud</code></td><td>Who it is meant for</td></tr><tr><td><code>iat</code> / <code>nbf</code> / <code>exp</code></td><td>Issued / not valid before / expires (timestamps in seconds)</td></tr></tbody></table>`,
      },
      {
        h: "Anyone can read the payload",
        html: `<p>A JWT is not encrypted. It is only written in <a href="/en/coding/base64/">Base64</a>, which is why this tool can show it without a key. Never put passwords or other secrets in it.</p>`,
      },
      {
        h: "Decoding is not verifying",
        html: `<p>Being able to read a token does not mean you can trust it. Anyone can change the payload and build a new one. Your server must check the signature with the key, accept only the algorithms you expect, and check the expiry. Use this tool to look inside tokens during development.</p>`,
      },
    ],
    faq: [
      { q: "Is it safe to paste a real token?", a: "The token never leaves your browser. But an unexpired token works like a password, so be careful with screen sharing and screenshots." },
      { q: "Can it verify the signature?", a: "No. That needs the secret key, and pasting a key into a web page is not recommended. Verify it in your server code." },
      { q: "It says the token does not have three parts.", a: "It may be cut off, or it may be a session key rather than a JWT. Four dots mean an encrypted token (JWE), which cannot be read without the key." },
    ],
  },
  "cron-expression": {
    name: "Cron Expression Explainer",
    badge: "* *",
    desc: "See when a cron job runs",
    keywords: "cron expression explainer crontab translator cron parser cron schedule next run time spring scheduled github actions cron",
    title: "Cron Expression Explainer: Meaning and Next Run Times",
    lead: "Read a cron expression in plain words and see its next five runs",
    metaDesc:
      "See when a cron expression such as 0 9 * * 1-5 runs, in plain English, with the next run times. Supports five-field crontab and six-field Spring formats.",
    howto: [
      "Enter an expression. Its meaning, a description of each field and the next run times appear right away.",
      "New to cron? Press an <b>example</b> and change the numbers.",
      "If your server runs in UTC, as GitHub Actions does, turn on <b>Server time is UTC</b> to see the runs in your own time zone.",
    ],
    sections: [
      {
        h: "Field order and symbols",
        html: `<p>From the left: <b>minute (0–59), hour (0–23), day (1–31), month (1–12), weekday (0–7)</b>. Both 0 and 7 mean Sunday, and 1 is Monday.</p>
<table class="table"><thead><tr><th>Symbol</th><th>Example</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>*</code></td><td><code>* * * * *</code></td><td>Every minute</td></tr>
<tr><td><code>,</code></td><td><code>0 9,18 * * *</code></td><td>Every day at 9:00 and 18:00</td></tr>
<tr><td><code>-</code></td><td><code>0 9 * * 1-5</code></td><td>Monday to Friday at 9:00</td></tr>
<tr><td><code>/</code></td><td><code>*/10 * * * *</code></td><td>Every 10 minutes</td></tr></tbody></table>`,
      },
      {
        h: "Easy mistakes",
        html: `<ul>
<li><b>Setting both day and weekday</b>: crontab runs when either one matches. <code>0 0 13 * 5</code> is not Friday the 13th. It is every 13th and every Friday.</li>
<li><b><code>*/7</code> is not every 7 minutes.</b> It runs at 0, 7, 14 … 56 and starts again at the next hour, so the last gap is 4 minutes.</li>
<li><b><code>* 9 * * *</code></b> runs 60 times, every minute from 9:00 to 9:59. To run once, use <code>0 9 * * *</code>.</li>
</ul>`,
      },
      {
        h: "Differences between programs",
        html: `<ul>
<li><b>Linux crontab</b>: five fields, in the server's time zone.</li>
<li><b>GitHub Actions</b>: five fields, in UTC by default. Runs can start late at busy times.</li>
<li><b>Spring @Scheduled</b>: six fields with seconds first. Both the day and the weekday must match.</li>
<li><b>Quartz</b>: six or seven fields, with weekdays counted from 1 (Sunday). Six-field expressions here follow Spring, so for Quartz it is safer to write weekdays as <code>MON</code>.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Can cron run every 30 seconds?", a: "The shortest interval in five-field cron is one minute. Formats with seconds, such as Spring, can use <code>*/30 * * * * *</code>." },
      { q: "How do I run a job on the last day of the month?", a: "Standard cron has no symbol for it. A common way is to run on days 28–31 and have the script check whether tomorrow is the 1st. <code>L</code> works only in some programs such as Quartz and is not supported here." },
      { q: "Does it read shortcuts such as @daily?", a: "Yes: <code>@hourly</code>, <code>@daily</code>, <code>@weekly</code>, <code>@monthly</code> and <code>@yearly</code>." },
    ],
  },
  "css-gradient": {
    name: "CSS Gradient Generator",
    badge: "◐",
    desc: "Make gradient backgrounds",
    keywords: "css gradient generator linear gradient radial gradient conic gradient background color palette maker",
    title: "CSS Gradient Generator: Linear, Radial and Conic",
    lead: "Pick colors and an angle with a live preview, then copy the CSS",
    metaDesc:
      "Create linear, radial and conic gradients with a live preview and copy the CSS. Use up to six colors or start from 12 ready-made combinations.",
    howto: [
      "Press a suggested combination, or click a color box to choose your own. You can also type a color code.",
      "Use the sliders to set the angle and the position of each color. You can use two to six colors.",
      "Press <b>Copy CSS</b> and paste it into your stylesheet.",
    ],
    sections: [
      {
        h: "Three types of gradient",
        html: `<ul>
<li><b>Linear (linear-gradient)</b>: colors change in one direction. <code>0deg</code> goes up, <code>90deg</code> goes right and <code>180deg</code> goes down.</li>
<li><b>Radial (radial-gradient)</b>: colors spread out from the center.</li>
<li><b>Conic (conic-gradient)</b>: colors turn around the center. Useful for pie charts and color wheels.</li>
</ul>`,
      },
      {
        h: "When the middle looks muddy",
        html: `<p>Joining opposite colors such as blue and yellow gives a grayish middle. Put another color between them. Green or pink between blue and yellow looks much cleaner. <b>Add color</b> puts a new color in the widest gap, and you can then change it.</p>`,
      },
      {
        h: "Putting text on a gradient",
        html: `<p>Text has to be readable on both the lightest and the darkest part. Choose colors of similar brightness, or put a semi-transparent dark layer behind the text.</p>
<p>To fill the text itself with a gradient, add <code>background-clip: text;</code> and <code>color: transparent;</code> to the background.</p>`,
      },
    ],
    faq: [
      { q: "Does it work in every browser?", a: "Current versions of Chrome, Safari, Firefox and Edge support all three types. Prefixes such as <code>-webkit-</code> are not needed." },
      { q: "Can I get a hard edge instead of a smooth blend?", a: "Yes. Set two colors to the same position. With both at 50%, the background splits in half." },
      { q: "Can I save it as an image?", a: "This tool only creates code. A CSS gradient is lighter than an image file and stays sharp at any size." },
    ],
  },
  "css-shadow": {
    name: "CSS Shadow Generator",
    badge: "❏",
    desc: "box-shadow and text-shadow code",
    keywords: "css box shadow generator text shadow generator card shadow inset shadow glow neon css",
    title: "CSS Box Shadow Generator: box-shadow and text-shadow",
    lead: "Move the sliders to shape a shadow, then copy the CSS",
    metaDesc:
      "Create box-shadow and text-shadow by adjusting position, blur, spread and opacity with sliders. Start from ready-made card, floating and glow shadows.",
    howto: [
      "Choose a box shadow or a text shadow.",
      "Press a suggested shadow, then adjust its position, blur and opacity. The preview updates right away.",
      "Press <b>Copy CSS</b> and paste it into your stylesheet.",
    ],
    sections: [
      {
        h: "The order of box-shadow values",
        html: `<p><code>box-shadow: 0 8px 24px -4px rgba(20, 22, 27, 0.15);</code></p>
<ul>
<li><b>Horizontal and vertical offset</b>: positive values move right and down.</li>
<li><b>Blur</b>: larger is softer. Zero gives a sharp edge.</li>
<li><b>Spread</b>: makes the shadow larger or smaller. It can be left out.</li>
<li><b>Color</b>: a transparent <code>rgba()</code> color works on any background.</li>
</ul>
<p>Add <code>inset</code> in front for an inner shadow. <code>text-shadow</code> has no spread and no <code>inset</code>.</p>`,
      },
      {
        h: "Making shadows look natural",
        html: `<ul>
<li>Keep the horizontal offset at 0 and move the shadow down only, as if light comes from above.</li>
<li>Set the blur to two or three times the vertical offset, and start with a light opacity of 10–20%.</li>
<li>Keep every shadow on the page in the same direction.</li>
<li>For a softer look, join a small and a large shadow with a comma.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "My shadow is cut off.", a: "A parent element with <code>overflow: hidden</code> cuts it off. Remove that, or add enough padding." },
      { q: "The shadow disappears in dark mode.", a: "A black shadow is barely visible on a dark background. Use a thin border or a slightly lighter surface color instead." },
      { q: "Can the shadow follow the shape of a transparent PNG?", a: "<code>box-shadow</code> follows only the rectangle. Use <code>filter: drop-shadow(0 4px 8px rgba(0,0,0,.3));</code> to follow the image." },
    ],
  },
  "reaction-time": {
    name: "Reaction Time Test",
    badge: "⚡",
    desc: "How many ms is your reaction?",
    keywords: "reaction time test reflex speed ms click test game",
    title: "Reaction Time Test: Click When the Screen Changes",
    lead: "Press as soon as the screen turns green to measure your reaction time",
    metaDesc:
      "Click or tap the moment the screen turns green to measure your reaction time in milliseconds. Shows your average and best over five rounds.",
    howto: [
      "Press the large area to start. When it turns red, wait.",
      "Press as fast as you can the moment it turns <b>green</b>. If you press too early, you repeat that round.",
      "After five rounds you will see your average and best times. You can also use the space bar.",
    ],
    sections: [
      {
        h: "What is a typical reaction time?",
        html: `<p>Simple visual reaction time, pressing a button when you see a light, is generally reported as 200 to 300 ms (0.2 to 0.3 seconds) for adults. This test also includes display delay, mouse or touchscreen delay and browser processing time, so the same person can get results that differ by tens of milliseconds on different devices.</p>`,
      },
      {
        h: "Getting a more accurate result",
        html: `<ul>
<li>Measure several times on the same device in the same position and compare averages.</li>
<li>A wired mouse and a monitor with a high refresh rate (120 Hz or more) generally have less delay.</li>
<li>Phones often give slower results than computers because of touch delay.</li>
<li>Tiredness, lack of sleep and concentration also make a difference.</li>
</ul>`,
      },
      {
        h: "This is not a medical test",
        html: `<p>It is for fun and for comparing with your own results. A slow time does not mean there is something wrong with your health. If you have a medical concern, talk to a doctor.</p>`,
      },
    ],
    faq: [
      { q: "Is my best time saved?", a: "Only in this browser. You will not see it on another device or in another browser." },
      { q: "What happens if I press too early?", a: "You will see 'Too soon!' and that round is not recorded. Press again to repeat it." },
    ],
  },
  "typing-test": {
    name: "Typing Speed Test",
    badge: "WPM",
    desc: "Check your WPM and accuracy",
    keywords: "typing speed test wpm test typing test words per minute accuracy 1 minute typing test korean typing",
    title: "Typing Speed Test: Check Your WPM and Accuracy",
    lead: "Type the sentences to measure your speed and accuracy",
    metaDesc:
      "Measure your typing speed over 30 seconds, 1 minute or 3 minutes. See your WPM and accuracy live and compare with your best. English and Korean, no sign-up.",
    howto: [
      "Choose English or Korean and how long to type.",
      "Type the sentence shown. The timer starts with your first key.",
      "The next sentence appears when you finish one. Press <b>Enter</b> to skip ahead.",
      "When time is up, you will see your speed and accuracy. Only results with at least 80% accuracy count as your best.",
    ],
    sections: [
      {
        h: "How is WPM calculated?",
        html: `<p>WPM means words per minute. Because words differ in length, five characters count as one word, including spaces. Typing 300 correct characters in a minute is 60 WPM. Wrong characters are not counted.</p>`,
      },
      {
        h: "How Korean typing is counted",
        html: `<p>Korean speed is measured in key strokes, because one syllable takes several keys. <b>가</b> takes 2 strokes and <b>값</b> takes 4. Shift is not counted.</p>`,
      },
      {
        h: "How to type faster",
        html: `<ul>
<li>Rest your fingers on the home row (ASDF and JKL;) and look only at the screen.</li>
<li>Accuracy comes first. Fixing mistakes takes more time than typing slowly.</li>
<li>Ten minutes every day works better than one long session.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "What is a good typing speed?", a: "Around 40 WPM is a common figure for everyday typing, and 60 to 80 WPM is comfortable for most office work. Short tests usually give higher numbers than real work." },
      { q: "How is accuracy calculated?", a: "It is the share of typed characters that match the sentence. If you correct a mistake, only the corrected text counts. A skipped letter shifts everything after it, so fix it right away." },
      { q: "Can I use it on a phone?", a: "Yes. Type without autocomplete or suggestions, or the result will not match your real speed." },
      { q: "Are my results saved?", a: "Only your best result, and only in this browser. It is never sent anywhere, and you can remove it with Clear best result." },
    ],
  },
  "click-speed-test": {
    name: "Click Speed Test",
    badge: "CPS",
    desc: "How fast can you click?",
    keywords: "click speed test cps test clicks per second 5 second 10 second click test mouse clicker jitter butterfly",
    title: "Click Speed Test (CPS): 1, 5, 10 and 60 Seconds",
    lead: "See how many times you can click in a set time",
    metaDesc:
      "Measure your clicks per second (CPS) over 1, 5, 10, 30 or 60 seconds. Works with a mouse or touch and keeps your best result for each length.",
    howto: [
      "Choose a length. 5 and 10 seconds are the most common.",
      "Click the large area to start. The first click counts too.",
      "Keep clicking until time runs out to see your clicks per second.",
    ],
    sections: [
      {
        h: "What is CPS?",
        html: `<p>CPS means clicks per second. If you click 65 times in 10 seconds, your CPS is 6.5. Shorter tests give higher numbers, so compare results of the same length.</p>`,
      },
      {
        h: "Ways to click faster",
        html: `<ul>
<li><b>Normal clicking</b>: one index finger. The most controlled.</li>
<li><b>Jitter clicking</b>: tensing your arm so your finger shakes.</li>
<li><b>Butterfly clicking</b>: switching between two fingers.</li>
</ul>
<p>Tensing your hand can strain your wrist and fingers. Stop if it hurts or goes numb. Some games treat very fast clicking as an auto-clicker.</p>`,
      },
    ],
    faq: [
      { q: "What is an average CPS?", a: "It depends on the mouse and method, but normal clicking is often around 5 to 8. Test several times with the same mouse and look at the average." },
      { q: "One click is counted twice.", a: "A worn mouse switch can send two clicks for one press. If the count goes up by two even when you click slowly, check your mouse." },
      { q: "Does the right button count?", a: "No. Only the left button and touch are counted." },
      { q: "Are my results saved?", a: "Only your best result, and only in this browser. It is never sent anywhere, and you can remove it with Clear best result." },
    ],
  },
  "spacebar-test": {
    name: "Spacebar Speed Test",
    badge: "␣",
    desc: "How fast can you hit space?",
    keywords: "spacebar speed test spacebar counter space bar clicker test presses per second",
    title: "Spacebar Speed Test: Count Presses in 5, 10 or 60 Seconds",
    lead: "See how fast you can press the space bar",
    metaDesc:
      "Count how many times you press the space bar in 5, 10, 30 or 60 seconds. Holding the key counts once. On a phone, tap the screen instead.",
    howto: [
      "Choose a length.",
      "Press the space bar to start right away. On a phone or tablet, tap the large area.",
      "When time is up, you will see your presses per second. Wait a moment, then press space to get ready again.",
    ],
    sections: [
      {
        h: "Can I just hold it down?",
        html: `<p>Holding a key makes the computer send it again and again. This test ignores those repeats and counts only real presses, where you let go and press again.</p>`,
      },
      {
        h: "What affects your result",
        html: `<ul>
<li><b>Key travel</b>: keyboards with shallow keys are easier to press quickly.</li>
<li><b>Two thumbs</b>: alternating your thumbs can be faster.</li>
<li><b>Length</b>: your hand gets tired, so longer tests give lower numbers.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Nothing happens when I press space.", a: "If the cursor is in the search box, a space is typed there. Press the large area once and try again." },
      { q: "How do I check whether my space bar is broken?", a: "Use the <a href=\"/en/test/keyboard-test/\">keyboard test</a> to check every key." },
      { q: "Are my results saved?", a: "Only your best result, and only in this browser. It is never sent anywhere, and you can remove it with Clear best result." },
    ],
  },
  "aim-test": {
    name: "Aim Test",
    badge: "◎",
    desc: "Hit 30 targets fast",
    keywords: "aim test aim trainer mouse accuracy test fps aim practice target click",
    title: "Aim Test: Measure Mouse Speed and Accuracy",
    lead: "See how fast and accurately you can hit 30 targets",
    metaDesc:
      "Click 30 targets to measure your average time per target and your accuracy. Choose from three target sizes, each with its own best result.",
    howto: [
      "Choose a target size.",
      "Click the target in the middle to start. The next one appears somewhere else right away.",
      "After 30 targets you will see your average time and accuracy. Only results with at least 80% accuracy count as your best.",
    ],
    sections: [
      {
        h: "Reading your result",
        html: `<p>The time per target includes seeing it, moving the mouse and clicking. It is normal for it to be much longer than your <a href="/en/test/reaction-time/">reaction time</a>.</p>
<p>Missed clicks lower your accuracy, and the time until you hit the target still counts.</p>`,
      },
      {
        h: "Checking your mouse settings",
        html: `<ul>
<li>Pick one sensitivity and get used to it instead of changing it often.</li>
<li>If you often overshoot, lower it a little. If you have to move your arm too far, raise it a little.</li>
<li>Enhance pointer precision in Windows changes the distance with your speed. Many players turn it off.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Does it reflect my skill in games?", a: "It trains precise mouse movement, but games have different sensitivity, views and moving targets, so the results are not directly comparable." },
      { q: "Why is my result different on a phone?", a: "Tapping skips the mouse movement, so it is usually faster. Compare results from the same device." },
      { q: "Are my results saved?", a: "Only your best result, and only in this browser. It is never sent anywhere, and you can remove it with Clear best result." },
    ],
  },
  "keyboard-test": {
    name: "Keyboard Tester",
    badge: "⌨",
    desc: "Find keys that do not work",
    keywords: "keyboard tester keyboard test key test online key rollover ghosting nkro broken key checker",
    title: "Keyboard Tester: Check Every Key and Key Rollover",
    lead: "Press a key and see it light up on screen",
    metaDesc:
      "Check that every key on your keyboard works. Pressed keys light up right away, and you can see how many keys register at once. Handy for used keyboards and laptops.",
    howto: [
      "Press the keys one by one. A key is blue while held and green once it has been checked.",
      "If a key does not turn green, press it several times and at different angles.",
      "Press several keys together to see how many register under <b>Most at once</b>.",
    ],
    sections: [
      {
        h: "If a key does not respond",
        html: `<ul>
<li>Try another USB port or another computer. For a wireless keyboard, check the battery.</li>
<li>Turn it off and blow dust out from between the keys with compressed air.</li>
<li>If a whole row or area fails together, the circuit inside is the likely cause.</li>
<li>If the key lights up here but does not type, check your input settings or the program instead.</li>
</ul>`,
      },
      {
        h: "Key rollover and ghosting",
        html: `<p>Some keyboards miss a key when three or more are held, because keys share circuits. Hold a combination you use in games, such as W, A, Shift and Space, and check that all of them turn blue. Many USB keyboards register six regular keys by default, and N-key rollover models register more.</p>`,
      },
      {
        h: "Keys that may not show up",
        html: `<p>The Fn key is handled inside the keyboard, so a browser cannot see it. Your system may also take media keys, the Windows key and Print Screen first. If these do not light up, they are not necessarily broken.</p>`,
      },
    ],
    faq: [
      { q: "Does it work with a Mac or a different layout?", a: "Yes. Keys light up by their physical position on a US layout, so the letters on screen may differ from yours." },
      { q: "Are my key presses saved?", a: "No. They are only shown on screen and never saved or sent. Still, do not type a password here." },
      { q: "Does it work on a phone?", a: "Only with a Bluetooth keyboard. On-screen keyboards cannot be tested." },
    ],
  },
  "dead-pixel-test": {
    name: "Dead Pixel Test",
    badge: "▦",
    desc: "Fill the screen with solid colors",
    keywords: "dead pixel test stuck pixel hot pixel monitor test screen test backlight bleed burn in white screen black screen",
    title: "Dead Pixel Test: Find Dead, Stuck and Hot Pixels",
    lead: "Fill your screen with solid colors to find bad pixels and uneven spots",
    metaDesc:
      "Fill your whole screen with white, black, red, green, blue and more to find dead or stuck pixels, backlight bleed and burn-in on a monitor or phone.",
    howto: [
      "Wipe the screen with a soft cloth. Dust is easily mistaken for a bad pixel.",
      "Press <b>Start in full screen</b>. Click or press → to change the color.",
      "Look over the whole screen in each color. A dot that differs from the area around it is a bad pixel.",
      "Press Esc, or go past the last color, to finish.",
    ],
    sections: [
      {
        h: "Types of bad pixels",
        html: `<table class="table"><thead><tr><th>Type</th><th>Looks like</th><th>Easiest to see on</th></tr></thead><tbody>
<tr><td>Dead pixel</td><td>A black dot that is always off</td><td>White</td></tr>
<tr><td>Hot pixel</td><td>A bright dot that is always on</td><td>Black</td></tr>
<tr><td>Stuck pixel</td><td>A dot stuck on one color</td><td>Black, red, green, blue</td></tr></tbody></table>`,
      },
      {
        h: "Other things to check",
        html: `<ul>
<li><b>Backlight bleed</b>: in a dark room, look for bright edges on the black screen.</li>
<li><b>Burn-in</b>: look for traces of menus or text on gray or red. It happens mostly on OLED screens.</li>
<li><b>Uneven brightness</b>: look for patches on the gray screen.</li>
</ul>`,
      },
      {
        h: "Can I get a replacement?",
        html: `<p>Rules differ by maker and store. Some require a minimum number of bad pixels or count only those near the center. Check a new screen on the day it arrives, take a photo if you find one, and look up the return policy and deadline.</p>`,
      },
    ],
    faq: [
      { q: "How do I know it is not dust?", a: "Wipe gently with a dry cloth. If it stays, and is in the same place in every color, it is a pixel problem." },
      { q: "Can it be fixed?", a: "A stuck pixel sometimes recovers by itself, but a dead one rarely does. Pressing hard on the screen can make it worse." },
      { q: "Does it work on a phone?", a: "Yes. On devices without full-screen support, such as iPhones, the browser bars may stay visible." },
    ],
  },
  "mic-test": {
    name: "Mic Test",
    badge: "🎤",
    desc: "Check your mic right away",
    keywords: "mic test microphone test online check microphone headset mic not working zoom record playback",
    title: "Mic Test: Check Your Microphone Online",
    lead: "See whether your microphone picks up sound, and hear yourself back",
    metaDesc:
      "Check your microphone before a call or game. See the sound level and waveform live, then record 5 seconds and listen. Your voice is never sent anywhere.",
    howto: [
      "Press <b>Start mic test</b> and choose <b>Allow</b> when your browser asks.",
      "Say something. If the bar moves, sound is coming in.",
      "If you have several microphones, try another from the list.",
      "Use <b>Record 5 seconds and listen</b> to hear how you sound to others.",
    ],
    sections: [
      {
        h: "If the bar does not move",
        html: `<ol>
<li>Check the mute button on your headset or microphone.</li>
<li>Choose another microphone from the list. The wrong device being selected is the most common cause.</li>
<li><b>Windows</b>: go to Settings → Privacy &amp; security → Microphone and allow your browser.</li>
<li><b>Mac</b>: go to System Settings → Privacy &amp; Security → Microphone and turn on your browser.</li>
<li>Close any video call apps and try again.</li>
</ol>`,
      },
      {
        h: "If the sound is quiet or distorted",
        html: `<ul>
<li>Keep the microphone 10–20 cm (4–8 in) from your mouth, slightly to the side.</li>
<li>Raise the input volume in your system's sound settings.</li>
<li>If the bar is always full, the sound is distorting. Lower the input volume.</li>
<li>Bluetooth earphones normally lose sound quality while the microphone is in use.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Is my voice sent anywhere?", a: "No. It is processed in your browser, and the recording is gone when you close the page." },
      { q: "It works here but not in Zoom or Discord.", a: "Your microphone is fine. Check that the same microphone is selected as the input in that app." },
      { q: "My browser does not ask for permission.", a: "It was probably blocked before. Press the icon next to the address bar, allow the microphone and refresh." },
    ],
  },
  "webcam-test": {
    name: "Webcam Test",
    badge: "📷",
    desc: "Check your camera and resolution",
    keywords: "webcam test camera test online check webcam resolution fps laptop camera not working",
    title: "Webcam Test: Check Your Camera, Resolution and FPS",
    lead: "See whether your camera works, and its real resolution and frame rate",
    metaDesc:
      "Check your webcam before a video call. See the live picture, real resolution and frame rate, and save a photo. The video never leaves your browser.",
    howto: [
      "Press <b>Start webcam test</b> and choose <b>Allow</b> when your browser asks.",
      "If you see the picture, your camera works. Its resolution and frame rate are shown below.",
      "If you have several cameras, try another from the list.",
      "Press <b>Turn off webcam</b> when you finish. Closing the page also turns it off.",
    ],
    sections: [
      {
        h: "If there is no picture",
        html: `<ol>
<li>On a laptop, check for a camera cover or a key that turns the camera off.</li>
<li>Close apps that use the camera, such as Zoom or Teams. Often only one program can use it at a time.</li>
<li><b>Windows</b>: go to Settings → Privacy &amp; security → Camera and allow your browser.</li>
<li><b>Mac</b>: go to System Settings → Privacy &amp; Security → Camera and turn on your browser.</li>
<li>Plug a USB webcam directly into another port.</li>
</ol>`,
      },
      {
        h: "If the picture looks bad",
        html: `<ul>
<li>Put a light in front of you. With a window behind you, your face looks dark.</li>
<li>Clean the lens. Laptop cameras collect fingerprints easily.</li>
<li>In low light, cameras lower their frame rate and movement looks choppy.</li>
</ul>
<p>The resolution shown is what the browser really receives. This test asks for up to 1920×1080, so a 4K camera may show less than its maximum.</p>`,
      },
    ],
    faq: [
      { q: "Is my video sent anywhere?", a: "No. It is shown only in your browser. A photo is saved to your device only when you press the button." },
      { q: "Why is the picture reversed?", a: "It is flipped like a mirror. Turn that off to see yourself as others do." },
      { q: "The camera light stays on.", a: "Press Turn off webcam or close the page. If it is still on, another program is using the camera." },
    ],
  },
  "color-blind-test": {
    name: "Color Blind Test",
    badge: "74",
    desc: "Find the number in the dots",
    keywords: "color blind test colour blindness test red green color blind deuteranopia protanopia tritanopia dot plates ishihara style",
    title: "Color Blind Test: 12 Dot Plates, Red-Green and Blue-Yellow",
    lead: "Find the numbers hidden in the dots to check your color vision",
    metaDesc:
      "Find the numbers hidden in 12 dot plates for a quick check of red-green and blue-yellow color vision. New plates every time. For reference only, not a diagnosis.",
    howto: [
      "Turn up your brightness and turn off night mode.",
      "Choose the number you see. If you see none, press <b>I see no number</b>. Guessing makes the result less accurate.",
      "After 12 plates, you will see separate results for red-green and blue-yellow, with the answer to each plate.",
    ],
    sections: [
      {
        h: "How does it work?",
        html: `<p>Your eyes have three types of cone cells that respond mainly to red, green and blue light. If one is missing or weak, certain colors look alike.</p>
<p>The number and the background here are calculated to differ in the response of a single type of cone. Someone with a weak cone of that type will have trouble seeing the number. Each dot has a random brightness, so brightness alone does not give it away.</p>`,
      },
      {
        h: "Types of color blindness",
        html: `<ul>
<li><b>Red-green</b>: by far the most common. Reds, greens, browns and oranges are easy to confuse. It affects up to about 8% of men and 0.5% of women, depending on ancestry.</li>
<li><b>Blue-yellow</b>: rare. Blue and green, or yellow and pink, are easy to confuse.</li>
<li><b>Complete</b>: almost no color is seen. Very rare.</li>
</ul>
<p>It is usually inherited. If colors have started to look different to you, see an eye doctor, because it may be a sign of an eye condition.</p>`,
      },
      {
        h: "This is not a diagnosis",
        html: `<p>Every screen shows colors differently, so this result cannot tell you whether you are color blind. Someone with a mild form may still get every plate right. Tests for a license or a job must be done by an eye care professional with proper plates and equipment.</p>`,
      },
    ],
    faq: [
      { q: "I missed a few. Am I color blind?", a: "You can miss one or two because of your screen or attention. Try again on a bright screen, and see an eye doctor if you keep missing half or more of one type." },
      { q: "Is it the same as the Ishihara test?", a: "The idea is similar, but these plates are generated by this site and are not the same test." },
      { q: "Is my result saved?", a: "No. It is never saved or sent." },
    ],
  },
  "hearing-age-test": {
    name: "Hearing Age Test",
    badge: "👂",
    desc: "How high can you hear?",
    keywords: "hearing age test hearing test high frequency test mosquito tone hz range ear age",
    title: "Hearing Age Test: How High Can You Hear?",
    lead: "Listen to higher and higher tones to find your hearing age",
    metaDesc:
      "Listen to tones from 8,000 Hz up to 20,000 Hz and find the highest one you can hear. See a just-for-fun hearing age. Works best with earphones.",
    howto: [
      "Find a quiet place, put on earphones and turn your volume down.",
      "Press <b>Play reference tone</b> and adjust the volume until it is just comfortable. Do not change it after that.",
      "For each tone, press <b>I hear it</b> or <b>I do not hear it</b>. One round is silent.",
      "The test ends after two missed tones in a row.",
    ],
    sections: [
      {
        h: "Why do high sounds fade with age?",
        html: `<p>People are often said to hear from 20 Hz to 20,000 Hz, but the upper limit drops with age. The cells in the inner ear that handle high sounds weaken first. Frequent loud noise can speed this up.</p>`,
      },
      {
        h: "How the result is decided",
        html: `<table class="table"><thead><tr><th>Highest tone</th><th>Hearing age</th></tr></thead><tbody>
<tr><td>19,000 Hz or more</td><td>Teens</td></tr><tr><td>17,000 Hz or more</td><td>20s</td></tr><tr><td>16,000 Hz</td><td>30s</td></tr><tr><td>14,000 Hz or more</td><td>40s</td></tr><tr><td>12,000 Hz or more</td><td>50s</td></tr><tr><td>Lower</td><td>60s or older</td></tr></tbody></table>
<p>These are rough figures for fun. People of the same age differ a lot, and many earphones and speakers cannot play very high sounds well.</p>`,
      },
      {
        h: "Protecting your hearing",
        html: `<ul>
<li>Keep earphones at 60% of the maximum volume or less, and take a break every hour.</li>
<li>In noisy places, use noise cancelling instead of turning the volume up.</li>
<li>If your ears ring or your hearing suddenly drops, see a doctor quickly. Early treatment matters.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Is it the same as a clinic hearing test?", a: "No. A clinic mainly measures how quiet a sound you can hear from 250 to 8,000 Hz. This test only looks at how high you can hear." },
      { q: "My result is older than I am.", a: "Try different earphones. Laptop and phone speakers often cannot play sounds above 15,000 Hz well. If you have trouble following conversations, get a proper test." },
      { q: "Do Bluetooth earphones work?", a: "Yes, but some cut very high sounds during transmission, so the result may be lower than with wired ones." },
    ],
  },
  "memory-test": {
    name: "Memory Test",
    badge: "🧠",
    desc: "How much can you remember?",
    keywords: "memory test number memory test sequence memory test digit span short term memory brain test",
    title: "Memory Test: Number and Sequence Memory",
    lead: "See how many digits and steps you can remember",
    metaDesc:
      "Test your short-term memory with longer and longer numbers or a growing sequence of lights. Each level adds one more. Your best is kept for each test.",
    howto: [
      "Choose <b>Numbers</b> or <b>Sequence</b> and press Start.",
      "For numbers, remember the number shown and type it. Each correct answer adds a digit.",
      "For sequences, press the squares in the order they lit up. Each correct round adds one.",
      "The test ends at your first mistake. Your score is the last length you got right.",
    ],
    sections: [
      {
        h: "What is a normal score?",
        html: `<p>People are often said to hold about seven digits, give or take two, in mind at once. The figure became well known from a 1956 paper by the psychologist George Miller. Other studies suggest about four when items cannot be grouped.</p>
<p>Your result depends a lot on how you group digits, so do not read too much into one score.</p>`,
      },
      {
        h: "How to remember more",
        html: `<ul>
<li><b>Group them</b>: read digits in threes or fours like a phone number. Split 58203917 into 582, 039 and 17.</li>
<li><b>Say them</b>: repeat them in your head with a rhythm.</li>
<li><b>See a shape</b>: for sequences, picture the line that joins the squares.</li>
</ul>`,
      },
    ],
    faq: [
      { q: "Will practice improve my memory?", a: "Your score here goes up easily, but that does not mean everyday memory improves with it. Enough sleep and exercise help more." },
      { q: "Can it detect dementia?", a: "No. It is only for fun. If you are worried about your memory, talk to a doctor." },
      { q: "Are my results saved?", a: "Only your best result, and only in this browser. It is never sent anywhere, and you can remove it with Clear best result." },
    ],
  },
};
