#!/usr/bin/env python3
"""Erzeugt aus /content automatisch:
   • p/<projekt>/index.html  – eigene Adresse pro Projekt (mit Vorschau für LinkedIn, WhatsApp …)
   • og/<projekt>.png        – Vorschaubild pro Projekt (1200 × 630)
   • index.html, about.html, impressum.html, datenschutz.html, project.html (Grundgerüst)
   • sitemap.xml, robots.txt
Läuft automatisch über GitHub Actions bei jeder Änderung (.github/workflows/build.yml).
Lokal: pip install pyyaml pillow && python scripts/build_pages.py
"""
import hashlib, html, os, shutil, sys
import yaml
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
FONT = os.path.join('scripts', 'fonts')
esc = lambda s: html.escape(str(s or ''), quote=True)

site = yaml.safe_load(open('content/site.yml', encoding='utf-8'))
order = [str(s) for s in (yaml.safe_load(open('content/projects.yml', encoding='utf-8')) or []) if s]
projects = []
for slug in order:
    path = f'content/projects/{slug}.yml'
    if os.path.exists(path):
        p = yaml.safe_load(open(path, encoding='utf-8')) or {}
        p['slug'] = slug
        projects.append(p)
URL = str(site.get('url') or '').rstrip('/')
NAME = site.get('name', '')
def ver(f):  # Versionsnummer gegen veraltete Browser-Caches
    return hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]
V_CSS, V_JS = ver('assets/css/style.css'), ver('assets/js/site.js')
ICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23f2efe6'/%3E"
        "%3Crect x='4' y='4' width='56' height='56' fill='none' stroke='%230a0a0a' stroke-width='6'/%3E%3Ctext x='32' y='42' font-family='monospace' "
        "font-weight='700' font-size='26' text-anchor='middle'%3EES%3C/text%3E%3C/svg%3E")


