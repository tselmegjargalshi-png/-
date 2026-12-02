// Бэлгийн иж бүрдэл — Монгол рекламын зураг үүсгэгч
// Ажиллуулах: node build.js   (Playwright + Chromium шаардлагатай)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ICON = {
  pen: '<path d="M4 20l4-1 11-11a2.1 2.1 0 00-3-3L5 16l-1 4z"/><path d="M14.5 6.5l3 3"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  palette: '<path d="M12 3a9 9 0 100 18c1.4 0 2-1 1.6-2-.5-1.3.3-2.5 1.7-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5z"/><circle cx="8" cy="11" r="1" /><circle cx="12" cy="7.5" r="1"/><circle cx="16" cy="10" r="1"/>',
  doc: '<path d="M7 3h8l4 4v14H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  truck: '<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>',
  percent: '<path d="M19 5L5 19"/><circle cx="7.2" cy="7.2" r="2"/><circle cx="16.8" cy="16.8" r="2"/>',
  notebook: '<path d="M6 3h12v18H6zM9 3v18M12 8h4"/>',
  thermos: '<path d="M9 3h6v3H9zM8 6h8v15H8zM8 11h8"/>',
  box: '<path d="M3 8l9-5 9 5v9l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v9"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
};

const THEMES = {
  navy:    { bg1:'#0a1a38', bg2:'#1d3f7b', ink:'#f6f2e8', muted:'rgba(246,242,232,.74)', h2:'#e3bd77', accent:'#e3bd77', accentInk:'#1a1204', ring:'rgba(255,255,255,.16)', glow:'rgba(110,155,255,.38)', dark:1 },
  black:   { bg1:'#08080a', bg2:'#25252c', ink:'#f5efe2', muted:'rgba(245,239,226,.72)', h2:'#d4ac5a', accent:'#d4ac5a', accentInk:'#1b1405', ring:'rgba(255,255,255,.14)', glow:'rgba(212,172,90,.26)', dark:1 },
  red:     { bg1:'#4f0511', bg2:'#c2152f', ink:'#fff4e6', muted:'rgba(255,244,230,.8)', h2:'#f8d99b', accent:'#f8d99b', accentInk:'#4a0a12', ring:'rgba(255,255,255,.2)', glow:'rgba(255,196,130,.4)', dark:1 },
  steel:   { bg1:'#111a29', bg2:'#3a4c69', ink:'#f1f4f9', muted:'rgba(241,244,249,.74)', h2:'#dcc9a0', accent:'#dcc9a0', accentInk:'#1a1608', ring:'rgba(255,255,255,.16)', glow:'rgba(160,195,240,.34)', dark:1 },
  sky:     { bg1:'#eaf3fc', bg2:'#9fc0e6', ink:'#0e2a55', muted:'rgba(14,42,85,.74)', h2:'#2b63b9', accent:'#0e2a55', accentInk:'#ffffff', ring:'rgba(14,42,85,.2)', glow:'rgba(255,255,255,.85)', dark:0 },
  blush:   { bg1:'#fff3f0', bg2:'#f1b9bf', ink:'#4d0f1c', muted:'rgba(77,15,28,.74)', h2:'#b3213b', accent:'#b3213b', accentInk:'#ffffff', ring:'rgba(77,15,28,.2)', glow:'rgba(255,255,255,.85)', dark:0 },
  espresso:{ bg1:'#150d09', bg2:'#432a1b', ink:'#f7ecdc', muted:'rgba(247,236,220,.74)', h2:'#e0a468', accent:'#e0a468', accentInk:'#1d0f05', ring:'rgba(255,255,255,.14)', glow:'rgba(224,164,104,.3)', dark:1 },
};

const SETS = {
  A: {
    eyebrow: 'БАЙГУУЛЛАГЫН БЭЛГИЙН ИЖ БҮРДЭЛ',
    h1: 'Өвөрмөц дизайн,', h2: 'гоёмсог бэлгийн хайрцаг',
    sub: () => 'Дэвтэр, үзэг, термос нэг хайрцагт багтсан иж бүрдэл',
    badge: ['ЛОГО', 'ҮНЭГҮЙ'],
    feats: [['pen','Бүрэн<br>захиалгаар'],['star','Логог<br>үнэгүй'],['palette','Дизайн<br>үнэгүй'],['doc','Нэхэмжлэх<br>үнэгүй'],['truck','Яаралтай<br>хүргэлт']],
  },
  B: {
    eyebrow: 'БАЙГУУЛЛАГЫН БЭЛГИЙН ИЖ БҮРДЭЛ',
    h1: 'Үйлдвэрээс шууд,', h2: 'мэргэжлийн захиалга',
    sub: () => 'Дэвтэр, үзэг, термос, таны брэндийн лого бүхий бэлэг',
    badge: ['ЛОГО', 'ЗАХИАЛГААР'],
    feats: [['palette','Дизайн<br>үнэгүй'],['percent','Их тоогоор<br>авбал хямд'],['star','Таны логог<br>хэвлэнэ']],
  },
  C: {
    eyebrow: 'ГУРВАН ЗҮЙЛТ БЭЛГИЙН ИЖ БҮРДЭЛ',
    h1: 'Гурван зүйлт', h2: 'бэлгийн иж бүрдэл',
    sub: (c) => `U хэлбэрийн товчтой дэвтэр, ${c} өнгө`,
    badge: ['A5', 'ДЭВТЭР'],
    feats: [['notebook','A5<br>дэвтэр'],['thermos','Термос<br>аяга'],['pen','Үзэг'],['box','Бэлгийн<br>хайрцаг'],['bag','Бэлгийн<br>уут']],
  },
};

