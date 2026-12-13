"""Build the Safir site (Arabic at the root, English under en/) from content.py and tpl/."""
import os, sys, shutil
from jinja2 import Environment, FileSystemLoader, select_autoescape
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from content import C

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'out')
BASE_URL = 'https://yusefamin.github.io/safir-site/'
PAGES = ['index', 'solutions', 'about', 'contact']
TITLES = {'index': 'title_home', 'solutions': 'title_solutions', 'about': 'title_about', 'contact': 'title_contact'}

env = Environment(loader=FileSystemLoader(os.path.join(HERE, 'tpl')), autoescape=select_autoescape(['html']))


class Strings(dict):
    __getattr__ = dict.__getitem__


def strings(lang):
    i = 0 if lang == 'ar' else 1
    return Strings({k: v[i] for k, v in C.items()})


def render(lang, page, root, img, link, other_link, inline_css=None, inline_js=None):
    t = strings(lang)
    js = {'msg': t.msg_default, 'subject': t.msg_subject, 'head': t.msg_head,
          'product': t.step_names[1], 'sep': '، ' if lang == 'ar' else ', '}
    return env.get_template(page + '.html').render(
        t=t, lang=lang, page=page, title_key=TITLES[page], root=root, img=img, link=link,
        other_link=other_link, base_url=BASE_URL, js_strings=js, inline_css=inline_css, inline_js=inline_js)


def build_static(out):
    os.makedirs(os.path.join(out, 'en'), exist_ok=True)
    os.makedirs(os.path.join(out, 'assets', 'img'), exist_ok=True)
    css = open(os.path.join(HERE, 'site.css')).read()
    css = css.replace('url(PATTERN)', 'url(pattern.png)').replace('url(EMBLEM_TINT)', 'url(emblem-tint.png)')
    open(os.path.join(out, 'assets', 'site.css'), 'w').write(css)
    shutil.copy(os.path.join(HERE, 'site.js'), os.path.join(out, 'assets', 'site.js'))
    for lang in ('ar', 'en'):
        root = '' if lang == 'ar' else '../'
        for page in PAGES:
            link = (lambda p: (p + '.html') if p != 'index' else 'index.html')
            other = ('en/' if lang == 'ar' else '../') + (page + '.html')
            html = render(lang, page, root, root + 'assets/', link, other)
            path = os.path.join(out, '' if lang == 'ar' else 'en', page + '.html')
            open(path, 'w').write(html)
            print('wrote', os.path.relpath(path, out), len(html))
    # old addresses keep working
    for lang_dir, prefix in (('', ''), ('en', '')):
        for old, new in (('products.html', 'solutions.html'), ('story.html', 'about.html')):
            p = os.path.join(out, lang_dir, old)
            open(p, 'w').write('<!doctype html><meta charset="utf-8"><title>Safir</title>'
                               '<meta http-equiv="refresh" content="0; url=%s"><link rel="canonical" href="%s"><a href="%s">%s</a>' % (new, new, new, new))


if __name__ == '__main__':
    build_static(OUT)
