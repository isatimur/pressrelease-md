// Civic: nonprofit warm. A deep green banner, a soft serif headline, pull quotes
// with a marigold mark, and the boilerplate in a sage panel.

const GREEN = '#17503a';
const DEEP = '#0e3a29';
const GOLD = '#f2a93b';
const SAGE = '#e8f0e5';
const INK = '#1c2a24';
const MUTE = '#4c5d54';

export default {
  id: 'civic',
  label: 'Nonprofit warm',
  mood: 'A green banner, a soft serif headline, marigold pull quotes and a sage panel for the story behind the work.',
  fonts: ['Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..800', 'Figtree:ital,wght@0,400..800;1,400..800'],
  margin: { top: 22, x: 22, bottom: 24 },
  contact: 'end',
  pageText: `font:600 7.5pt "Figtree","Helvetica Neue",Arial,sans-serif;color:${GREEN};letter-spacing:.06em`,
  css: `
.theme-civic{font-family:"Figtree","Nunito Sans",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;font-size:10.6pt;line-height:1.62;color:${INK}}
.theme-civic .pr-meta{display:flex;align-items:center;justify-content:space-between;gap:6mm;padding:5mm 7mm;border-radius:3mm;background:${GREEN};color:#fff}
.theme-civic .pr-id{display:flex;align-items:center;gap:3.5mm}
.theme-civic .pr-mark{display:grid;place-items:center;flex:none;width:10.5mm;height:10.5mm;border-radius:50%;background:${GOLD};color:${DEEP};font-family:"Fraunces",Georgia,serif;font-weight:700;font-size:10pt}
.theme-civic .pr-org{font-family:"Fraunces",Georgia,serif;font-weight:600;font-size:13pt;line-height:1.2}
.theme-civic .pr-kind{display:none}
.theme-civic .pr-release{text-align:end}
.theme-civic .pr-status{font-weight:700;font-size:7.8pt;letter-spacing:.13em;text-transform:uppercase;color:${GOLD};line-height:1.45}
.theme-civic .pr-ref{margin-top:1mm;font-size:8pt;color:#cfe3d6}
.theme-civic .pr-headline{margin-top:13mm;font-family:"Fraunces",Georgia,serif;font-weight:650;font-size:29pt;line-height:1.1;letter-spacing:-.016em;color:${GREEN};text-wrap:balance}
.theme-civic .pr-headline::before{content:"";display:block;width:16mm;height:1.7mm;margin-bottom:5.5mm;border-radius:1mm;background:${GOLD}}
.theme-civic .pr-subhead{margin-top:4.5mm;font-size:14pt;line-height:1.42;color:${MUTE}}
.theme-civic .pr-body{margin-top:9mm}
.theme-civic .pr-body p{margin-top:.8em}
.theme-civic .pr-body p:first-child{margin-top:0}
.theme-civic .pr-body li::marker{color:${GOLD}}
.theme-civic .pr-dateline{font-weight:700;color:${GREEN}}
.theme-civic .pr-dash{font-weight:700;color:${GOLD}}
.theme-civic .pr-quote{position:relative;margin:9mm 0 9mm 5mm;padding-inline-start:9mm}
.theme-civic .pr-quote::before{content:"“";position:absolute;inset-inline-start:-2mm;top:-5.5mm;font-family:"Fraunces",Georgia,serif;font-weight:700;font-size:58pt;line-height:1;color:${GOLD}}
.theme-civic .qm{display:none}
.theme-civic .pr-quote-text{font-family:"Fraunces",Georgia,serif;font-style:italic;font-weight:400;font-size:15.5pt;line-height:1.36;color:${GREEN}}
.theme-civic .pr-quote-by{margin-top:3mm;font-size:9.5pt;color:${MUTE}}
.theme-civic .by-name{font-weight:700;color:${INK}}
.theme-civic .by-role::before{content:", "}
.theme-civic .pr-about{margin-top:9mm;padding:6mm 7mm;border-radius:3mm;background:${SAGE};font-size:9.8pt;line-height:1.58}
.theme-civic .pr-about h2{margin-bottom:2.2mm;font-family:"Fraunces",Georgia,serif;font-weight:650;font-size:13pt;color:${GREEN}}
.theme-civic .pr-about p+p{margin-top:.6em}
.theme-civic .pr-contact{margin-top:7mm;padding-inline-start:5mm;border-inline-start:1.5mm solid ${GOLD}}
.theme-civic .pr-contact h2{margin-bottom:2mm;font-size:7.8pt;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${GREEN}}
.theme-civic .pr-people{display:flex;flex-wrap:wrap;gap:3mm 12mm;font-size:9.8pt;line-height:1.5}
.theme-civic .c-name{font-weight:700}
.theme-civic .c-role{color:${MUTE}}
.theme-civic .c-k{margin-inline-end:1.5mm;font-size:8pt;font-weight:600;color:${GREEN}}
.theme-civic .pr-end{margin-top:9mm;text-align:center;font-weight:700;font-size:11pt;letter-spacing:.55em;padding-inline-start:.55em;color:${GREEN}}
`,
};
