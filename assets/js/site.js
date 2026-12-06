/* Rendert alle Seiten aus den YAML-Dateien in /content.
   Normalerweise musst du hier nichts ändern – Texte & Projekte stehen in /content. */
document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const txt = s => esc(String(s == null ? '' : s).trim()).replace(/\\n|\n/g, '<br>');
const pair = a => Array.isArray(a) ? [a[0], a.slice(1).join(', ')] : [a.title || a.label, a.text || a.url];
const purl = slug => 'p/' + encodeURIComponent(slug) + '/';
const here = h => (/impressum|privacy|notfound/.test(document.body.dataset.page) && h === '#contact') ? 'index.html#contact' : location.pathname + h;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = n => String(n).split('').map(d => SUP[+d] || d).join('');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Sprache (EN / DE) ----------
   Deutsche Texte liegen in content/de/ (gleiche Dateinamen wie in content/).
   Fehlt dort eine Datei, wird automatisch die englische genommen. */
const LANGS = ['en', 'de'];
let LANG = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) { try { localStorage.setItem('lang', q); } catch (e) {} return q; }
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch (e) {}
  return 'en';
})();
const UI = {
  de: {
    'Work': 'Arbeiten', 'About': 'Über mich', 'Contact': 'Kontakt', 'Main navigation': 'Hauptnavigation', 'Switch language': 'Sprache wechseln',
    'Copy e-mail': 'E-Mail kopieren', 'Copied': 'Kopiert', 'Write an e-mail': 'E-Mail schreiben', 'Back to top': 'Nach oben',
    'See work': 'Arbeiten ansehen', 'About me': 'Über mich', 'More about me': 'Mehr über mich', 'Selected work': 'Ausgewählte Arbeiten', 'More work': 'Weitere Projekte',
    'Research interests': 'Forschungsinteressen', 'Research question': 'Forschungsfrage', 'View project': 'Projekt ansehen',
    'Portrait of': 'Porträt von', 'Project not found.': 'Projekt nicht gefunden.', 'All projects': 'Alle Projekte',
    'Play project video': 'Projektvideo abspielen', 'Play video': 'Video abspielen', 'Loads from YouTube after the click.': 'Lädt erst nach dem Klick von YouTube.',
    'Watch on YouTube': 'Auf YouTube ansehen', 'Project video': 'Projektvideo', 'Next project': 'Nächstes Projekt', 'Thesis by': 'Thesis von',
    'CV as PDF': 'Lebenslauf als PDF', 'Portfolio': 'Portfolio', 'Portfolio as PDF': 'Portfolio als PDF (12 Seiten)', 'Master’s thesis': 'Masterarbeit', 'Read SOMNIA online': 'SOMNIA online lesen', 'Download PDF': 'PDF herunterladen', 'Print': 'Drucken', 'CV': 'Lebenslauf',
    'Education': 'Ausbildung', 'Experience': 'Erfahrung', 'Skills': 'Fähigkeiten', 'Workshops & more': 'Workshops & mehr',
    'Languages': 'Sprachen', 'Looking for': 'Ich suche', 'Profile': 'Profil', 'Email': 'E-Mail',
    'This page fell asleep.': 'Diese Seite ist eingeschlafen.',
    'The link is wrong, or the page is somewhere in REM sleep. Better not wake it.': 'Der Link ist falsch, oder die Seite steckt irgendwo im REM-Schlaf. Besser nicht wecken.',
    'Back to work': 'Zurück zu den Arbeiten',  'Start prototype': 'Prototyp starten', 'Loads from Figma after the click.': 'Lädt erst nach dem Klick von Figma.', 'in Figma': 'in Figma', 'Figma prototype': 'Figma-Prototyp', 'projects': 'Projekte', 'Close': 'Schließen', 'Content could not be loaded:': 'Inhalte konnten nicht geladen werden:', 'Check the YAML files in /content.': 'Bitte die YAML-Dateien in /content prüfen.', 'Somewhere between dreaming and building.': 'Irgendwo zwischen Träumen und Bauen.', 'Explore projects': 'Projekte ansehen', 'Home': 'Startseite', 'Focus': 'Schwerpunkte', 'Chapters': 'Kapitel', 'Pause video': 'Video anhalten', 'Play video loop': 'Video abspielen', 'Pause': 'Pause', 'Play': 'Abspielen', 'More details': 'Mehr Details', 'Fewer details': 'Weniger Details', 'Change dream object': 'Traumobjekt wechseln', 'Dream objects from SOMNIA': 'Traumobjekte aus SOMNIA', 'Problem': 'Problem', 'Solution': 'Lösung', 'Result': 'Ergebnis', 'Open to PhD positions and research roles': 'Offen für Promotionsstellen und Forschung', 'How I work': 'Wie ich arbeite', 'View CV': 'Lebenslauf ansehen', 'Hide CV': 'Lebenslauf zuklappen', 'Open the booklet': 'Heft aufschlagen', 'Close the booklet': 'Heft zuklappen', 'Show back cover': 'Rückseite zeigen', 'Show front cover': 'Vorderseite zeigen', 'Download thesis': 'Thesis herunterladen', 'Click to open': 'Klicken zum Aufschlagen', 'Drag to turn, click to read': 'Ziehen zum Drehen, klicken zum Lesen', 'Page': 'Seite', 'Previous page': 'Vorherige Seite', 'Next page': 'Nächste Seite', 'Go to page': 'Zu Seite springen', 'Read the thesis': 'Thesis lesen'
  }
};
const t = k => (UI[LANG] && UI[LANG][k]) || k;

async function loadRaw(path) {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(path + ' (' + r.status + ')');
  return jsyaml.load(await r.text());
}
async function load(path) {
  if (LANG !== 'en' && path.startsWith('content/') && !/legal\.yml$|projects\.yml$/.test(path)) {
    try { return await loadRaw(path.replace('content/', 'content/' + LANG + '/')); }
    catch (e) { /* keine Übersetzung vorhanden → englische Datei */ }
  }
  return loadRaw(path);
}
async function loadAll() {
  const [site, about, list] = await Promise.all([load('content/site.yml'), load('content/about.yml'), load('content/projects.yml')]);
  const slugs = (list || []).filter(Boolean).map(String);
  const projects = (await Promise.all(slugs.map(slug => load('content/projects/' + slug + '.yml')
    .then(p => Object.assign(p || {}, { slug }))
    .catch(e => { console.warn('Projekt fehlt oder hat einen Fehler:', slug, e); return null; })))).filter(Boolean);
  PROJECTS = projects;
  return { site, about, projects };
}

