// Launch: startup crisp. Tight grotesk headline, a hanging gutter for labels and
// the dateline, mono details, one acid-lime accent.

const INK = '#0c0e13';
const LIME = '#d4f53c';
const GREY = '#5b606b';
const LINE = '#dfe2e7';

export default {
  id: 'launch',
  label: 'Startup crisp',
  mood: 'A tight grotesk headline, a hanging label gutter, mono details and one lime accent.',
  fonts: [
    'Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800',
    'Hanken+Grotesk:ital,wght@0,300..800;1,300..800',
    'DM+Mono:wght@400;500',
  ],
  margin: { top: 22, x: 20, bottom: 24 },
  contact: 'end',
  pageText: `font:500 7pt "DM Mono",ui-monospace,monospace;color:${GREY};letter-spacing:.08em;text-transform:uppercase`,
  css: `
.theme-launch{--gutter:42mm;font-family:"Hanken Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;font-size:10.4pt;line-height:1.58;color:${INK}}
.theme-launch .pr-meta{display:flex;align-items:center;justify-content:space-between;gap:6mm;padding-bottom:5mm;border-bottom:1.4pt solid ${INK}}
.theme-launch .pr-id{display:flex;align-items:center;gap:3mm}
.theme-launch .pr-mark{display:grid;place-items:center;flex:none;width:9.5mm;height:9.5mm;border-radius:2mm;background:${LIME};font-family:"Bricolage Grotesque","Hanken Grotesk",sans-serif;font-weight:800;font-size:9.5pt;letter-spacing:-.02em}
.theme-launch .pr-org{font-family:"Bricolage Grotesque","Hanken Grotesk",sans-serif;font-weight:700;font-size:12.5pt;letter-spacing:-.01em;line-height:1.15}
.theme-launch .pr-kind{display:none}
.theme-launch .pr-release{display:flex;flex-direction:column;align-items:flex-end;gap:1.6mm;text-align:end}
.theme-launch .pr-status{padding:1.5mm 3mm;border-radius:1mm;background:${LIME};font-family:"DM Mono",ui-monospace,monospace;font-weight:500;font-size:7.6pt;letter-spacing:.09em;text-transform:uppercase;line-height:1.35}
.theme-launch .pr-ref{font-family:"DM Mono",ui-monospace,monospace;font-size:7.4pt;letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-launch .pr-headline{margin-top:13mm;font-family:"Bricolage Grotesque","Hanken Grotesk",sans-serif;font-weight:700;font-size:34pt;line-height:1.02;letter-spacing:-.028em;font-optical-sizing:auto;text-wrap:balance}
.theme-launch .pr-subhead{margin-top:6mm;margin-inline-start:var(--gutter);max-width:116mm;font-size:14pt;line-height:1.38;color:#323741}
.theme-launch .pr-body{position:relative;margin-top:10mm;margin-inline-start:var(--gutter)}
.theme-launch .pr-body p{margin-top:.8em}
.theme-launch .pr-body p:first-child{margin-top:0}
.theme-launch .pr-lead{position:relative;font-size:11.4pt;line-height:1.5}
.theme-launch .pr-dateline{position:absolute;inset-inline-start:calc(var(--gutter) * -1);top:.28em;width:calc(var(--gutter) - 7mm);font-family:"DM Mono",ui-monospace,monospace;font-weight:500;font-size:7.4pt;line-height:1.55;letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-launch .pr-dash{display:none}
.theme-launch .pr-body ul{margin-top:.8em}
.theme-launch .pr-body li::marker{color:${GREY}}
.theme-launch .pr-quote{margin:8mm 0;padding-inline-start:5.5mm;border-inline-start:1.4mm solid ${INK}}
.theme-launch .pr-quote-text{font-family:"Bricolage Grotesque","Hanken Grotesk",sans-serif;font-weight:500;font-size:15pt;line-height:1.32;letter-spacing:-.012em}
.theme-launch .qm{display:none}
.theme-launch .pr-quote-by{margin-top:3.2mm;font-family:"DM Mono",ui-monospace,monospace;font-size:7.4pt;letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-launch .by-name{color:${INK};font-weight:500}
.theme-launch .by-role::before{content:"  /  "}
.theme-launch .pr-about,.theme-launch .pr-contact{position:relative;margin-top:9mm;margin-inline-start:var(--gutter);padding-top:4.2mm;border-top:.7pt solid ${LINE}}
.theme-launch .pr-about h2,.theme-launch .pr-contact h2{position:absolute;inset-inline-start:calc(var(--gutter) * -1);top:4.8mm;width:calc(var(--gutter) - 7mm);font-family:"DM Mono",ui-monospace,monospace;font-weight:500;font-size:7.4pt;line-height:1.55;letter-spacing:.06em;text-transform:uppercase}
.theme-launch .pr-about p{font-size:9.6pt;line-height:1.55;color:#323741}
.theme-launch .pr-about p+p{margin-top:.6em}
.theme-launch .pr-people{display:flex;flex-wrap:wrap;gap:4mm 10mm;font-size:9.8pt;line-height:1.5}
.theme-launch .c-name{font-weight:700}
.theme-launch .c-role{color:${GREY}}
.theme-launch .c-k{margin-inline-end:1.6mm;font-family:"DM Mono",ui-monospace,monospace;font-size:7pt;letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-launch .pr-end{margin-top:10mm;margin-inline-start:var(--gutter);font-family:"DM Mono",ui-monospace,monospace;font-weight:500;font-size:9pt;letter-spacing:.35em}
`,
};