const VARIANTS = [
  { n: 1, theme: 'navy',     set: 'A', color: 'хөх' },
  { n: 2, theme: 'black',    set: 'B', color: 'хар' },
  { n: 3, theme: 'red',      set: 'C', color: 'улаан' },
  { n: 4, theme: 'steel',    set: 'A', color: 'саарал' },
  { n: 5, theme: 'sky',      set: 'A', color: 'цэнхэр' },
  { n: 6, theme: 'blush',    set: 'C', color: 'ягаан' },
  { n: 7, theme: 'espresso', set: 'B', color: 'хүрэн' },
];

const LAYOUTS = {
  post: { name: 'fb-post', W: 1080, H: 1080, eyebrowTop: 46, h1Top: 82, h1: 64, h2: 54, subTop: 236, sub: 24,
    stageTop: 288, stageH: 566, cardW: 620, offset: 16, ringsTop: 570, glowY: 58,
    badge: 150, badgeR: -52, badgeT: -62, badgeB1: 40, badgeB1s: 50, badgeEm: 15, badgeEms: 13,
    featsTop: 872, featsH: 90, ico: 44, icoSvg: 24, lbl: 17, ctaB: 28, ctaH: 56, cta: 20 },
  portrait: { name: 'reklam', W: 1080, H: 1350, eyebrowTop: 70, h1Top: 118, h1: 78, h2: 68, subTop: 322, sub: 27,
    stageTop: 420, stageH: 700, cardW: 780, offset: 22, ringsTop: 770, glowY: 62,
    badge: 196, badgeR: -76, badgeT: -104, badgeB1: 50, badgeB1s: 62, badgeEm: 17, badgeEms: 20,
    featsTop: 1138, featsH: 104, ico: 48, icoSvg: 26, lbl: 19, ctaB: 34, ctaH: 62, cta: 22 },
};