/* ---------- gemeinsame Teile ---------- */
let PROJECTS = [];
function nav(site, active) {
  const l = (h, label, k) => `<a class="nl" href="${h}"${active === k ? ' aria-current="page"' : ''}>${label}</a>`;
  const items = PROJECTS.map(p => `<li><a class="sub-link" href="${purl(p.slug)}"><span class="sub-t">${esc(p.title)}</span><span class="sub-k">${esc(String(p.kind || '').split(/·| with | mit /)[0].trim())}</span><span class="sub-arrow" aria-hidden="true">→</span></a></li>`).join('');
  return `<header class="nav" data-theme="light">
    <div class="nav-bar">
      <a class="logo" href="index.html" aria-label="${esc(site.name)}, ${t('Home')}"><img class="b-blue" src="assets/img/blob-blue.png" alt=""><img class="b-white" src="assets/img/blob-white.png" alt=""></a>
      <div class="nav-pill">
        <nav aria-label="${t('Main navigation')}"><button class="nl" type="button" data-sub="work" aria-expanded="false" aria-controls="sub-work"${active === 'work' ? ' aria-current="page"' : ''}>${t('Work')}</button>${l('about.html', t('About'), 'about')}${l(here('#contact'), t('Contact'), 'contact')}</nav>
        <div class="lang" role="group" aria-label="${t('Switch language')}">${LANGS.map(c => `<button type="button" data-lang="${c}" aria-pressed="${c === LANG}" lang="${c}">${c.toUpperCase()}</button>`).join('')}</div>
        <div class="nav-sub" id="sub-work" hidden>
          <div class="sub-title">${t('Work')}<button class="sub-close" type="button" aria-label="${t('Close')}">✕</button></div>
          <p class="sub-label">${t('Explore projects')}</p>
          <ul class="sub-list">${items}</ul>
        </div>
      </div>
    </div>
  </header><div class="nav-scrim" aria-hidden="true"></div>`;
}
const socials = site => (site.social || []).map(pair).filter(([, u]) => u);
function contact(site) {
  return `<section class="wrap contact-wrap" id="contact" data-bg="blue"><div class="contact" data-par="-50">
    <h2>${esc(String(site.contact_title || '').replace(/\s*→\s*$/, ''))}</h2>
    <p>${txt(site.contact_text)}</p>
    <div class="btns">
      <button class="btn" type="button" data-copy="${esc(site.email)}"><span>${esc(site.email)}</span><span class="btn-note" data-note>${t('Copy e-mail')}</span></button>
      <a class="btn ghost" href="mailto:${esc(site.email)}">${t('Write an e-mail')}</a>
      ${socials(site).map(([n, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('')}
    </div>
  </div></section>`;
}
function footer(site) {
  return `<footer class="wrap footer">
    <div class="f-name">${esc(site.name)}<span>${txt(site.footer_line)}</span></div>
    <ul><li><a href="index.html#work">${t('Work')}</a></li><li><a href="about.html">${t('About')}</a></li><li><a href="${here('#contact')}">${t('Contact')}</a></li></ul>
    <ul><li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>${socials(site).map(([n, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a></li>`).join('')}</ul>
    <div class="f-bottom"><span>© ${new Date().getFullYear()} ${esc(site.name)}</span><span><a href="impressum.html">Impressum</a><a href="datenschutz.html">Datenschutz</a><a href="${here('#top')}">${t('Back to top')} ↑</a></span></div>
  </footer>`;
}
function interests(about) {
  return `<div class="interests">${(about.interests || []).map(it => `<div class="interest"><h3>${esc(it.title)}</h3><p>${txt(it.text)}</p></div>`).join('')}</div>`;
}
const tileOf = p => p.tile || p.cover;
/* Trennlinie: Haarlinie mit Kreuzmarken, optional Beschriftung links/rechts */
const rule = (label) => label ? `<h2 class="sec-label">${label}</h2>` : '<hr class="hair" aria-hidden="true">';
const yearSpan = ps => { const ys = ps.flatMap(p => String(p.year || '').match(/\d{4}/g) || []).map(Number); return ys.length ? `${Math.min(...ys)}–${Math.max(...ys)}` : ''; };
const sentence = s => { const w = String(s || '').trim().split(/\s+/).join(' ').toLowerCase(); return w.charAt(0).toUpperCase() + w.slice(1); };
const rqOf = p => p.question || ((p.sections || []).find(s => s.type === 'question') || {}).text || '';
const kindYear = p => [p.kind, p.year].filter(Boolean).map(esc).join(', ');

const low = s => String(s || '').toLowerCase();
function prow(p, eager, big) {
  const main = p.card || tileOf(p), alt = p.card ? tileOf(p) : (p.hover || '');
  return `<a class="pcard${big ? ' big' : ''}" href="${purl(p.slug)}">
    <figure class="pframe${p.card ? ' photo' : ''}" style="--tile-bg:${esc(p.tile_bg || '#dde1e5')}"><img src="${esc(main)}" alt="${esc(p.title)}" loading="${eager ? 'eager' : 'lazy'}" style="view-transition-name:tile-${esc(p.slug)}">${alt ? `<img class="alt" src="${esc(alt)}" alt="" loading="lazy">` : ''}</figure>
    <div class="pinfo"><div>${p.kind ? `<p class="pkind">${esc(p.kind)}</p>` : ''}<h3>${esc(p.title)}</h3><p class="pline">${txt(p.line)}</p></div><span class="pgo" aria-hidden="true">→</span></div>
  </a>`;
}

/* ---------- Seiten ---------- */
function home({ site, about, projects }) {
  const tz = site.about_teaser || {};
  return nav(site, 'work') + `<main id="top">
  <section class="wrap hero" data-bg="#efefef">
    <div class="hero-blob"><button type="button" class="blob-btn" aria-label="${t('Change dream object')}"><span class="blob-pop"><img src="assets/img/blob-hero-v3.webp" alt="" width="520" height="520" fetchpriority="high"></span></button><a class="blob-tag" href="${purl('somnia')}" tabindex="-1">${t('Dream objects from SOMNIA')} <span class="blob-n">1 / 4</span> →</a></div>
    <div class="greet-row">${site.greeting ? `<p class="greet">${esc(site.greeting)}</p>` : ''}<a class="avail" href="#contact"><span class="dot" aria-hidden="true"></span>${t('Open to PhD positions and research roles')}</a></div>
    <h1 class="hero-title" id="heroTitle">${txt(site.hero)}</h1>
    <p class="hero-intro">${esc(String(site.intro || '').replace(/\s*\n\s*/g, ' ').trim())}</p>
    ${(site.chips || []).length ? `<p class="hero-disc"><span class="hd-label">${t('Focus')}</span><span class="hd-word" data-rotate="${esc(JSON.stringify(site.chips))}">${esc(site.chips[0])}</span><span class="hd-count" aria-hidden="true">01 / ${String(site.chips.length).padStart(2, '0')}</span></p>` : ''}
  </section>
  <section class="wrap work" id="work" data-bg="#ececee" aria-label="${t('Selected work')}">
    <h2 class="sr-only">${t('Selected work')}</h2>
    <div class="pgrid">${projects.filter(p => !p.more).map((p, i) => prow(p, i === 0, i === 0)).join('')}</div>
    ${projects.some(p => p.more) ? `<div class="more-work"><h2 class="sec-label">${t('More work')}</h2>${projects.filter(p => p.more).map(p => `<a class="mrow" href="${purl(p.slug)}"><img src="${esc(p.card || tileOf(p))}" alt="" loading="lazy"><div>${p.kind ? `<p class="pkind">${esc(p.kind)}</p>` : ''}<h3>${esc(p.title)}</h3><p class="pline">${txt(p.line)}</p></div><span class="pgo" aria-hidden="true">→</span></a>`).join('')}</div>` : ''}
  </section>
  <section class="wrap about-teaser" data-bg="#f4f4f5">
    <h2 class="sec-h">${t('Somewhere between dreaming and building.')}</h2>
    <div>
      <p class="lead">${txt(tz.text)}</p>
      <dl class="rows">${(tz.rows || []).map(pair).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${txt(b)}</dd></div>`).join('')}</dl>
      <a class="btn ghost" href="about.html">${t('More about me')}</a>
    </div>
  </section>
  ${contact(site)}</main>${footer(site)}`;
}

