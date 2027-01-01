/* 고정 페이지 영어 번역. data/pages.js 와 같은 slug 를 씁니다. */
const mail = (s) => `<a href="mailto:${s.contactEmail}">${s.contactEmail}</a>`;
const edate = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

const licenses = require("../licenses.js");

module.exports = [
  {
    slug: "about",
    title: "About mostTool",
    desc: "mostTool is a collection of free online tools that run in your browser with no installation or sign-up. Read about how we run the site and build our tools.",
    body: (s, tools, cats) => `
<p>mostTool is a collection of free online tools for everyday calculations and conversions, with <b>no installation or sign-up</b>. It is made for short, frequent jobs: fitting a character limit, checking an age for a form, or shrinking a photo to meet an upload limit.</p>

<h2>How we run the site</h2>
<ul>
<li><b>Everything runs in your browser.</b> The text, dates, photos and PDF files you enter are processed on your device and never sent to our server.</li>
<li><b>We explain the rules.</b> Results such as an age or a character count depend on the rule used. Each tool explains how it calculates and what is easy to mix up.</li>
<li><b>We only write what can be checked.</b> Explanations are based on sources such as laws and standards and are corrected when those change. Each tool page shows when it was last checked.</li>
<li><b>There are no accounts.</b> For your convenience, only things you may want to return to, such as dates in the military discharge calculator, are saved, and only in your browser.</li>
</ul>

<h2>Our tools</h2>
<p>We currently offer ${tools.length} tools.</p>
<ul>
${cats.map((c) => `<li><a href="/en/${c.id}/"><b>${c.full}</b></a>: ${tools.filter((t) => t.cat === c.id).map((t) => `<a href="/en/${c.id}/${t.slug}/">${t.name.replace(/&/g, "&amp;")}</a>`).join(", ")}</li>`).join("\n")}
</ul>

<h2>About the results</h2>
<p>Results are for reference and follow common rules. When the outcome matters, as with tax filings, legal deadlines or contracts, please also check official guidance. See our <a href="/en/terms/">Terms of Use</a> for details.</p>

<h2>Operator and contact</h2>
<ul>
<li>Operator: ${s.operator}</li>
<li>Email: ${mail(s)}</li>
</ul>
<p>If a calculation or explanation is wrong, or you need a tool we do not have, please <a href="/en/contact/">contact us</a>.</p>
`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    desc: "The mostTool privacy policy: what information is handled, how cookies and ads work, and how browser storage is used.",
    body: (s) => `
<p>${s.name} (the "Site", ${s.url.replace("https://", "")}) values your privacy and complies with applicable laws, including Korea's Personal Information Protection Act. This policy explains what information the Site handles and how.</p>
<p class="muted">This is an English translation provided for convenience. If it differs from the <a href="/privacy/" hreflang="ko">Korean version</a>, the Korean version applies.</p>

<h2>1. Accounts and personal information</h2>
<p>The Site has no accounts and does not ask for or collect personal information such as your name, phone number or address.</p>

<h2>2. What you enter in the tools</h2>
<p>Text, numbers, dates, photos and files you enter in the tools are <b>processed only in your browser</b>. They are not sent to or stored on the Site's server.</p>
<p>The mic and webcam tests use your microphone and camera only after you press start and allow it in your browser. Sound and video are also processed only in your browser, and access stops when you turn them off or close the page.</p>

<h2>3. Browser storage (localStorage)</h2>
<p>For your convenience, the following may be saved in your browser's storage. It stays on your device and is not sent to the Site.</p>
<ul>
<li>Recently used tools</li>
<li>Display mode (light or dark)</li>
<li>Things to pick up where you left off: dates in the military discharge calculator, recently used special characters and your best results in tests such as reaction time and typing speed</li>
</ul>
<p>You can delete it at any time by clearing site data in your browser settings.</p>

<h2>4. Information collected automatically</h2>
<p>The Site is hosted by Cloudflare. To provide and protect the service (for example, by blocking attacks), access records such as your IP address, browser type, time of access and requested page may be kept automatically on the hosting provider's servers. We do not use this information to identify individuals.</p>

<h2>5. Ads and cookies</h2>
<p>The Site may show Google AdSense ads to cover its running costs.</p>
<ul>
<li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this Site or other websites.</li>
<li>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this Site and other sites on the internet.</li>
<li>You can opt out of personalized ads in <a href="https://adssettings.google.com" rel="noopener" target="_blank">Google Ads Settings</a>. You can also opt out of third-party vendors' cookies for personalized ads at <a href="https://www.aboutads.info/choices/" rel="noopener" target="_blank">www.aboutads.info</a>.</li>
<li>To learn how Google uses this data, see <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">How Google uses information from sites that use its services</a>.</li>
</ul>
<p>You can block or delete cookies in your browser settings. The tools will still work, although ads may be less relevant.</p>

<h2>6. External services</h2>
<p>The Site uses Google Fonts. When fonts load, your browser connects to Google's servers, and information such as your IP address may be passed to Google.</p>

<h2>7. Children's privacy</h2>
<p>The Site does not collect personal information, including that of children under 14.</p>

<h2>8. Privacy contact</h2>
<ul>
<li>Contact: ${s.operator}</li>
<li>Email: ${mail(s)}</li>
</ul>
<p>In Korea, you can report or ask about a privacy violation at the Personal Information Infringement Report Center (privacy.kisa.or.kr, dial 118) or the Personal Information Dispute Mediation Committee (www.kopico.go.kr, 1833-6972).</p>

<h2>9. Changes to this policy</h2>
<p>This policy takes effect on ${edate(s.policyDate)}. Any changes will be announced on this page.</p>
`,
  },
  {
    slug: "terms",
    title: "Terms of Use",
    desc: "The mostTool terms of use: conditions for using the service and responsibility for the use of results.",
    body: (s) => `
<p class="muted">This is an English translation provided for convenience. If it differs from the <a href="/terms/" hreflang="ko">Korean version</a>, the Korean version applies.</p>

<h2>Article 1 (Purpose)</h2>
<p>These terms set out the conditions for using the online tools (the "Service") provided by ${s.name} (the "Site").</p>

<h2>Article 2 (The Service)</h2>
<p>The Site provides free tools that run in the browser, such as a character counter, everyday calculators and image and PDF conversion. Anyone can use the Service without signing up.</p>

<h2>Article 3 (Use of results)</h2>
<ol>
<li>Results of calculations and conversions are <b>for reference</b> and follow common rules.</li>
<li>For important matters such as tax filings, legal deadlines, contracts or medical decisions, you must also check official guidance from the relevant authority or a professional.</li>
<li>The Site works to provide accurate results but is not liable for damage arising from their use unless it is caused by the Site's intent or gross negligence.</li>
</ol>

<h2>Article 4 (Your responsibilities)</h2>
<p>You must not use the Service for unlawful purposes or interfere with its normal operation, for example through automated mass requests or by exploiting security vulnerabilities.</p>

<h2>Article 5 (Intellectual property)</h2>
<p>Rights to the Site's design, text and code belong to the Site. The open source libraries, fonts and data used by the Site are covered by <a href="/en/licenses/">their own licenses</a>. Rights to what you create with the tools, such as converted text or compressed photos, belong to you.</p>

<h2>Article 6 (Ads)</h2>
<p>The Site may show ads alongside the Service. Cookies related to ads are covered by the <a href="/en/privacy/">Privacy Policy</a>.</p>

<h2>Article 7 (Changes and suspension)</h2>
<p>The Site may add, change or discontinue tools as needed for its operation.</p>

<h2>Article 8 (Contact)</h2>
<p>Please send questions about these terms to ${mail(s)}.</p>

<p class="muted">Supplementary provision: these terms take effect on ${edate(s.policyDate)}.</p>
`,
  },
  {
    slug: "contact",
    title: "Contact",
    desc: "How to report a problem, suggest a tool or ask mostTool about advertising and partnerships.",
    body: (s) => `
<p>If a result or explanation is wrong, or there is a tool you would like to see, please email us at the address below. We will look into it, reply, and correct the tool or its explanation if needed.</p>

<div class="contact-card">
  <div class="k">Email</div>
  <div class="v">${mail(s)}</div>
  <div class="k">Operator</div>
  <div class="v">${s.operator}</div>
</div>

<h2>What to include</h2>
<ul>
<li><b>Reporting a problem</b>: the tool, what you entered, the result you got and the one you expected, and your device and browser (for example, Safari on iPhone or Chrome on Windows)</li>
<li><b>Suggesting a tool</b>: what you need and how you would use it</li>
<li><b>Advertising and partnerships</b>: your company name and proposal</li>
</ul>
<p>We use your email address and message only to reply and to solve the problem.</p>
`,
  },
  {
    slug: "licenses",
    title: "Open Source Licenses",
    desc: "The open source libraries, fonts and data used by mostTool, with the license for each.",
    body: () => `
<p>mostTool uses the open source libraries, fonts and data listed below. Thank you to everyone who made and shared them.</p>
${licenses(1)}
<p class="muted">QR Code is a registered trademark of DENSO WAVE INCORPORATED. Other names and trademarks belong to their respective owners.</p>
`,
  },
];