function html(v, L) {
  const t = THEMES[v.theme], s = SETS[v.set];
  const cssVars = Object.entries({
    bg1: t.bg1, bg2: t.bg2, ink: t.ink, muted: t.muted, h2: t.h2,
    accent: t.accent, 'accent-ink': t.accentInk, ring: t.ring, glow: t.glow,
  }).map(([k, val]) => `--${k}:${val}`).join(';');
  const feats = s.feats.map(([ic, tx]) => `
      <div class="feat">
        <span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICON[ic]}</svg></span>
        <span class="lbl">${tx}</span>
      </div>`).join('');
  return `<!doctype html><html lang="mn"><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Noto+Serif+Display:wght@500;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${L.W}px;height:${L.H}px;overflow:hidden}
body{${cssVars};font-family:'Manrope','Inter',sans-serif;color:var(--ink)}
.canvas{position:relative;width:${L.W}px;height:${L.H}px;overflow:hidden;
  background:
    radial-gradient(900px 700px at 50% ${L.glowY}%, var(--glow), transparent 70%),
    linear-gradient(165deg,var(--bg1),var(--bg2))}
.grain{position:absolute;inset:0;opacity:${t.dark ? .09 : .06};mix-blend-mode:overlay;pointer-events:none}
.rings{position:absolute;left:50%;top:${L.ringsTop}px;width:1500px;height:1500px;transform:translate(-50%,-50%)}
.sweep{position:absolute;inset:0;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,${t.dark ? .05 : .28}) 46%,transparent 54%)}
.eyebrow{position:absolute;left:60px;right:60px;top:${L.eyebrowTop}px;display:flex;align-items:center;gap:18px;
  font-weight:700;font-size:21px;letter-spacing:.2em;color:var(--accent)}
.eyebrow i{flex:1;height:1.5px;background:var(--accent);opacity:.55}
.eyebrow b{width:10px;height:10px;border-radius:50%;background:var(--accent)}
h1{position:absolute;left:60px;right:60px;top:${L.h1Top}px;font-family:'Noto Serif Display',serif;font-weight:600;
  font-size:${L.h1}px;line-height:1.08;letter-spacing:-.01em}
h1 span{display:block;color:var(--h2);font-style:italic;font-size:${L.h2}px;white-space:nowrap;margin-top:4px}
.sub{position:absolute;left:60px;right:60px;top:${L.subTop}px;font-size:${L.sub}px;font-weight:500;line-height:1.4;color:var(--muted)}
.stage{position:absolute;left:0;right:0;top:${L.stageTop}px;height:${L.stageH}px;display:flex;align-items:center;justify-content:center}
.card{position:relative;width:${L.cardW}px}
.card::before{content:"";position:absolute;inset:0;transform:translate(${L.offset}px,${L.offset}px);border:2px solid var(--accent);opacity:.55;border-radius:22px}
.card img{position:relative;display:block;width:100%;border-radius:22px;
  box-shadow:0 60px 90px -30px rgba(0,0,0,.6),0 18px 30px -12px rgba(0,0,0,.35),0 0 0 1px rgba(255,255,255,.14)}
.badge{position:absolute;right:${L.badgeR}px;top:${L.badgeT}px;width:${L.badge}px;height:${L.badge}px;border-radius:50%;
  background:var(--accent);color:var(--accent-ink);display:flex;flex-direction:column;align-items:center;justify-content:center;
  transform:rotate(11deg);box-shadow:0 22px 40px -10px rgba(0,0,0,.5);text-align:center}
.badge::before{content:"";position:absolute;inset:9px;border-radius:50%;border:2px dashed currentColor;opacity:.5}
.badge b{font-family:'Noto Serif Display',serif;font-weight:700;font-size:${s.badge[0].length > 3 ? L.badgeB1 : L.badgeB1s}px;line-height:1}
.badge em{font-style:normal;font-weight:800;font-size:${s.badge[1].length > 7 ? L.badgeEm : L.badgeEms}px;letter-spacing:.14em;margin-top:8px}
.feats{position:absolute;left:60px;right:60px;top:${L.featsTop}px;height:${L.featsH}px;display:flex;justify-content:space-between;align-items:flex-start}
.feat{flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;position:relative}
.feat+.feat::before{content:"";position:absolute;left:0;top:8px;height:80px;width:1px;background:var(--ring)}
.ico{width:${L.ico}px;height:${L.ico}px;border-radius:50%;border:1.5px solid var(--accent);color:var(--accent);display:flex;align-items:center;justify-content:center}
.ico svg{width:${L.icoSvg}px;height:${L.icoSvg}px}
.lbl{font-weight:700;font-size:${L.lbl}px;line-height:1.22;text-align:center;color:var(--ink)}
.cta{position:absolute;left:50%;bottom:${L.ctaB}px;transform:translateX(-50%);height:${L.ctaH}px;padding:0 34px;border-radius:40px;
  background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;gap:14px;
  font-weight:800;font-size:${L.cta}px;letter-spacing:.04em;white-space:nowrap;box-shadow:0 14px 28px -10px rgba(0,0,0,.45)}
.cta svg{width:26px;height:26px}
</style></head><body>
<div class="canvas">
  <svg class="rings" viewBox="0 0 1500 1500" fill="none" stroke="var(--accent)">
    <circle cx="750" cy="750" r="740" stroke-opacity=".10" stroke-width="2"/>
    <circle cx="750" cy="750" r="620" stroke-opacity=".14" stroke-width="2"/>
    <circle cx="750" cy="750" r="500" stroke-opacity=".18" stroke-width="2" stroke-dasharray="3 14" stroke-linecap="round"/>
  </svg>
  <div class="sweep"></div>
  <svg class="grain" width="${L.W}" height="${L.H}"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>

  <div class="eyebrow"><b></b>${s.eyebrow}<i></i></div>
  <h1>${s.h1}<span>${s.h2}</span></h1>
  <p class="sub">${s.sub(v.color)}</p>

  <div class="stage"><div class="card">
    <img src="assets/product${v.n}.png" alt="">
    <div class="badge"><b>${s.badge[0]}</b><em>${s.badge[1]}</em></div>
  </div></div>

  <div class="feats">${feats}</div>
  <div class="cta">Захиалга өгөхийн тулд мессеж бичээрэй
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16M14 6l6 6-6 6"/></svg>
  </div>
</div></body></html>`;
}

(async () => {
  const dir = __dirname;
  const browser = await chromium.launch();
  for (const L of Object.values(LAYOUTS)) {
    const page = await browser.newPage({ viewport: { width: L.W, height: L.H }, deviceScaleFactor: 1 });
    for (const v of VARIANTS) {
      const top = path.join(dir, `${L.name}-${v.n}.html`);
      fs.writeFileSync(top, html(v, L));
      await page.goto('file://' + top, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(dir, `${L.name}-${v.n}.png`) });
      fs.unlinkSync(top);
      console.log('ok', L.name, v.n);
    }
    await page.close();
  }
  await browser.close();
})();
