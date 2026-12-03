// Gallery: arts editorial. Wide margins, a Didone headline, tracked Jost labels,
// centred pull quotes and a single ultramarine accent.

const INK = '#15140f';
const BLUE = '#1d34c8';
const GREY = '#6a6a64';

export default {
  id: 'gallery',
  label: 'Gallery editorial',
  mood: 'Wide margins, a high-contrast headline, centred quotes and a single ultramarine accent.',
  fonts: [
    'Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900',
    'Newsreader:ital,opsz,wght@0,6..72,300..800;1,6..72,300..800',
    'Jost:wght@400;500;600',
  ],
  margin: { top: 26, x: 32, bottom: 28 },
  contact: 'end',
  pageText: `font:400 6.8pt "Jost","Helvetica Neue",Arial,sans-serif;color:${GREY};letter-spacing:.22em;text-transform:uppercase`,
  css: `
.theme-gallery{font-family:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:11pt;line-height:1.72;color:${INK};font-optical-sizing:auto}
.theme-gallery .pr-head{text-align:center}
.theme-gallery .pr-meta{display:block;padding-bottom:9mm;border-bottom:.5pt solid ${INK}}
.theme-gallery .pr-id{display:block}
.theme-gallery .pr-mark{display:none}
.theme-gallery .pr-org{font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-weight:500;font-size:8.6pt;letter-spacing:.36em;text-transform:uppercase;line-height:1.5}
.theme-gallery .pr-kind{margin-top:1.8mm;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-size:7.2pt;letter-spacing:.32em;text-transform:uppercase;color:${GREY}}
.theme-gallery .pr-release{margin-top:9mm}
.theme-gallery .pr-status{font-style:italic;font-size:10.5pt;line-height:1.4;color:${BLUE}}
.theme-gallery .pr-ref{margin-top:1.4mm;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-size:7.2pt;letter-spacing:.22em;text-transform:uppercase;color:${GREY}}
.theme-gallery .pr-headline{margin-top:16mm;font-family:"Bodoni Moda","Didot","Bodoni 72",Georgia,serif;font-weight:500;font-size:31pt;line-height:1.1;letter-spacing:-.006em;font-optical-sizing:auto;text-wrap:balance}
.theme-gallery .pr-subhead{max-width:118mm;margin:5.5mm auto 0;font-style:italic;font-size:14pt;line-height:1.45;color:#44433d;text-wrap:balance}
.theme-gallery .pr-head::after{content:"";display:block;width:14mm;height:1pt;margin:11mm auto 0;background:${BLUE}}
.theme-gallery .pr-body{margin-top:12mm}
.theme-gallery .pr-body p{margin-top:.95em}
.theme-gallery .pr-body p:first-child{margin-top:0}
.theme-gallery .pr-body li::marker{color:${BLUE}}
.theme-gallery .pr-dateline{font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-weight:500;font-size:8pt;letter-spacing:.2em;text-transform:uppercase}
.theme-gallery .pr-dash{margin:0 .25em;color:${BLUE}}
.theme-gallery .pr-quote{margin:11mm 6mm;text-align:center}
.theme-gallery .pr-quote-text{font-family:"Bodoni Moda","Didot","Bodoni 72",Georgia,serif;font-style:italic;font-weight:400;font-size:16pt;line-height:1.42}
.theme-gallery .qm{color:${BLUE}}
.theme-gallery .pr-quote-by{margin-top:4mm;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-size:7.6pt;letter-spacing:.24em;text-transform:uppercase;color:${GREY}}
.theme-gallery .by-name{color:${INK};font-weight:500}
.theme-gallery .by-role::before{content:"  ·  "}
.theme-gallery .pr-about{margin-top:14mm;padding-top:7mm;border-top:.5pt solid ${INK};font-size:10pt;line-height:1.66;color:#2f2e29}
.theme-gallery .pr-about h2,.theme-gallery .pr-contact h2{margin-bottom:3mm;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-weight:500;font-size:7.6pt;letter-spacing:.32em;text-transform:uppercase;color:${INK}}
.theme-gallery .pr-about p+p{margin-top:.6em}
.theme-gallery .pr-contact{margin-top:9mm;font-size:10pt;line-height:1.6}
.theme-gallery .pr-people{display:flex;flex-wrap:wrap;gap:3mm 14mm}
.theme-gallery .c-name{font-weight:600}
.theme-gallery .c-role{font-style:italic;color:${GREY}}
.theme-gallery .c-k{margin-inline-end:1.6mm;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-size:7pt;letter-spacing:.2em;text-transform:uppercase;color:${GREY}}
.theme-gallery .pr-end{margin-top:15mm;text-align:center;font-family:"Jost","Helvetica Neue",Arial,sans-serif;font-weight:400;font-size:9pt;letter-spacing:.7em;padding-inline-start:.7em;color:${BLUE}}
`,
};