function sectionHTML(s) {
  const fig = (src, cap, size) => `<figure class="fig reveal${size === 'half' ? ' half' : ''}"><img class="zoom" src="${esc(src)}" alt="${esc(cap || '')}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
  if (s.type === 'phases') {
    return `${rule('', '')}<section class="chapter phases-sec">
      <div class="ch-head"><h2>${esc(s.heading)}</h2>${s.text ? `<p>${txt(s.text)}</p>` : ''}</div>
      <ol class="phases">${(s.items || []).map(it => `<li class="phase">
        ${it.image ? `<figure class="reveal"><img class="zoom" src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy"></figure>` : ''}
        <p class="meta"><b>${esc(it.label)}</b><span>${esc(it.meta)}</span></p>
        <h3>${esc(it.title)}</h3><p>${txt(it.text)}</p></li>`).join('')}</ol></section>`;
  }
  if (s.type === 'book') {
    const paras = s.text ? String(s.text).split(/\n\s*\n/).map(x => `<p>${txt(x)}</p>`).join('') : '';
    return `${rule('', '')}<section class="chapter book-sec"><h2 id="thesis">${esc(s.heading)}</h2><div class="ch-body">${paras}
      <div class="book-stage reveal">
        <button class="book" type="button" data-book data-pages="${esc(s.pages || '')}" data-count="${+s.count || 0}" data-pdf="${esc(s.pdf)}" aria-label="${t('Read the thesis')}">
          <span class="b-back"><img src="${esc(s.back)}" alt="" loading="lazy"></span>
          <span class="b-page"><img src="${esc(s.page)}" alt="" loading="lazy"></span>
          <span class="b-cover"><img class="b-front" src="${esc(s.front)}" alt="${esc(s.heading)}" loading="lazy"><img class="b-inside" src="${esc(s.inside)}" alt="" loading="lazy"></span>
        </button>
        <p class="book-hint meta">${t('Drag to turn, click to read')}</p>
      </div>
      <div class="btns book-btns"><a class="btn" href="${esc(s.pdf)}" download>${t('Download thesis')} ↓</a>${s.size ? `<span class="meta">${esc(s.size)}</span>` : ''}</div>
    </div></section>`;
  }
  if (s.type === 'figma') {
    const items = (s.items || []).map(pair).filter(([, u]) => /^https:\/\/(www\.)?figma\.com\//.test(u));
    if (!items.length) return '';
    const dev = s.device === 'watch' ? 'watch' : 'phone';
    return `${rule('', '')}<section class="chapter"><h2>${esc(s.heading)}</h2><div class="ch-body">${s.text ? `<p>${txt(s.text)}</p>` : ''}
      <div class="proto">
        ${items.length > 1 ? `<div class="proto-tabs" role="tablist">${items.map(([n, u], j) => `<button type="button" role="tab" aria-selected="${j === 0}" data-figma="${esc(u)}">${esc(n)}</button>`).join('')}</div>` : ''}
        <div class="device ${dev}" data-w="${+(s.size || [])[0] || (dev === 'watch' ? 184 : 390)}" data-h="${+(s.size || [])[1] || (dev === 'watch' ? 224 : 844)}" style="--fw:${+(s.size || [])[0] || (dev === 'watch' ? 184 : 390)};--fh:${+(s.size || [])[1] || (dev === 'watch' ? 224 : 844)}">
          <div class="device-screen proto-frame" data-src="${esc(items[0][1])}">
            <button class="proto-load" type="button"><span class="tri" aria-hidden="true"></span><b>${t('Start prototype')}</b><small>${t('Loads from Figma after the click.')}</small></button>
          </div>
        </div>
        <div class="btns proto-links">${items.map(([n, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ${t('in Figma')} ↗</a>`).join('')}</div>
      </div></div></section>`;
  }
  let body = s.text ? String(s.text).split(/\n\s*\n/).map(t => `<p>${txt(t)}</p>`).join('') : '';
  if (s.chips) body += `<ul class="tags">${s.chips.map(c => `<li>${esc(c)}</li>`).join('')}</ul>`;
  if (s.video_loop) body += `<figure class="fig reveal vloop"><video src="${esc(s.video_loop)}" poster="${esc(s.video_poster || '')}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(s.video_caption || '')}"></video><button class="vl-toggle" type="button" aria-label="${t('Pause video')}" data-vl>${t('Pause')}</button>${s.video_caption ? `<figcaption>${esc(s.video_caption)}</figcaption>` : ''}</figure>`;
  if (s.gallery) body += `<div class="gallery">${s.gallery.map(pair).map(([src, cap]) => `<figure class="fig reveal"><img class="zoom" src="${esc(src)}" alt="${esc(cap)}" loading="lazy">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>`;
  if (s.image) body += fig(s.image, s.caption, s.size);
  if (s.cards) body += `<dl class="points">${s.cards.map(pair).map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${txt(b)}</dd></div>`).join('')}</dl>`;
  return `${rule('', '')}<section class="chapter"><h2>${esc(s.heading)}</h2><div class="ch-body">${body}</div></section>`;
}

function project({ site, projects }, slug) {
  const i = Math.max(0, projects.findIndex(p => p.slug === slug));
  const p = projects[i]; if (!p) return nav(site, 'work') + `<p class="loading">${t('Project not found.')}</p>`;
  const nx = projects[(i + 1) % projects.length];
  document.title = p.title + ' · ' + site.name;
  let secs = ''; const toc = []; const tints = ['#f4f4f5', '#e9edf3', '#efefef'];
  for (const s of p.sections || []) {
    if (s.type === 'question') continue;
    let h = s.type === 'card' ? `${rule('', '')}<section class="chapter abstract"><h2>${esc(s.label || '')}</h2><div class="ch-body"><p class="lead">${txt(s.lead)}</p>${s.text ? `<p>${txt(s.text)}</p>` : ''}</div></section>` : sectionHTML(s);
    if (!h) continue;
    const n = toc.length + 1, id = 'ch-' + n, title = s.type === 'card' ? s.label : s.heading;
    toc.push(`<li><a href="#${id}" data-toc="${id}"><span class="toc-n">${n}.0</span><span>${esc(title || '')}</span></a></li>`);
    h = h.replace('<section class="chapter', `<section id="${id}" data-bg="${tints[n % 3]}" class="chapter`).replace(/<h2>/, `<h2><span class="ch-num">${n}.0</span>`);
    secs += h;
  }
  const allFacts = (p.facts || []).map(pair);
  const role = allFacts.find(([k]) => /role|rolle/i.test(k));
  const meth = allFacts.find(([k]) => /method|methode/i.test(k));
  const facts = [role, meth].filter(Boolean).concat(allFacts.filter(f => f !== role && f !== meth));
  const rq = rqOf(p);
  let sub = String(p.subtitle || p.line || '').trim();
  if (rq && sub.toLowerCase().startsWith(rq.toLowerCase())) sub = sub.slice(rq.length).trim();
  if (rq && sub.toLowerCase() === rq.toLowerCase()) sub = '';
  const links = (p.links || []).map(pair).filter(([, u]) => u);
  const linkBtns = links.map(([n, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join('');
  const poster = p.video_poster || (p.covers ? pair(p.covers[0])[0] : p.cover) || tileOf(p);
  const video = p.video ? `<section class="video" id="video">
      <button class="yt reveal" type="button" data-yt="${esc(p.video)}" aria-label="${t('Play project video')}"><img src="${esc(poster)}" alt="" loading="lazy">
        <span class="yt-play glass" data-glass="none"><span class="tri" aria-hidden="true"></span><span><b>${t('Play video')}</b><small>${t('Loads from YouTube after the click.')}</small></span></span></button>
      <div class="btns"><a class="btn ghost" href="https://www.youtube.com/watch?v=${esc(p.video)}" target="_blank" rel="noopener">${t('Watch on YouTube')} ↗</a>${linkBtns}</div></section>`
    : (links.length ? `<div class="btns links-only">${linkBtns}</div>` : '');
  const cover = p.covers ? `<div class="covers">${p.covers.map(pair).map(([src, cap]) => `<figure class="fig reveal"><img class="zoom" src="${esc(src)}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>`).join('')}</div>`
    : p.cover && !(p.video && !p.video_poster) ? `<figure class="fig reveal cover"><img class="zoom" src="${esc(p.cover)}" alt="${esc(p.cover_caption || p.title)}"><figcaption>${esc(p.cover_caption || '')}</figcaption></figure>` : '';
  const au = p.author ? `<section class="author"><img src="${esc(p.author.image)}" alt="${esc(p.author.name)}" loading="lazy"><div><p class="meta">${t('Thesis by')}</p><h3>${esc(p.author.name)}</h3><p>${txt(p.author.text)}</p><p class="meta">${txt(p.author.note)}</p></div></section>` : '';
  return nav(site, 'work') + `<main id="top" class="wrap project">
    <a class="back" href="index.html#work">← ${t('All projects')}</a>
    <header class="p-head" data-bg="#efefef">
      <p class="meta">${kindYear(p)}</p>
      <h1 style="view-transition-name:title-${esc(p.slug)}">${esc(p.title)}</h1>
      <div class="p-intro${rq ? ' solo' : ''}">
        ${rq ? `<div class="p-rq"><p class="meta">${t('Research question')}</p><p>${txt(rq)}</p></div>` : `<div class="p-side">${sub ? `<p class="sub">${txt(sub)}</p>` : ''}</div>`}
      </div>
    </header>
    ${(p.summary || []).length ? `<dl class="p-sum" data-bg="#efefef">${p.summary.slice(0, 3).map((v, j) => `<div><dt>${[t('Problem'), t('Solution'), t('Result')][j]}</dt><dd>${txt(v)}</dd></div>`).join('')}</dl>` : ''}
    ${video}
    <dl class="facts">${facts.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${txt(b)}</dd></div>`).join('')}</dl>${facts.length > 1 ? `<button class="facts-more" type="button" aria-expanded="false">${t('More details')}</button>` : ''}
    ${cover}
    <div class="ch-layout">${toc.length > 2 ? `<nav class="toc" aria-label="${t('Chapters')}"><p class="toc-title">${t('Chapters')}</p><ol>${toc.join('')}</ol></nav>` : ''}<div class="chapters">${secs}</div></div>
    ${au}
  </main>
  ${nx && nx !== p ? `<section class="next-band" data-bg="blue"><div class="wrap"><a class="next" data-par="-90" href="${purl(nx.slug)}"><div><p class="meta">${t('Next project')}</p><h2>${esc(nx.title)}</h2><p>${txt(nx.line)}</p><span class="next-go" aria-hidden="true">→</span></div><figure style="--tile-bg:${esc(nx.tile_bg || '#dde1e5')}"><img data-par="40" src="${esc(nx.card || tileOf(nx))}" alt="" loading="lazy"></figure></a></div></section>` : ''}
  ${contact(site)}${footer(site)}`;
}

function aboutPage({ site, about, projects }, C) {
  document.title = t('About') + ' · ' + site.name;
  return nav(site, 'about') + `<main id="top">
  <section class="wrap a-hero">
    <h1 class="hero-title">${txt(about.title)}</h1>
    <div class="a-grid">
      <figure class="reveal portrait"><img src="${esc(about.portrait)}" alt="${t('Portrait of')} ${esc(site.name)}"></figure>
      <div>${String(about.lead || '').trim().split(/\n+/).map(p => `<p class="lead">${esc(p)}</p>`).join('')}
        <dl class="rows">
          <div><dt>${t('Email')}</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></dd></div>
          ${socials(site).map(([n, u]) => `<div><dt>${esc(n)}</dt><dd><a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))} ↗</a></dd></div>`).join('')}
          ${projects.some(p => p.slug === 'somnia') ? `<div><dt>${t('Master’s thesis')}</dt><dd><a href="${purl('somnia')}#thesis">${t('Read SOMNIA online')} →</a></dd></div>` : ''}
          ${C && C.pdf ? `<div><dt>${t('CV')}</dt><dd><a href="${esc(C.pdf)}" download>${t('CV as PDF')} ↓</a></dd></div>` : ''}
          <div><dt>${t('Portfolio')}</dt><dd><a href="assets/cv/Enis-Sentuerk-Portfolio.pdf" download>${t('Portfolio as PDF')} ↓</a></dd></div>
        </dl></div>
    </div>
  </section>
  ${(about.photos || []).length ? `<section class="wrap a-photos">${about.photos.map(src => `<figure class="fig reveal"><img class="zoom" src="${esc(src)}" alt="${esc(site.name)}" loading="lazy"></figure>`).join('')}</section>` : ''}
  <section class="wrap block" data-bg="#f4f4f5">${rule(t('Research interests'))}${interests(about)}</section>
  ${C ? `<section class="wrap block a-work" data-bg="#e9edf3">${rule(t('How I work'))}<div class="a-skills">${(C.skills || []).map(pair).filter(([k]) => !/interes/i.test(k)).map(([k, v]) => `<div><h3>${esc(k)}</h3><p>${txt(v)}</p></div>`).join('')}</div>
    <div class="btns"><button class="btn" type="button" data-cvx aria-expanded="false" aria-controls="cv-inline">${t('View CV')} ↓</button>${C.pdf ? `<a class="btn ghost" href="${esc(C.pdf)}" download>${t('Download PDF')} ↓</a>` : ''}</div>
    <div class="cv-inline" id="cv-inline"><div class="cv-inner" inert>${cvSec(t('Profile'), `<p class="cv-prof">${txt(C.profile)}</p>`)}${cvBody(C)}
      <div class="btns cv-close"><button class="btn ghost" type="button" data-cvx-close>${t('Hide CV')} ↑</button></div></div></div></section>` : ''}
  ${contact(site)}</main>${footer(site)}`;
}

const cvEnt = e => `<div class="cv-e"><span class="when">${esc(e.when)}</span><div><b>${esc(e.title)}</b>${e.where ? `<span class="where">${esc(e.where)}</span>` : ''}${e.note ? `<p>${txt(e.note)}</p>` : ''}</div></div>`;
const cvSec = (title, body) => `<section class="cv-sec"><h3>${esc(title)}</h3>${body}</section>`;
function cvBody(C) {
  return `${cvSec(t('Education'), (C.education || []).map(cvEnt).join(''))}
  ${cvSec(t('Experience'), (C.experience || []).map(cvEnt).join(''))}
  <div class="cv-two"><div>
    ${cvSec(t('Skills'), (C.skills || []).map(pair).map(([k, v]) => `<div class="cv-sk"><b>${esc(k)}</b><p>${txt(v)}</p></div>`).join(''))}
    ${cvSec(t('Workshops & more'), (C.workshops || []).map(cvEnt).join(''))}
  </div><div class="cv-side">
    <div class="cv-lang"><h3>${t('Languages')}</h3>${(C.languages || []).map(pair).map(([l, v]) => `<div><b>${esc(l)}</b><span>${esc(v)}</span></div>`).join('')}</div>
    ${C.looking ? `<div class="cv-look"><h3>${t('Looking for')}</h3><p>${txt(C.looking)}</p></div>` : ''}
  </div></div>`;
}
function cvPage({ site, about }, C) {
  document.title = t('CV') + ' · ' + site.name;
  const rows = [[t('Email'), `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`], ['Portfolio', `<a href="index.html">${esc(String(site.url || '').replace(/^https?:\/\//, ''))}</a>`]]
    .concat(socials(site).map(([n, u]) => [n, `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>`]));
  return nav(site, 'cv') + `<main id="top" class="wrap cvp">
  <div class="cv-actions no-print">${C.pdf ? `<a class="btn ghost" href="${esc(C.pdf)}" download>${t('Download PDF')} ↓</a>` : ''}</div>
  <header class="cv-head"><img src="${esc(about.portrait)}" alt="${t('Portrait of')} ${esc(site.name)}">
    <div><h1>${esc(site.name)}</h1><p class="ttl">${esc(C.title)}</p><dl>${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl></div></header>
  <h2 class="sr-only">${t('CV')}</h2>${cvSec(t('Profile'), `<p class="cv-prof">${txt(C.profile)}</p>`)}
  ${cvBody(C)}
  </main>${contact(site)}${footer(site)}`;
}

function notFound({ site }) {
  document.title = '404 · ' + site.name;
  return nav(site, '') + `<main id="top" class="wrap nf">
    <div class="nf-card glass"><p class="meta">404</p><h1>${t('This page fell asleep.')}</h1>
      <p>${t('The link is wrong, or the page is somewhere in REM sleep. Better not wake it.')}</p>
      <div class="btns"><a class="btn" href="index.html#work">${t('Back to work')}</a><a class="btn ghost" href="about.html">${t('About me')}</a></div></div>
    <div class="nf-objects" aria-hidden="true">${[1, 4, 6, 2, 8].map((n, i) => `<img src="assets/img/blobs/blob-${n}.png" alt="" style="--i:${i}">`).join('')}</div>
  </main>${footer(site)}`;
}

function legalPage({ site }, kind, L) {
  const adr = String(L.address || '').split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).join('\n').trim();
  const who = `<p>${esc(L.name || site.name)}${adr ? '<br>' + txt(adr) : ''}</p>`;
  const mail = `<p>E-Mail: <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>`;
  let body;
  if (kind === 'impressum') {
    document.title = 'Impressum · ' + site.name;
    body = `<h1>Impressum</h1>
      <h2>Angaben gemäß § 5 DDG</h2>${who}
      <h2>Kontakt</h2>${mail}
      <h2>Verantwortlich für den Inhalt gemäß § 18 Abs. 2 MStV</h2>${who}
      <h2>Haftung für Links</h2><p>Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte ich keinen Einfluss habe. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber verantwortlich. Bei Bekanntwerden von Rechtsverletzungen werden entsprechende Links umgehend entfernt.</p>
      <h2>Urheberrecht</h2><p>Die Inhalte dieser Website (Texte, Bilder, Grafiken, Videos) unterliegen dem Urheberrecht. Projekte, die im Team entstanden sind, sind gemeinsame Arbeiten der jeweils genannten Personen. Eine Verwendung außerhalb dieser Website bedarf der Zustimmung.</p>`;
  } else {
    document.title = 'Datenschutz · ' + site.name;
    body = `<h1>Datenschutz</h1>
      <h2>1. Verantwortlicher</h2>${who}${mail}
      <h2>2. Hosting über GitHub Pages</h2><p>Diese Website wird über GitHub Pages bereitgestellt, einen Dienst der GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Aufruf der Seite verarbeitet GitHub technisch notwendige Daten wie IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Datei und Browserinformationen (Server-Logfiles), um die Seite auszuliefern und die Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren und stabilen Bereitstellung). Dabei kann eine Übermittlung in die USA stattfinden. Weitere Informationen: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">GitHub Privacy Statement</a>.</p>
      <h2>3. Keine Cookies, kein Tracking</h2><p>Diese Website setzt keine Cookies und verwendet keine Analyse- oder Tracking-Dienste. Schriftarten werden lokal von dieser Website geladen, es besteht keine Verbindung zu Google Fonts. Ob Sie die englische oder deutsche Version gewählt haben, speichert Ihr Browser lokal (localStorage); diese Angabe wird nicht übertragen.</p>
      <h2>4. YouTube-Videos</h2><p>Videos sind über YouTube (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland) eingebunden. Sie werden erst geladen, wenn Sie auf das Vorschaubild klicken; vorher werden keine Daten an YouTube übertragen. Nach dem Klick wird eine Verbindung zu YouTube im erweiterten Datenschutzmodus (youtube-nocookie.com) hergestellt, und YouTube erhält u. a. Ihre IP-Adresse und die Information, welches Video Sie aufgerufen haben. Rechtsgrundlage ist Ihre Einwilligung durch den Klick (Art. 6 Abs. 1 lit. a DSGVO). Weitere Informationen: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Datenschutzerklärung von Google</a>.</p>
      <h2>4a. Figma-Prototypen</h2><p>Einige Projekte enthalten interaktive Prototypen von Figma (Figma, Inc., 760 Market Street, Floor 10, San Francisco, CA 94102, USA). Sie werden erst geladen, wenn Sie auf „Prototyp starten“ klicken; vorher werden keine Daten an Figma übertragen. Nach dem Klick erhält Figma u. a. Ihre IP-Adresse und Informationen zum aufgerufenen Prototyp, dabei kann eine Übermittlung in die USA stattfinden. Rechtsgrundlage ist Ihre Einwilligung durch den Klick (Art. 6 Abs. 1 lit. a DSGVO). Weitere Informationen: <a href="https://www.figma.com/legal/privacy/" target="_blank" rel="noopener">Datenschutzerklärung von Figma</a>.</p>
      <h2>5. Kontakt per E-Mail</h2><p>Wenn Sie mir eine E-Mail schreiben, verarbeite ich Ihre Angaben ausschließlich, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO). Die Daten werden gelöscht, sobald sie dafür nicht mehr benötigt werden.</p>
      <h2>6. Externe Links</h2><p>Links zu anderen Websites (z. B. Hochschul-Ausstellungsseiten, YouTube, Figma, LinkedIn) öffnen die jeweilige Seite des Anbieters. Für die Datenverarbeitung dort ist der jeweilige Anbieter verantwortlich.</p>
      <h2>7. Ihre Rechte</h2><p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO) sowie das Recht, eine erteilte Einwilligung jederzeit zu widerrufen. Außerdem können Sie sich bei einer Datenschutz-Aufsichtsbehörde beschweren, z. B. beim Landesbeauftragten für den Datenschutz und die Informationsfreiheit Baden-Württemberg.</p>
      <p class="meta">Stand: ${esc(L.updated || '')}</p>`;
  }
  return nav(site, '') + `<main id="top" class="wrap legal">${body}</main>${footer(site)}`;
}

/* ---------- Echtes Glas: Lichtbrechung per SVG-Filter (Chrome, Edge, Opera) ----------
   Andere Browser zeigen automatisch mattes Glas mit Unschärfe. */
const UA = navigator.userAgent;
const REFRACT = /Chrome\//.test(UA) && !/Firefox|FxiOS|CriOS/.test(UA);
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
let defs = null, gid = 0;
const mapCache = new Map();
function glassMap(w, h, r, bezel, lens) {
  const key = [w, h, r, bezel, lens].join('|');
  if (mapCache.has(key)) return mapCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let ox = 0, oy = 0;
    if (lens === 'crt') {                         // Röhrenbildschirm: tonnenförmig gewölbt, zu den Rändern stärker
      const nx = (x + .5 - w / 2) / (w / 2), ny = (y + .5 - h / 2) / (h / 2), r2 = nx * nx + ny * ny;
      ox = Math.max(-1, Math.min(1, -nx * (.12 + .5 * r2))); oy = Math.max(-1, Math.min(1, -ny * (.12 + .5 * r2)));
    } else if (lens) {                            // runde Linse: wölbt sich wie ein Tropfen
      const dx = (x + .5 - w / 2) / (w / 2), dy = (y + .5 - h / 2) / (h / 2), q = Math.hypot(dx, dy);
      if (q < 1) { const slope = Math.min(1, .22 * q / Math.sqrt(Math.max(.0025, 1 - q * q))); ox = -dx / (q || 1) * slope; oy = -dy / (q || 1) * slope; }
    } else {                                      // Scheibe: flach in der Mitte, Kante bricht das Licht
      const px = x + .5 - w / 2, py = y + .5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      const ax = Math.max(qx, 0), ay = Math.max(qy, 0), ol = Math.hypot(ax, ay);
      const dist = r - (ol + Math.min(Math.max(qx, qy), 0));   // Abstand zur Kante (innen positiv)
      if (dist < bezel && dist > -1) {
        let nx, ny;
        if (ol > 0) { nx = ax / ol * Math.sign(px); ny = ay / ol * Math.sign(py); }
        else if (qx > qy) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
        const tt = 1 - Math.max(0, dist) / bezel, slope = Math.min(1, tt * tt * 1.15);
        ox = -nx * slope; oy = -ny * slope;
      }
    }
    const i = (y * w + x) * 4;
    d[i] = 128 + 127 * ox; d[i + 1] = 128 + 127 * oy; d[i + 2] = 128; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const url = c.toDataURL(); mapCache.set(key, url); return url;
}
function glassFilter(w, h, r, opt) {
  if (!defs) { defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); defs.setAttribute('aria-hidden', 'true'); defs.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;overflow:hidden'; document.body.appendChild(defs); }
  const id = 'glass-' + (++gid), s = opt.scale, ab = opt.aberration || 0;
  const ch = (k, sc, m) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${sc}" xChannelSelector="R" yChannelSelector="G" result="d${k}"/><feColorMatrix in="d${k}" type="matrix" values="${m}" result="c${k}"/>`;
  defs.insertAdjacentHTML('beforeend', `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
    <feImage href="${glassMap(w, h, r, opt.bezel, opt.lens)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
    ${ab ? ch('r', s, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0') + ch('g', s * (1 + ab), '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0') + ch('b', s * (1 + 2 * ab), '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')
      + '<feComposite in="cr" in2="cg" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="cb" operator="arithmetic" k2="1" k3="1"/>'
      : `<feDisplacementMap in="SourceGraphic" in2="map" scale="${s}" xChannelSelector="R" yChannelSelector="G"/>`}
  </filter>`);
  return id;
}
const GLASS = {
  panel: { bezel: 26, scale: 70, aberration: .07, after: 'blur(2px) saturate(1.5) brightness(1.05)' },
  orb: { lens: 'crt', bezel: 0, scale: 90, aberration: .1, after: 'saturate(1.35) brightness(1.06)' }
};
function refract(el) {
  if (!REFRACT) return;
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
  if (!w || !h || w * h > 1600 * 1200) return;
  if (el.dataset.glass === 'none') return;
  if (!FINE && el.dataset.glass !== 'orb') return;   // Handy: nur die Kugel bricht das Licht, Rest bleibt mattes Glas (flüssiger)
  const opt = GLASS[el.dataset.glass || 'panel'] || GLASS.panel;
  if (el.dataset.gsize === w + 'x' + h) return;
  el.dataset.gsize = w + 'x' + h;
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
  const old = el.dataset.gid; if (old) { const f = document.getElementById(old); if (f) f.remove(); }
  const id = glassFilter(w, h, r, opt); el.dataset.gid = id;
  const v = `url(#${id}) ${opt.after}`;
  el.style.backdropFilter = v; el.style.webkitBackdropFilter = v;
  el.classList.add('refract');
}
let ro = null;
function glassAll() {
  const els = document.querySelectorAll('.glass');
  if (!REFRACT) return;
  if (!ro && 'ResizeObserver' in window) ro = new ResizeObserver(es => es.forEach(e => refract(e.target)));
  els.forEach(el => { refract(el); if (ro) ro.observe(el); });
}

/* ---------- Cursor: blauer Punkt; wird über Links und Bildern größer, Klick erzeugt einen kleinen Ring ---------- */
let dot = null;
function cursor() {
  if (!FINE || REDUCED || dot) return;
  const root = document.documentElement;
  root.classList.add('has-dot');
  dot = document.createElement('div'); dot.className = 'cursor-dot'; dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    dot.style.translate = `${e.clientX}px ${e.clientY}px`;
    root.classList.add('dot-on');
    const hot = e.target.closest && e.target.closest('a, button, [data-yt], label, select, .orb, .zoom');
    root.classList.toggle('dot-hot', !!hot);
  }, { passive: true });
  document.addEventListener('pointerleave', () => root.classList.remove('dot-on'));
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') root.classList.add('dot-down'); });
  addEventListener('pointerup', e => {
    if (e.pointerType !== 'mouse') return;
    root.classList.remove('dot-down');
    const w = document.createElement('div'); w.className = 'ripple'; w.style.left = e.clientX + 'px'; w.style.top = e.clientY + 'px';
    document.body.appendChild(w); w.addEventListener('animationend', () => w.remove());
  });
}

/* ---------- Glaskugel im Hero: lässt sich mit der Maus (oder dem Finger) verschieben ---------- */
function orb() {
  const o = $('.orb'); if (!o) return;
  // Bildrauschen einmal erzeugen und als Kachel benutzen
  if (!window.__noise) { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), im = g.createImageData(96, 96);
    for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255 | 0; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); window.__noise = c.toDataURL(); }
  o.style.setProperty('--noise', `url(${window.__noise})`);
  let dx = 0, dy = 0, sx = 0, sy = 0, px = 0, py = 0, drag = false, moved = false;
  const set = () => { o.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`; };
  o.addEventListener('pointerdown', e => { drag = true; moved = false; o.setPointerCapture(e.pointerId); sx = dx; sy = dy; px = e.clientX; py = e.clientY; o.classList.add('grab'); });
  o.addEventListener('pointermove', e => { if (!drag) return; if (Math.hypot(e.clientX - px, e.clientY - py) > 6) moved = true; dx = sx + e.clientX - px; dy = sy + e.clientY - py; set(); });
  o.addEventListener('click', e => { if (moved) e.preventDefault(); });   // Ziehen ist kein Klick
  o.addEventListener('dragstart', e => e.preventDefault());
  const end = () => { if (!drag) return; drag = false; o.classList.remove('grab'); };
  o.addEventListener('pointerup', end); o.addEventListener('pointercancel', end);
  o.addEventListener('dblclick', () => { dx = dy = 0; o.classList.add('home'); set(); setTimeout(() => o.classList.remove('home'), 700); });
}

/* ---------- Bild groß ansehen: Klick öffnet, Klick oder Esc schließt ---------- */
function lightbox(img) {
  const r = img.getBoundingClientRect();
  const cap = img.closest('figure')?.querySelector('figcaption')?.textContent || img.alt || '';
  const lb = document.createElement('div');
  lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', cap || img.alt);
  lb.innerHTML = `<figure><img src="${esc(img.currentSrc || img.src)}" alt="${esc(img.alt)}">${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure><button class="lb-close glass" type="button" aria-label="${t('Close')}">✕</button>`;
  document.body.appendChild(lb); document.body.classList.add('lb-on');
  const big = lb.querySelector('img'), btn = lb.querySelector('.lb-close');
  const flip = () => { const b = big.getBoundingClientRect(); if (!b.width) return ''; return `translate(${r.left - b.left}px, ${r.top - b.top}px) scale(${r.width / b.width}, ${r.height / b.height})`; };
  const fit = () => { const nw = big.naturalWidth || 1, nh = big.naturalHeight || 1, k = Math.min(innerWidth * .9 / nw, (innerHeight - 140) / nh, 1400 / nw); big.style.width = Math.round(nw * k) + 'px'; big.style.maxWidth = 'none'; };
  const show = () => { fit(); if (!REDUCED) { big.style.transition = 'none'; big.style.transform = flip(); big.offsetWidth; big.style.transition = ''; } big.style.transform = ''; lb.classList.add('open'); btn.focus({ preventScroll: true }); };
  if (big.complete) requestAnimationFrame(show); else big.onload = show;
  const close = () => {
    document.removeEventListener('keydown', key);
    lb.classList.remove('open'); if (!REDUCED) big.style.transform = flip();
    setTimeout(() => { lb.remove(); document.body.classList.remove('lb-on'); img.focus?.({ preventScroll: true }); }, REDUCED ? 0 : 380);
  };
  const key = e => { if (e.key === 'Escape') close(); };
  lb.addEventListener('click', close); document.addEventListener('keydown', key);
}
document.addEventListener('click', e => { const img = e.target.closest && e.target.closest('img.zoom'); if (img) lightbox(img); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('img.zoom')) { e.preventDefault(); lightbox(e.target); } });

/* ---------- Bewegung: Bilder öffnen sich beim Reinscrollen ---------- */
let io = null, ticking = false;
function onScroll() {
  ticking = false; const n = $('.nav'); if (n) n.classList.toggle('scrolled', scrollY > 24); navTheme(); pageBg(); tocActive();
  const h = document.getElementById('heroTitle');
  if (h && !REDUCED) { const k = Math.min(1, Math.max(0, (scrollY - innerHeight * .08) / (innerHeight * .6)));
    h.style.filter = k ? `blur(${(16 * k).toFixed(1)}px)` : ''; h.style.opacity = (1 - .6 * k).toFixed(2); h.style.transform = `translate3d(0,${(scrollY * .35).toFixed(1)}px,0)`;
    const hb = document.querySelector('.hero-blob'); if (hb) { hb.style.transform = `translate3d(0,${(scrollY * .18).toFixed(1)}px,0)`; hb.style.filter = k ? `blur(${(12 * k).toFixed(1)}px)` : ''; } }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
/* Text baut sich auf: Wörter kommen aus der Unschärfe (wie bei augen.pro) */
const BLUR_SEL = '.greet, .hero-title, .sec-label, .sec-h, .pinfo h3, .interest h3, .contact h2, .p-head h1, .chapter > h2, .ch-head h2, .next h2, .a-hero h1, .cv-head h1, .nf h1';
function splitWords(el) {
  if (el.dataset.split) return; el.dataset.split = '1';
  const walk = n => [...n.childNodes].forEach(c => {
    if (c.nodeType === 3) {
      if (!c.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const sp = document.createElement('span'); sp.className = 'w'; sp.textContent = w; frag.append(sp); } });
      c.replaceWith(frag);
    } else if (c.nodeType === 1 && !/^(BR|IMG|SVG|BUTTON)$/.test(c.tagName)) walk(c);
  });
  walk(el);
  const ws = el.querySelectorAll('.w'), step = Math.min(.1, 1.1 / Math.max(1, ws.length));
  ws.forEach((w, i) => w.style.transitionDelay = (i * step).toFixed(3) + 's');
  el.classList.add('wr');
}
function rotate() {
  document.querySelectorAll('[data-rotate]').forEach(el => {
    let list = []; try { list = JSON.parse(el.dataset.rotate); } catch (e) {}
    if (list.length < 2 || REDUCED) return;
    let i = 0; clearInterval(el._rot);
    el._rot = setInterval(() => {
      if (!document.body.contains(el)) return clearInterval(el._rot);
      el.classList.add('out');
      setTimeout(() => { i = (i + 1) % list.length; el.textContent = list[i]; const c = el.parentElement.querySelector('.hd-count'); if (c) c.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0'); delete el.dataset.split; el.classList.remove('wr', 'in', 'out'); splitWords(el); el.offsetWidth; el.classList.add('in'); }, 500);
    }, 3500);
  });
}
function motion() {
  if (!REDUCED) document.querySelectorAll(BLUR_SEL).forEach(splitWords);
  document.querySelectorAll('.chapters .hair, .facts > div, .p-sum > div, .sec-label').forEach(h => h.classList.add('grow'));
  const els = document.querySelectorAll('.reveal, .wr, .grow');
  if (REDUCED || !('IntersectionObserver' in window)) els.forEach(el => el.classList.add('in'));
  else {
    if (io) io.disconnect();
    io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
    els.forEach(el => io.observe(el));
  }
  rotate();
  onScroll();
}

/* Hintergrund wechselt weich je nach Abschnitt in der Bildschirmmitte */
let bgNow = '';
function pageBg() {
  const mid = innerHeight * .5; let c = '';
  document.querySelectorAll('[data-bg]').forEach(el => { const r = el.getBoundingClientRect(), line = el.dataset.bg === 'blue' ? innerHeight * .38 : mid; if (r.top < line && r.bottom > mid - 80) c = el.dataset.bg; });
  if (!c) c = '#efefef';
  if (c !== bgNow) { bgNow = c; const blue = c === 'blue'; document.documentElement.classList.toggle('on-blue', blue); document.documentElement.style.setProperty('--page-bg', blue ? 'var(--accent)' : c); setTimeout(navTheme, 700); setTimeout(navTheme, 1500); }
  /* Parallax */
  if (!REDUCED) document.querySelectorAll('[data-par]').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight; el.style.transform = `translate3d(0,${(k * +el.dataset.par).toFixed(1)}px,0)`; });
}
/* Kapitel-Übersicht: aktuelles Kapitel markieren */
function tocActive() {
  const links = document.querySelectorAll('[data-toc]'); if (!links.length) return;
  let cur = '';
  links.forEach(a => { const el = document.getElementById(a.dataset.toc); if (el && el.getBoundingClientRect().top < innerHeight * .4) cur = a.dataset.toc; });
  links.forEach(a => a.classList.toggle('on', a.dataset.toc === cur));
}
/* Navigation: Untermenü für Projekte, Farbe passt sich dem Hintergrund an */
function navMenu() {
  const n = $('.nav'), btn = n && n.querySelector('[data-sub]'), sub = n && n.querySelector('.nav-sub');
  if (!btn || !sub) return;
  const set = open => {
    btn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('sub-open', open);
    if (open) { const pr = sub.parentElement.getBoundingClientRect(); sub.style.setProperty('--sub-left', (14 - pr.left) + 'px'); sub.hidden = false; requestAnimationFrame(() => n.classList.add('open')); }
    else { n.classList.remove('open'); setTimeout(() => { if (!n.classList.contains('open')) sub.hidden = true; }, 450); }
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  sub.querySelector('.sub-close').addEventListener('click', () => { set(false); btn.focus(); });
  $('.nav-scrim')?.addEventListener('click', () => set(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && n.classList.contains('open')) { set(false); btn.focus(); } });
}
const lumCache = new WeakMap();
function lumOf(el, py) {
  for (let x = el; x && x !== document.body; x = x.parentElement) {
    if (x.tagName === 'IMG' && x.complete && x.naturalWidth) {
      if (lumCache.has(x)) return lumCache.get(x);
      let v = .8; try { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(x, 0, 0, 8, 8);
        const d = g.getImageData(0, 0, 8, 8).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (.3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]) / 255; v = s / 64; } catch (e) {}
      lumCache.set(x, v); return v;
    }
    const bg = getComputedStyle(x).backgroundColor, m = bg.match(/[\d.]+/g);
    if (m && (m[3] === undefined || +m[3] > .5)) return (.3 * m[0] + .59 * m[1] + .11 * m[2]) / 255;
  }
  return document.documentElement.classList.contains('on-blue') ? .3 : .9;
}
function navTheme() {
  const n = $('.nav'), logo = n && n.querySelector('.logo'); if (!logo) return;
  const r = logo.getBoundingClientRect();
  n.style.visibility = 'hidden';
  const under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  n.style.visibility = '';
  const L = under ? lumOf(under, r.top + r.height / 2) : .9;
  n.dataset.theme = L < .55 ? 'dark' : 'light';
}
/* Easter Egg: Blob im Hero antippen wechselt das Traumobjekt, die Maus kippt ihn leicht */
function heroBlob() {
  const box = $('.hero-blob'), btn = box && box.querySelector('.blob-btn'); if (!btn) return;
  const pop = btn.querySelector('.blob-pop'), img = btn.querySelector('img'), tag = box.querySelector('.blob-tag'), n = box.querySelector('.blob-n');
  const srcs = ['hero', 'green', 'red', 'yellow'].map(k => `assets/img/blob-${k}-v3.webp`);
  srcs.slice(1).forEach(u => { const i = new Image(); i.src = u; });
  let i = 0, busy = false;
  const next = () => {
    if (busy) return; busy = true;
    pop.classList.remove('pop'); pop.offsetWidth; pop.classList.add('pop');
    setTimeout(() => { i = (i + 1) % srcs.length; img.src = srcs[i]; r = rBase = rv = q = qv = 0; pop.style.transform = ''; pop.style.transformOrigin = ''; if (n) n.textContent = (i + 1) + ' / ' + srcs.length; }, 260);
    setTimeout(() => { busy = false; }, 700);
    if (tag) { tag.classList.add('on'); tag.tabIndex = 0; }
  };
  /* Ziehen: jede Form bewegt sich anders.
     Blau: Gummiball, fällt nach dem Loslassen runter, springt auf und wird beim Aufprall gestaucht.
     Grün: Zahnrad, starr, dreht in Rasterschritten wie eine Ratsche und rastet hart ein.
     Rot: schwer, schnappt zurück und zittert. Gelb: weich, zieht sich in Bewegungsrichtung lang und schwebt zurück. */
  const KIND = [
    { follow: 1, k: .045, d: .9, roll: .6, ball: 1 },
    { follow: .8, k: .12, d: .6, gear: .7, snap: 45, step: 15, rot: [.3, .55] },
    { follow: .35, k: .2, d: .68, roll: .08, shake: 1 },
    { follow: .85, k: .025, d: .92, roll: .15, stretch: .014 }
  ];
  let x = 0, y = 0, vx = 0, vy = 0, sx = 0, sy = 0, r = 0, rv = 0, rBase = 0, drag = false, moved = false, raf = 0, shake = 0, g0 = 0, q = 0, qv = 0, pend = false;
  const kind = () => KIND[i] || KIND[0];
  const rotTarget = () => { const c = kind(); if (!c.gear) return x * (c.roll || 0); if (!drag) return rBase; const raw = rBase + (x - y - g0) * c.gear; return Math.round(raw / c.step) * c.step; };
  const apply = () => {
    const c = kind(), j = shake > 0 ? Math.sin(shake * 2.2) * shake * .35 : 0;
    btn.style.translate = `${(x + j).toFixed(1)}px ${y.toFixed(1)}px`;
    let sc = '';
    if (c.ball && Math.abs(q) > .002) sc = ` scale(${(1 - q * .7).toFixed(3)},${(1 + q).toFixed(3)})`;
    if (c.stretch) { const sp = Math.min(.2, Math.hypot(vx, vy) * c.stretch); if (sp > .004) { const a = Math.atan2(vy, vx) * 57.3; sc = ` rotate(${a.toFixed(1)}deg) scale(${(1 + sp).toFixed(3)},${(1 - sp * .7).toFixed(3)}) rotate(${(-a).toFixed(1)}deg)`; } }
    pop.style.transformOrigin = c.ball ? '50% 85%' : '';
    pop.style.transform = `${sc} rotate(${(r + j * .6).toFixed(2)}deg)`;
  };
  const loop = () => {
    const c = kind();
    if (!drag) {
      vx = (vx - x * c.k) * c.d; x += vx;
      if (c.ball) {
        if (y < 0 || vy < 0) { vy += 1.1; y += vy; if (y >= 0 && vy > 0) { y = 0; if (vy > 3) { qv = -Math.min(.2, vy * .016); vy = -vy * .55; } else vy = 0; } }
        else { vy = (vy - y * .08) * .8; y += vy; }
      } else { vy = (vy - y * c.k) * c.d; y += vy; }
    }
    if (c.ball) { qv = (qv - q * .3) * .72; q += qv; } else q = qv = 0;
    const [rk, rd] = c.rot || [.12, .78];
    rv = (rv + (rotTarget() - r) * rk) * rd; r += rv; if (shake > 0) shake -= 1;
    apply();
    if (drag || Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) + Math.abs(rotTarget() - r) + shake + Math.abs(q) * 50 > .3) raf = requestAnimationFrame(loop);
    else { x = y = vx = vy = q = qv = 0; apply(); box.classList.remove('dragging'); if (pend) { pend = false; next(); } }
  };
  btn.addEventListener('pointerdown', e => {
    if (e.button) return; cancelAnimationFrame(raf); drag = true; moved = false;
    const c = kind(); btn.setPointerCapture(e.pointerId); sx = e.clientX - x / c.follow; sy = e.clientY - y / c.follow; box.classList.add('dragging'); if (c.gear) { rBase = r; g0 = x - y; }
    raf = requestAnimationFrame(loop);
  });
  btn.addEventListener('pointermove', e => {
    if (!drag) return;
    const c = kind(), nx = (e.clientX - sx) * c.follow, ny = (e.clientY - sy) * c.follow;
    vx = vx * .5 + (nx - x) * .5; vy = vy * .5 + (ny - y) * .5; x = nx; y = ny;
    if (Math.hypot(x, y) > 6) moved = true;
  });
  const end = () => {
    if (!drag) return; drag = false;
    if (!moved) { cancelAnimationFrame(raf); x = y = vx = vy = 0; box.classList.remove('dragging'); next(); return; }
    const c = kind();
    if (c.gear) rBase = Math.round((rBase + (x - y - g0) * c.gear) / c.snap) * c.snap;
    if (c.shake) shake = 18;
    if (Math.hypot(vx, vy) > 14 / (c.follow || 1)) pend = true;   // gewechselt wird erst, wenn die Form zur Ruhe kommt
  };
  btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end);
  btn.addEventListener('click', e => { if (e.detail === 0) next(); });   // Tastatur
  btn.addEventListener('dragstart', e => e.preventDefault());
}
/* Thesis-Leser: Vollbild wie die Lightbox, Doppelseiten, Seitenzahlen, Pfeile und Tastatur */
function reader(bk, onClose) {
  const base = bk.dataset.pages, N = +bk.dataset.count; if (!base || !N) { location.href = bk.dataset.pdf; return; }
  const one = matchMedia('(max-width: 800px)').matches;
  const src = n => base + String(n).padStart(3, '0') + '.jpg';
  // Doppelseiten wie im gedruckten Heft: Seite 1 allein rechts, dann 2–3, 4–5 …
  const spreads = one ? Array.from({ length: N }, (_, k) => [k + 1]) : [[0, 1]].concat(Array.from({ length: Math.ceil((N - 1) / 2) }, (_, k) => [2 + 2 * k, 3 + 2 * k <= N ? 3 + 2 * k : 0]));
  let i = 0;
  const el = document.createElement('div'); el.className = 'reader'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', t('Read the thesis'));
  el.innerHTML = `<div class="rd-spread"></div>
    <div class="rd-bar glass"><button type="button" class="rd-prev" aria-label="${t('Previous page')}">←</button><span class="rd-num"></span><button type="button" class="rd-next" aria-label="${t('Next page')}">→</button>
    <input class="rd-range" type="range" min="0" max="${spreads.length - 1}" value="0" aria-label="${t('Go to page')}"><a class="rd-dl" href="${esc(bk.dataset.pdf)}" download>PDF ↓</a></div>
    <button class="lb-close glass" type="button" aria-label="${t('Close')}">✕</button>`;
  const sp = el.querySelector('.rd-spread'), num = el.querySelector('.rd-num'), range = el.querySelector('.rd-range');
  const show = (k, dir) => {
    i = Math.max(0, Math.min(spreads.length - 1, k)); const pg = spreads[i];
    sp.dataset.dir = dir || ''; sp.classList.remove('turn'); void sp.offsetWidth; sp.classList.add('turn');
    sp.innerHTML = pg.map(n => n ? `<img src="${src(n)}" alt="${t('Page')} ${n}" draggable="false">` : `<span class="rd-blank"></span>`).join('');
    const real = pg.filter(Boolean); num.textContent = `${t('Page')} ${real.join('–')} / ${N}`; range.value = i;
    spreads[i + 1] && spreads[i + 1].filter(Boolean).forEach(n => { const im = new Image(); im.src = src(n); });
  };
  const close = () => { el.classList.remove('in'); document.removeEventListener('keydown', key); setTimeout(() => { el.remove(); document.documentElement.classList.remove('lb-open'); onClose && onClose(); bk.focus(); }, REDUCED ? 0 : 350); };
  const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(i + 1, 'next'); else if (e.key === 'ArrowLeft') show(i - 1, 'prev'); };
  el.querySelector('.rd-prev').onclick = () => show(i - 1, 'prev');
  el.querySelector('.rd-next').onclick = () => show(i + 1, 'next');
  el.querySelector('.lb-close').onclick = close;
  range.oninput = () => show(+range.value);
  sp.addEventListener('click', e => { const r = sp.getBoundingClientRect(); show(e.clientX > r.left + r.width / 2 ? i + 1 : i - 1, e.clientX > r.left + r.width / 2 ? 'next' : 'prev'); });
  let tx = 0; sp.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  sp.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) show(d < 0 ? i + 1 : i - 1, d < 0 ? 'next' : 'prev'); });
  el.addEventListener('click', e => { if (e.target === el) close(); });
  document.addEventListener('keydown', key);
  document.body.appendChild(el); document.documentElement.classList.add('lb-open');
  show(0); requestAnimationFrame(() => el.classList.add('in')); el.querySelector('.rd-next').focus();
}
function interactions() {
  document.querySelectorAll('[data-cvx]').forEach(btn => {
    const box = document.getElementById('cv-inline'); if (!box) return; const inner = box.firstElementChild;
    const set = open => { box.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); inner.inert = !open;
      btn.innerHTML = t(open ? 'Hide CV' : 'View CV') + (open ? ' ↑' : ' ↓');
      if (open) setTimeout(() => box.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }), REDUCED ? 0 : 250);
      else btn.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); };
    btn.addEventListener('click', () => set(!box.classList.contains('open')));
    box.querySelector('[data-cvx-close]')?.addEventListener('click', () => set(false));
    if (location.hash === '#cv') set(true);
  });
  document.querySelectorAll('[data-book]').forEach(bk => {
    const st = bk.parentElement; let ry = 0, rx = 0, drag = false, moved = false, x0 = 0, y0 = 0, ry0 = 0;
    const set = () => bk.style.setProperty('--ry', ry.toFixed(1) + 'deg') || bk.style.setProperty('--rx', rx.toFixed(1) + 'deg');
    bk.addEventListener('pointerdown', e => { if (e.button) return; drag = true; moved = false; x0 = e.clientX; y0 = e.clientY; ry0 = ry; bk.setPointerCapture(e.pointerId); bk.classList.add('spin'); });
    bk.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - x0; if (Math.abs(dx) + Math.abs(e.clientY - y0) > 5) moved = true; ry = ry0 + dx * .6; rx = Math.max(-20, Math.min(20, -(e.clientY - y0) * .15)); set(); });
    const up = () => { if (!drag) return; drag = false; bk.classList.remove('spin'); st.classList.add('touched');
      if (moved) { ry = Math.round(ry / 180) * 180; rx = 0; set(); } };
    bk.addEventListener('pointerup', up); bk.addEventListener('pointercancel', up);
    bk.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); return; }
      const back = Math.round(ry / 180) % 2 !== 0;
      if (back) { ry = Math.round(ry / 180) * 180 + 180; set(); }
      bk.classList.add('open'); st.classList.add('touched');
      setTimeout(() => reader(bk, () => bk.classList.remove('open')), REDUCED ? 0 : 520); });
  });
  document.querySelectorAll('[data-vl]').forEach(b => { const v = b.previousElementSibling;
    if (REDUCED) { v.pause(); v.removeAttribute('autoplay'); b.textContent = t('Play'); b.setAttribute('aria-label', t('Play video loop')); }
    b.addEventListener('click', () => { if (v.paused) { v.play(); b.textContent = t('Pause'); b.setAttribute('aria-label', t('Pause video')); } else { v.pause(); b.textContent = t('Play'); b.setAttribute('aria-label', t('Play video loop')); } }); });
  document.querySelectorAll('.facts-more').forEach(b => b.addEventListener('click', () => {
    const open = b.previousElementSibling.classList.toggle('open'); b.setAttribute('aria-expanded', String(open)); b.textContent = t(open ? 'Fewer details' : 'More details'); }));
  navMenu();
  heroBlob();
  document.querySelectorAll('[data-toc]').forEach(a => {
    a.href = here('#' + a.dataset.toc);
    a.addEventListener('click', e => { const el = document.getElementById(a.dataset.toc); if (!el) return; e.preventDefault();
      el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', here('#' + a.dataset.toc)); });
  });
  motion();
  document.querySelectorAll('img').forEach(i => { if (!i.complete) i.addEventListener('load', () => navTheme(), { once: true }); });
  document.querySelectorAll('img.zoom').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); });
  document.querySelectorAll('[data-yt]').forEach(b => b.addEventListener('click', () => {
    b.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="${t('Project video')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    b.classList.add('playing');
  }, { once: true }));
  document.querySelectorAll('.proto').forEach(box => {
    const frame = box.querySelector('.proto-frame');
    // Figma zeigt den Screen in Originalgröße (1:1) mittig im iframe. Das iframe ist größer als der Screen,
    // wird mittig über den Gerätebildschirm gelegt und per CSS so skaliert, dass der Screen ihn genau füllt.
    const dev = box.querySelector('.device'), fw = +dev.dataset.w || 390, fh = +dev.dataset.h || 844, M = 220;
    const embed = u => {
      const x = new URL(u);
      if (x.pathname.startsWith('/proto/')) {
        ['viewport', 't', 'show-proto-sidebar'].forEach(k => x.searchParams.delete(k));
        x.searchParams.set('scaling', 'min-zoom'); x.searchParams.set('content-scaling', 'fixed'); x.searchParams.set('hide-ui', '1');
      }
      return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(x.toString())}`;
    };
    const fit = () => { const f = frame.querySelector('iframe'); if (!f) return;
      const k = frame.clientWidth / fw, W = fw + 2 * M, H = fh + 2 * M;
      Object.assign(f.style, { inset: 'auto', width: W + 'px', height: H + 'px', left: (frame.clientWidth - W) / 2 + 'px', top: (frame.clientHeight - H) / 2 + 'px', transform: `scale(${k})`, transformOrigin: '50% 50%' }); };
    const load = u => { frame.dataset.src = u; frame.innerHTML = `<iframe src="${embed(u)}" title="${t('Figma prototype')}" allowfullscreen loading="lazy"></iframe>`; frame.classList.add('live'); fit(); };
    addEventListener('resize', fit, { passive: true });
    box.querySelector('.proto-load')?.addEventListener('click', () => load(frame.dataset.src));
    box.querySelectorAll('[data-figma]').forEach(tab => tab.addEventListener('click', () => {
      box.querySelectorAll('[data-figma]').forEach(x => x.setAttribute('aria-selected', String(x === tab)));
      if (frame.classList.contains('live')) load(tab.dataset.figma); else frame.dataset.src = tab.dataset.figma;
    }));
  });
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const note = b.querySelector('[data-note]'), v = b.dataset.copy;
    try { await navigator.clipboard.writeText(v); if (note) { note.textContent = t('Copied') + ' ✓'; setTimeout(() => { note.textContent = t('Copy e-mail'); }, 1600); } }
    catch (e) { location.href = 'mailto:' + v; }
  }));
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === LANG) return;
    LANG = b.dataset.lang;
    try { localStorage.setItem('lang', LANG); } catch (e) {}
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.set('lang', LANG); history.replaceState(null, '', u); }
    const y = scrollY; render().then(() => scrollTo(0, y));
  }));
  if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) { const go = () => { if (Math.abs(el.getBoundingClientRect().top) > 120) el.scrollIntoView(); }; setTimeout(go, 60); setTimeout(go, 500); setTimeout(go, 1100); } }
}

async function render() {
  const root = $('#app'), page = document.body.dataset.page;
  document.documentElement.lang = LANG;
  try {
    const data = await loadAll();
    if (page === 'home') root.innerHTML = home(data);
    else if (page === 'about') root.innerHTML = aboutPage(data, await load('content/cv.yml').catch(() => null));
    else if (page === 'notfound') root.innerHTML = notFound(data);
    else if (page === 'cv') root.innerHTML = cvPage(data, await load('content/cv.yml'));
    else if (page === 'impressum' || page === 'privacy') root.innerHTML = legalPage(data, page, await load('content/legal.yml'));
    else root.innerHTML = project(data, document.body.dataset.slug || new URLSearchParams(location.search).get('p'));
    interactions();
    document.documentElement.classList.add('ready');
  } catch (e) {
    root.innerHTML = `<p class="loading">${t('Content could not be loaded:')} ${esc(e.message)}<br>${t('Check the YAML files in /content.')}</p>`;
    console.error(e);
  }
}
render();
