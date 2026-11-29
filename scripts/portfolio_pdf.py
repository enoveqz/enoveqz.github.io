"""Portfolio als PDF (A4 quer) aus den Inhalten der Website.

Aufruf:  python3 scripts/portfolio_pdf.py        → assets/cv/Enis-Sentuerk-Portfolio.pdf
Braucht: playwright (chromium). Texte kommen aus content/*.yml, die Auswahl der Bilder steht unten.
"""
import html, os, yaml
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
Y = lambda p: yaml.safe_load(open(p, encoding='utf-8'))
site, about, cv = Y('content/site.yml'), Y('content/about.yml'), Y('content/cv.yml')
P = {s: Y(f'content/projects/{s}.yml') for s in ['somnia', 'or3', 'foodbox', 'festool-insight', 'pathaware']}
URL = 'enoveqz.github.io'
e = lambda s: html.escape(' '.join(str(s or '').split()))


def sec(p, start):
    return next(x for x in p['sections'] if str(x.get('heading', '')).startswith(start))


def paras(t):
    return ''.join(f'<p>{e(x)}</p>' for x in str(t or '').split('\n\n') if x.strip())


def facts(p, keys):
    d = {k: v for k, v in p.get('facts', [])}
    return '<dl class="facts">' + ''.join(f'<div><dt>{e(k)}</dt><dd>{e(d[k])}</dd></div>' for k in keys if k in d) + '</dl>'


def fig(src, cap='', cls=''):
    return f'<figure class="{cls}"><img src="{src}">' + (f'<figcaption>{e(cap)}</figcaption>' if cap else '') + '</figure>'


def head(p, n, tot, label):
    return f'<header class="ph"><span>{e(p["title"])} · {e(label)}</span><span>{n} / {tot}</span></header>'


def foot(page):
    return f'<footer class="pf"><span>Enis Sentürk · Portfolio 2026</span><span>{URL}</span><span>{page:02d}</span></footer>'


def opener(p, slug, img, keys, contain=False):
    q = next((x['text'] for x in p['sections'] if x['type'] == 'question'), '')
    s = p.get('summary') or []
    lab = ['Problem', 'Solution', 'Result']
    return f'''<section class="page opener">
      <div class="op-img{' contain' if contain else ''}">{fig(img)}</div>
      <div class="op-txt">
        <p class="kind">{e(p["kind"])} · {e(p["year"])}</p>
        <h1>{e(p["title"])}</h1>
        <p class="line">{e(p["line"])}</p>
        {f'<p class="q"><span>Research question</span>{e(q)}</p>' if q else ''}
        <div class="sum">{''.join(f'<div><b>{lab[i]}</b><p>{e(t)}</p></div>' for i, t in enumerate(s[:3]))}</div>
        {facts(p, keys)}
        <p class="more">Full case study: {URL}/p/{slug}</p>
      </div></section>'''


pages = []
# 1 Titel
pages.append(f'''<section class="page cover">
  <div class="cv-l"><img class="logo" src="assets/img/blob-blue.png"><p class="kind">Portfolio 2026 · Selected work</p>
    <h1>{e(site.get("hero"))}</h1><p class="lead">{e(site.get("intro"))}</p>
    <p class="who"><b>Enis Sentürk</b><br>M.A. Strategic Design · B.A. Internet of Things<br>HfG Schwäbisch Gmünd</p>
    <p class="contact">{e(site.get("email"))}<br>{URL}</p></div>
  <div class="cv-r"><img src="assets/img/blob-hero-v3.webp"></div></section>''')
# 2 Über mich
edu = ''.join(f'<li><span>{e(x["when"])}</span>{e(x["title"])}, {e(x.get("where", ""))}</li>' for x in cv['education'][:2])
exp = ''.join(f'<li><span>{e(x["when"])}</span>{e(x["title"])}, {e(x.get("where", ""))}</li>' for x in cv['experience'][:3])
ints = ''.join(f'<div><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p></div>' for x in about.get('interests', []))
pages.append(f'''<section class="page about">
  <div class="ab-img">{fig(about["portrait"])}</div>
  <div class="ab-txt"><p class="kind">About</p><h2>Somewhere between dreaming and building.</h2>
    {paras(about.get("lead"))}
    <div class="cols"><div><h4>Education</h4><ul class="tl">{edu}</ul></div><div><h4>Experience</h4><ul class="tl">{exp}</ul></div></div>
    <h4>Research interests</h4><div class="ints">{ints}</div>
    <h4>Contents</h4><ol class="toc"><li>SOMNIA <span>Master’s thesis · 03</span></li><li>OR3 <span>Emergency department · 06</span></li><li>Foodbox <span>IoT prototype · 09</span></li><li>More work <span>12</span></li></ol>
  </div></section>''')

# SOMNIA
s = P['somnia']
pages.append(opener(s, 'somnia', 'assets/img/somnia/cover.jpg', ['My role', 'Supervision', 'Methods'], contain=True))
c1, c2 = sec(s, 'Sleep protection'), sec(s, 'The QQRT')
pages.append(f'''<section class="page two">{head(s, 2, 3, "Research and framework")}
  <div class="t"><h2>{e(c1["heading"])}</h2>{paras(c1["text"])}<h2>{e(c2["heading"])}</h2>{paras(c2["text"])}</div>
  <div class="i stack">{fig("assets/img/somnia/process-framework-early.jpg", "Early version: six equal fields. Ethics and safety was still one of them.")}{fig("assets/img/somnia/framework.jpg", "Final framework with the QQRT gate at its centre.")}</div></section>''')
