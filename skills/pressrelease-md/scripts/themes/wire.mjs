// Wire: the newswire classic. Times-style serif, centred Baskerville headline,
// typewriter-style paragraph indents, contact block at the top right, a double rule.

const INK = '#111111';
const MUTE = '#4a4a4a';

export default {
  id: 'wire',
  label: 'Newswire classic',
  mood: 'The format editors expect: serif type, centred headline, indented paragraphs, contact at the top right.',
  fonts: ['Libre+Baskerville:ital,wght@0,400..700;1,400..700', 'Tinos:ital,wght@0,400;0,700;1,400;1,700'],
  margin: { top: 26, x: 26, bottom: 26 },
  contact: 'top',
  pageText: `font:400 8pt "Tinos","Times New Roman",serif;color:${MUTE};letter-spacing:.03em`,
  css: `
.theme-wire{font-family:"Tinos","Times New Roman",Times,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:11.5pt;line-height:1.62;color:${INK}}
.theme-wire .pr-head{padding-bottom:7mm;border-bottom:3pt double ${INK}}
.theme-wire .pr-meta{display:grid;grid-template-columns:minmax(0,1fr) 62mm;column-gap:10mm;align-items:start;padding-bottom:5mm;border-bottom:.6pt solid ${INK}}
.theme-wire .pr-id{grid-column:1;grid-row:1}
.theme-wire .pr-mark{display:none}
.theme-wire .pr-org{font-family:"Libre Baskerville","Baskerville",Georgia,serif;font-weight:700;font-size:12.5pt;line-height:1.25}
.theme-wire .pr-kind{margin-top:1.2mm;font-size:8.5pt;letter-spacing:.24em;text-transform:uppercase;color:${MUTE}}
.theme-wire .pr-release{grid-column:1;grid-row:2;margin-top:8mm}
.theme-wire .pr-status{font-weight:700;font-size:11pt;letter-spacing:.07em;text-transform:uppercase}
.theme-wire .pr-ref{margin-top:1.2mm;font-size:9.5pt;color:${MUTE}}
.theme-wire .pr-contact{grid-column:2;grid-row:1 / span 2;font-size:9.5pt;line-height:1.42;text-align:end}
.theme-wire .pr-contact h2{margin-bottom:1.6mm;font-size:8pt;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.theme-wire .pr-person+.pr-person{margin-top:2.4mm}
.theme-wire .c-name{font-weight:700}
.theme-wire .c-role{font-style:italic}
.theme-wire .c-k{display:none}
.theme-wire .pr-headline{margin-top:10mm;font-family:"Libre Baskerville","Baskerville",Georgia,serif;font-weight:700;font-size:21pt;line-height:1.25;text-align:center;text-wrap:balance}
.theme-wire .pr-subhead{margin:4mm auto 0;max-width:132mm;font-style:italic;font-size:13.5pt;line-height:1.42;text-align:center;color:#2b2b2b;text-wrap:balance}
.theme-wire .pr-body{margin-top:9mm;text-align:justify;hyphens:auto}
.theme-wire .pr-body p{margin:0;text-indent:9mm}
.theme-wire .pr-body p.pr-lead{text-indent:0}
.theme-wire .pr-body ul{margin:1.5mm 0 1.5mm 9mm}
.theme-wire .pr-dateline{font-weight:700}
.theme-wire .pr-quote{margin:4.5mm 13mm}
.theme-wire .pr-quote-text{font-style:italic;text-indent:0}
.theme-wire .pr-quote-by{margin-top:1.2mm;font-size:10pt;text-align:end}
.theme-wire .pr-quote-by::before{content:"— "}
.theme-wire .by-name{font-weight:700}
.theme-wire .by-role::before{content:", "}
.theme-wire .pr-about{margin-top:10mm;padding-top:4.5mm;border-top:.6pt solid ${INK};font-size:10.5pt;line-height:1.55;text-align:justify;hyphens:auto}
.theme-wire .pr-about h2{margin-bottom:1.8mm;font-family:"Libre Baskerville","Baskerville",Georgia,serif;font-size:10.5pt;font-weight:700;text-align:start}
.theme-wire .pr-about p+p{margin-top:.6em}
.theme-wire .pr-end{margin-top:9mm;text-align:center;font-weight:700;font-size:12pt;letter-spacing:.55em;padding-inline-start:.55em}
`,
};
