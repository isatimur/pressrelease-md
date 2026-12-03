// Gov: government formal. A letterhead with a seal, a navy double rule, a boxed
// release line with the contact beside it, justified serif text and gold hairlines.

const NAVY = '#16315c';
const STEEL = '#55637c';
const GOLD = '#a9863a';

export default {
  id: 'gov',
  label: 'Government formal',
  mood: 'A letterhead and seal, a navy double rule, a boxed release line with the contact beside it, justified serif text.',
  fonts: ['Public+Sans:ital,wght@0,400..800;1,400..700', 'Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..700'],
  margin: { top: 24, x: 23, bottom: 26 },
  contact: 'top',
  pageText: `font:600 7.2pt "Public Sans","Helvetica Neue",Arial,sans-serif;color:${STEEL};letter-spacing:.1em;text-transform:uppercase`,
  css: `
.theme-gov{font-family:"Source Serif 4","Source Serif Pro",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:10.5pt;line-height:1.56;color:#1b1f27}
.theme-gov .pr-meta{display:grid;grid-template-columns:minmax(0,1fr) 64mm;grid-template-areas:"id id" "release contact";column-gap:9mm;align-items:start}
.theme-gov .pr-id{grid-area:id;display:grid;grid-template-columns:15mm minmax(0,1fr);column-gap:5mm;align-items:center;padding-bottom:4.5mm;border-bottom:2.4pt solid ${NAVY}}
.theme-gov .pr-mark{grid-row:1 / span 2;display:grid;place-items:center;width:15mm;height:15mm;border-radius:50%;background:${NAVY};color:#fff;font-family:"Public Sans",Arial,sans-serif;font-weight:800;font-size:11pt;box-shadow:0 0 0 .8mm #fff,0 0 0 1.3mm ${NAVY}}
.theme-gov .pr-org{font-family:"Public Sans",Arial,sans-serif;font-weight:800;font-size:13pt;line-height:1.18;letter-spacing:.05em;text-transform:uppercase;color:${NAVY}}
.theme-gov .pr-kind{margin-top:1.2mm;font-family:"Public Sans",Arial,sans-serif;font-weight:600;font-size:7.8pt;letter-spacing:.24em;text-transform:uppercase;color:${STEEL}}
.theme-gov .pr-release{grid-area:release;margin-top:1.5mm;padding-top:4mm;border-top:.7pt solid ${NAVY}}
.theme-gov .pr-status{display:inline-block;max-width:100%;padding:1.7mm 3.2mm;border:1.2pt solid ${NAVY};font-family:"Public Sans",Arial,sans-serif;font-weight:800;font-size:8.6pt;letter-spacing:.1em;text-transform:uppercase;line-height:1.4;color:${NAVY}}
.theme-gov .pr-ref{margin-top:3mm;font-family:"Public Sans",Arial,sans-serif;font-weight:500;font-size:8.6pt;color:${STEEL}}
.theme-gov .pr-ref-k{font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.theme-gov .pr-contact{grid-area:contact;margin-top:1.5mm;padding-top:4mm;border-top:.7pt solid ${NAVY};font-family:"Public Sans",Arial,sans-serif;font-size:8.6pt;line-height:1.45}
.theme-gov .pr-contact h2{margin-bottom:1.6mm;font-weight:700;font-size:7.6pt;letter-spacing:.16em;text-transform:uppercase;color:${NAVY}}
.theme-gov .pr-person+.pr-person{margin-top:2.4mm}
.theme-gov .c-name{font-weight:700}
.theme-gov .c-role{color:${STEEL}}
.theme-gov .c-k{margin-inline-end:1.4mm;font-weight:600;color:${NAVY}}
.theme-gov .pr-headline{margin-top:11mm;font-family:"Public Sans",Arial,sans-serif;font-weight:800;font-size:23pt;line-height:1.14;letter-spacing:-.012em;color:${NAVY};text-wrap:balance}
.theme-gov .pr-subhead{margin-top:3.5mm;font-style:italic;font-size:13.5pt;line-height:1.42;color:#3a4558}
.theme-gov .pr-body{margin-top:8mm;text-align:justify;hyphens:auto}
.theme-gov .pr-body p{margin-top:.75em}
.theme-gov .pr-body p:first-child{margin-top:0}
.theme-gov .pr-dateline{font-weight:700}
.theme-gov .pr-quote{margin:6mm 9mm;padding-inline-start:5mm;border-inline-start:2pt solid ${GOLD}}
.theme-gov .pr-quote-text{font-style:italic}
.theme-gov .pr-quote-by{margin-top:1.8mm;font-family:"Public Sans",Arial,sans-serif;font-size:8.6pt;color:${STEEL}}
.theme-gov .pr-quote-by::before{content:"— "}
.theme-gov .by-name{font-weight:700;color:#1b1f27}
.theme-gov .by-role::before{content:", "}
.theme-gov .pr-about{margin-top:9mm;padding-top:4mm;border-top:.9pt solid ${NAVY};font-size:9.8pt;line-height:1.52;text-align:justify;hyphens:auto}
.theme-gov .pr-about h2{margin-bottom:1.8mm;font-family:"Public Sans",Arial,sans-serif;font-weight:700;font-size:8.6pt;letter-spacing:.14em;text-transform:uppercase;color:${NAVY};text-align:start}
.theme-gov .pr-about p+p{margin-top:.55em}
.theme-gov .pr-end{margin-top:9mm;text-align:center;font-family:"Public Sans",Arial,sans-serif;font-weight:700;font-size:10pt;letter-spacing:.55em;padding-inline-start:.55em;color:${NAVY}}
`,
};