def shell(title, desc, image, page, path, slug=None, base=''):
    canon = f'{URL}/{path}'
    extra = f' data-slug="{esc(slug)}"' if slug else ''
    base_tag = f'<base href="{base}">\n' if base else ''
    redirect = ''
    if page == 'project' and not slug:  # alte Links project.html?p=… → neue Adresse
        redirect = "<script>(function(){var s=new URLSearchParams(location.search).get('p');if(s)location.replace('p/'+encodeURIComponent(s)+'/');})();</script>\n"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{base_tag}<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{esc(canon)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{esc(NAME)}">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canon)}">
<meta property="og:image" content="{esc(URL + '/' + image)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="assets/icons/favicon-32.png">
<link rel="icon" href="favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png">
<link rel="stylesheet" href="assets/css/style.css?v={V_CSS}">
{redirect}</head>
<body data-page="{page}"{extra}>
<div id="app"><div class="loader" role="status" aria-label="Loading"><img src="assets/img/blobs/blob-1.png" alt=""><img src="assets/img/blobs/blob-2.png" alt=""><img src="assets/img/blobs/blob-4.png" alt=""><img src="assets/img/blobs/blob-6.png" alt=""><img src="assets/img/blobs/blob-8.png" alt=""></div></div>
<script src="assets/js/js-yaml.min.js"></script>
<script src="assets/js/site.js?v={V_JS}"></script>
</body>
</html>
"""


# ---------- Vorschaubilder ----------
def font(name, size):
    return ImageFont.truetype(os.path.join(FONT, name), size)


def wrap(draw, text, fnt, width):
    words, lines, cur = str(text).split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=fnt) <= width or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def og_image(out, title, kicker, line, img=None, bg='#dddddd', blob=False):
    """Vorschaubild beim Teilen (1200 × 630), im Stil der Seite: hellgrau, Inter, Bild rechts mit runden Ecken."""
    from PIL import ImageFilter
    W, H, ink, grey, paper = 1200, 630, (17, 17, 17), (110, 110, 115), (239, 239, 239)
    F = lambda n, s: ImageFont.truetype(os.path.join('assets/fonts', n), s)
    im = Image.new('RGB', (W, H), paper); d = ImageDraw.Draw(im)
    pad = 64; tx = pad
    iw = 0
    if img and os.path.exists(img):
        src = Image.open(img).convert('RGBA')
        if blob:
            iw = 430; src.thumbnail((iw, iw), Image.LANCZOS)
            sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); a = src.split()[3].point(lambda v: v * 45 // 255)
            ix, iy = W - pad - src.width + 10, (H - src.height) // 2 - 16
            sh.paste((0, 40, 120, 255), (ix, iy + 40), a); sh = sh.filter(ImageFilter.GaussianBlur(30))
            im.paste(sh, (0, 0), sh); im.paste(src, (ix, iy), src)
        else:
            iw, ih = 560, H - 2 * pad
            # einfarbiger Rand (z. B. Freisteller auf Grau): ganz zeigen, sonst randlos zuschneiden
            rgb = src.convert('RGB'); edge = [rgb.getpixel((x, y)) for x in (2, rgb.width - 3) for y in range(0, rgb.height, max(1, rgb.height // 12))]
            flat = max(max(c[i] for c in edge) - min(c[i] for c in edge) for i in range(3)) < 18
            if flat:
                bg = edge[0]; r = min(iw * .92 / src.width, ih / src.height)
                src = src.resize((int(src.width * r), int(src.height * r)), Image.LANCZOS)
                pad_im = Image.new('RGBA', (iw, ih), bg + (255,)); pad_im.paste(src, ((iw - src.width) // 2, (ih - src.height) // 2), src); src = pad_im
            else:
                r = max(iw / src.width, ih / src.height); src = src.resize((int(src.width * r), int(src.height * r)), Image.LANCZOS)
                cx, cy = (src.width - iw) // 2, (src.height - ih) // 2; src = src.crop((cx, cy, cx + iw, cy + ih))
            m = Image.new('L', (iw, ih), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, iw - 1, ih - 1), 28, fill=255)
            tile = Image.new('RGB', (iw, ih), bg); tile.paste(src, (0, 0), src)
            im.paste(tile, (W - pad - iw, pad), m)
    tw = W - 2 * pad - (iw + 56 if iw else 0)
    # Logo-Zeile oben
    logo = 'assets/img/blob-blue.png'
    if os.path.exists(logo):
        lg = Image.open(logo).convert('RGBA'); lg.thumbnail((40, 40), Image.LANCZOS); im.paste(lg, (tx, pad), lg)
    d.text((tx + 54, pad + 8), NAME, font=F('inter-500.woff', 24), fill=ink)
    size = 72
    while size > 40:
        ft = F('inter-display-regular.woff', size); tl = wrap(d, title, ft, tw)
        if len(tl) <= 3: break
        size -= 4
    y = 200 if len(tl) < 3 else 170
    kf = F('inter-400.woff', 22)
    kl = wrap(d, kicker, kf, tw)[:2]
    for k, l in enumerate(kl): d.text((tx, y - 46 - (len(kl) - 1 - k) * 30), l, font=kf, fill=grey)
    for l in tl: d.text((tx - 2, y), l, font=ft, fill=ink); y += int(size * 1.08)
    y += 18; lf = F('inter-400.woff', 26)
    for l in wrap(d, line, lf, tw)[:3]: d.text((tx, y), l, font=lf, fill=(70, 70, 75)); y += 36
    d.text((tx, H - pad - 24), 'enoveqz.github.io', font=F('inter-400.woff', 22), fill=(0, 113, 227))
    im.save(out, optimize=True)


os.makedirs('og', exist_ok=True)
hero = ' '.join(str(site.get('hero', '')).split())
_ab = yaml.safe_load(open('content/about.yml', encoding='utf-8')) or {}
og_image('og/home.png', hero or NAME, 'Strategic Design · IoT · HCI', 'Open to PhD positions and research roles', 'assets/img/blob-hero-v3.webp', blob=True)
for p in projects:
    img = p.get('card') or p.get('cover') or p.get('tile')
    og_image(f"og/{p['slug']}.png", p.get('title', ''), p.get('kind', ''), p.get('line', ''), img, p.get('tile_bg', '#dddddd'))

# ---------- Seiten ----------
mt, md = site.get('meta_title', NAME), site.get('meta_description', '')
pages = {
    'index.html': shell(mt, md, 'og/home.png', 'home', ''),
    'about.html': shell('About · ' + NAME, md, 'og/home.png', 'about', 'about.html'),
    'cv.html': shell('CV · ' + NAME, 'Curriculum vitae of ' + NAME + ': education, experience, projects and skills.', 'og/home.png', 'cv', 'cv.html'),
    'project.html': shell(mt, md, 'og/home.png', 'project', 'project.html'),
    'impressum.html': shell('Impressum · ' + NAME, 'Impressum', 'og/home.png', 'impressum', 'impressum.html'),
    '404.html': shell('404 · ' + NAME, 'Page not found', 'og/home.png', 'notfound', '404.html', None, '/'),
    'datenschutz.html': shell('Datenschutz · ' + NAME, 'Datenschutzerklärung', 'og/home.png', 'privacy', 'datenschutz.html'),
}
for f, c in pages.items():
    open(f, 'w', encoding='utf-8').write(c)
if os.path.isdir('p'):
    shutil.rmtree('p')
for p in projects:
    d = f"p/{p['slug']}"; os.makedirs(d, exist_ok=True)
    desc = p.get('subtitle') or p.get('line') or md
    open(f'{d}/index.html', 'w', encoding='utf-8').write(
        shell(f"{p.get('title')} · {NAME}", ' '.join(str(desc).split()), f"og/{p['slug']}.png", 'project', f"p/{p['slug']}/", p['slug'], '../../'))

urls = ['', 'about.html'] + [f"p/{p['slug']}/" for p in projects] + ['impressum.html', 'datenschutz.html']
open('sitemap.xml', 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    ''.join(f'  <url><loc>{esc(URL + "/" + u)}</loc></url>\n' for u in urls) + '</urlset>\n')
open('robots.txt', 'w').write(f'User-agent: *\nAllow: /\nSitemap: {URL}/sitemap.xml\n')
print('OK:', len(projects), 'Projekte →', ', '.join(p['slug'] for p in projects))
