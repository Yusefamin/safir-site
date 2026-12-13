"""Build the October-layout Safir site with the 2026 brand and profile content.
Usage: build2.py OUT [--preview]   (--preview: flat file names for an artifact, no canonical tags)"""
import os, sys, re, shutil
from jinja2 import Environment, FileSystemLoader, select_autoescape
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from content import C
from content2 import C2

OUT = sys.argv[1]
PREVIEW = '--preview' in sys.argv
PAGES = ['index', 'solutions', 'about', 'contact']
TITLES = {'index': 'title_home', 'solutions': 'title_solutions', 'about': 'title_about', 'contact': 'title_contact'}
BASE_URL = 'https://yusefamin.github.io/safir-site/'
ASSETS = os.path.join(HERE, '..', 'assets')
env = Environment(loader=FileSystemLoader(os.path.join(HERE, 'tpl')), autoescape=select_autoescape(['html']))


class S(dict):
    __getattr__ = dict.__getitem__


def strings(lang):
    i = 0 if lang == 'ar' else 1
    d = {k: v[i] for k, v in C.items()}
    d.update({k: v[i] for k, v in C2.items()})
    return S(d)


def words(text):
    out, hl = [], False
    for w in text.replace('<hl>', ' <hl> ').replace('</hl>', ' </hl> ').split():
        if w == '<hl>': hl = True; continue
        if w == '</hl>': hl = False; continue
        out.append((w, hl))
    return out


def fname(lang, page):
    if PREVIEW:
        return ('' if lang == 'ar' else 'en-') + page + '.html'
    return ('' if lang == 'ar' else 'en/') + page + '.html'


def build():
    os.makedirs(os.path.join(OUT, 'assets', 'img'), exist_ok=True)
    if not PREVIEW: os.makedirs(os.path.join(OUT, 'en'), exist_ok=True)
    for f in ('v2.css', 'v2.js'): shutil.copy(os.path.join(HERE, f), os.path.join(OUT, 'assets', f))
    for f in ('logo.webp', 'logo-white.webp', 'emblem.webp', 'emblem-white.webp', 'favicon.png'):
        shutil.copy(os.path.join(ASSETS, f), os.path.join(OUT, 'assets', f))
    for f in os.listdir(os.path.join(ASSETS, 'img')):
        shutil.copy(os.path.join(ASSETS, 'img', f), os.path.join(OUT, 'assets', 'img', f))
    for lang in ('ar', 'en'):
        t = strings(lang)
        depth = '../' if (lang == 'en' and not PREVIEW) else ''
        for page in PAGES:
            def link(p, lang=lang):
                target = fname(lang, p)
                return os.path.basename(target) if not PREVIEW else target
            other = fname('en' if lang == 'ar' else 'ar', page)
            if not PREVIEW: other = ('en/' + page + '.html') if lang == 'ar' else ('../' + page + '.html')
            js = {'msg': t.msg_default, 'subject': t.msg_subject, 'head': t.msg_head, 'product': t.step_names[1], 'sep': '، ' if lang == 'ar' else ', '}
            html = env.get_template(page + '.html').render(t=t, lang=lang, page=page, title_key=TITLES[page], a=depth + 'assets/',
                     link=link, other_link=other, base_url=BASE_URL, js_strings=js, seo=not PREVIEW, mani_words=words(t.mani_text))
            path = os.path.join(OUT, fname(lang, page))
            open(path, 'w').write(html)
            print('wrote', fname(lang, page), len(html))
    if not PREVIEW:
        for d in ('', 'en'):
            for old, new in (('products.html', 'solutions.html'), ('story.html', 'about.html')):
                open(os.path.join(OUT, d, old), 'w').write('<!doctype html><meta charset="utf-8"><title>Safir</title><meta http-equiv="refresh" content="0; url=%s"><a href="%s">%s</a>' % (new, new, new))


build()
