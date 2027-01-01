/* 영어 페이지(/en/)의 사이트 문구와 카테고리. 구조·색상은 한국어 데이터를 그대로 씁니다. */
module.exports = {
  tagline: "Use them right in your browser, no sign-up needed",
  description:
    "Character counter, Korean age calculator, pyeong converter, image compressor and more. Free online tools that run in your browser with no sign-up.",
  // full: 제목·문장에 쓰는 이름 (한국어의 "텍스트 도구"에 해당)
  cats: {
    text: {
      name: "Text",
      full: "Text tools",
      title: "Text Tools: Character Counter, Special Characters, Korean Names",
      intro:
        "Check a character limit, copy special characters, or write Korean names and amounts for official documents. Your text is processed in your browser and never sent to a server.",
    },
    calc: {
      name: "Calculators",
      full: "Calculators",
      title: "Everyday Calculators: Korean Salary, Severance, Age, Pyeong",
      intro:
        "Calculations that come up when you check your pay, fill in forms or look for a home. Each page also explains how the result is worked out and which rules are easy to mix up.",
    },
    image: {
      name: "Images",
      full: "Image tools",
      title: "Image Tools: Compress and Resize Photos",
      intro:
        "Shrink photos that exceed an upload limit, or change their width and height to fit a required size. Photos are converted in your browser and never uploaded.",
    },
    pdf: {
      name: "PDF",
      full: "PDF tools",
      title: "PDF Tools: Merge, Split, Compress and Convert",
      intro:
        "Merge, split, compress or rotate PDFs, and convert between PDFs and photos. Your documents are processed in your browser and never uploaded, even sensitive ones.",
    },
    util: {
      name: "Utilities",
      full: "Utilities",
      title: "Utilities: Passwords, QR Codes, Random Draws, Lunar Dates",
      intro: "Create passwords and QR codes, convert units and lunar dates, or pick teams, seats and winners fairly.",
    },
    coding: {
      name: "Coding",
      full: "Coding tools",
      title: "Coding Tools: JSON Formatter, Regex Tester, Base64, Timestamps",
      intro:
        "Handy tools for building web pages and apps. Check JSON and JWTs, test regular expressions and cron schedules, and create CSS colors, gradients and shadows. Nothing you enter is sent to a server.",
    },
    test: {
      name: "Tests",
      full: "Tests",
      title: "Tests: Typing Speed, CPS, Keyboard, Mic and Color Vision",
      intro:
        "Measure your typing speed, reaction time and memory, or check your keyboard, screen, microphone and webcam. Results depend on your device, so measure several times on the same one.",
    },
  },
};