ph = sec(s, 'From app')
items = ph.get('items', [])
fin = sec(s, 'What stays')
pages.append(f'''<section class="page">{head(s, 3, 3, "Three phases, app and outlook")}
  <div class="phases">{''.join(f'<div>{fig(x["image"])}<p class="kind">{e(x["label"])} · {e(x["meta"])}</p><h3>{e(x["title"])}</h3><p>{e(x["text"])}</p></div>' for x in items)}</div>
  <div class="row2"><div class="t">{paras(fin["text"].split(chr(10)+chr(10))[-1])}<p class="more">Read the full thesis (196 pages): {URL}/p/somnia#thesis</p></div>
  <div class="i duo">{fig("assets/img/somnia/app-hand.jpg", "An app without sleep scores")}{fig("assets/img/somnia/app-dream.jpg", "Morning dream journal, voice to text")}</div></div></section>''')

# OR3
o = P['or3']
pages.append(opener(o, 'or3', 'assets/img/or3/or3-wristband.jpg', ['Partner', 'Team', 'My role', 'Methods']))
r = sec(o, 'Research before')
cap = {g[0]: g[1] for g in r['gallery']}
pages.append(f'''<section class="page">{head(o, 2, 3, "Research")}
  <div class="research"><div class="t"><h2>{e(r["heading"])}</h2>{paras(r["text"])}{paras(sec(o, "On site")["text"])}</div>
  {fig("assets/img/or3/process-stakeholders.jpg", cap["assets/img/or3/process-stakeholders.jpg"], "sq")}</div>
  {fig("assets/img/or3/process-journey.jpg", cap["assets/img/or3/process-journey.jpg"], "wide")}</section>''')
w = sec(o, 'A wristband')
pages.append(f'''<section class="page two">{head(o, 3, 3, "Solution and prototype")}
  <div class="t"><h2>{e(w["heading"])}</h2>{paras(w["text"])}<ul class="mods">{''.join(f'<li><b>{e(c[0])}</b> {e(c[1])}</li>' for c in w.get("cards", []))}</ul></div>
  <div class="i grid4">{fig("assets/img/or3/or3-handover.jpg", "Handover at registration")}{fig("assets/img/or3/or3-signs.jpg", "Modular signage, full scale")}{fig("assets/img/or3/or3-waitscreen.jpg", "Waiting-room screen")}{fig("assets/img/or3/or3-dashboard.jpg", "Staff dashboard")}</div></section>''')

# Foodbox
f = P['foodbox']
pages.append(opener(f, 'foodbox', 'assets/img/foodbox/foodbox-box.jpg', ['Team', 'My role', 'Tech']))
b = sec(f, 'A box that')
pages.append(f'''<section class="page two">{head(f, 2, 3, "Concept")}
  <div class="t"><h2>{e(sec(f, "Good food")["heading"])}</h2>{paras(sec(f, "Good food")["text"])}<h2>{e(b["heading"])}</h2>{paras(b["text"])}</div>
  <div class="i stack">{fig("assets/img/foodbox/process-scribbles.jpg", "Scribbles: from many small compartments to three, right the final prototype scribble")}{fig("assets/img/foodbox/fb-flow.jpg", b.get("caption"))}</div></section>''')
bl = sec(f, 'Built and')
pages.append(f'''<section class="page two">{head(f, 3, 3, "Working prototype")}
  <div class="t"><h2>{e(bl["heading"])}</h2>{paras(bl["text"])}{facts(f, ["Tech"])}</div>
  <div class="i duo tall">{fig("assets/img/foodbox/foodbox-donation.jpg", "A donor places an apple in the Foodbox")}{fig("assets/img/foodbox/fb-dims.jpg", "Prototype with dimensions")}</div></section>''')

# Weitere Projekte + Kontakt
mw = ''
for slug, img in [('festool-insight', 'assets/img/festool-insight/card-v5.jpg'), ('pathaware', 'assets/img/pathaware/process-flow.jpg')]:
    p = P[slug]; role = dict(p.get('facts', [])).get('My role', '')
    mw += f'<div class="mw">{fig(img)}<div><p class="kind">{e(p["kind"])} · {e(p["year"])}</p><h3>{e(p["title"])}</h3><p>{e(p["line"])}</p><p class="small">{e(role)}</p><p class="more">{URL}/p/{slug}</p></div></div>'
pages.append(f'''<section class="page last"><p class="kind">More work</p><div class="mws">{mw}</div>
  <div class="talk"><h2>Let’s talk.</h2><p>{e(site.get("contact_text"))}</p><p class="contact">{e(site.get("email"))} · {URL}</p></div></section>''')

for i in range(len(pages)):
    if i: pages[i] = pages[i].replace('</section>', foot(i + 1) + '</section>', 1) if 'class="page' in pages[i] else pages[i]

CSS = open('scripts/portfolio_pdf.css', encoding='utf-8').read()
doc = f'<!doctype html><html lang="en"><head><meta charset="utf-8"><base href="file://{ROOT}/"><style>{CSS}</style></head><body>{"".join(pages)}</body></html>'
open('/tmp/portfolio.html', 'w', encoding='utf-8').write(doc)
out = 'assets/cv/Enis-Sentuerk-Portfolio.pdf'
with sync_playwright() as pw:
    br = pw.chromium.launch(); pg = br.new_page()
    pg.goto('file:///tmp/portfolio.html'); pg.wait_for_timeout(1500)
    pg.pdf(path=out, width='297mm', height='210mm', print_background=True, margin={'top': '0', 'bottom': '0', 'left': '0', 'right': '0'})
    br.close()
print(out, round(os.path.getsize(out) / 1e6, 1), 'MB,', len(pages), 'Seiten')
