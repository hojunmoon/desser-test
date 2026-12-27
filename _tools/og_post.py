#!/usr/bin/env python3
"""글의 공유 이미지(og/<이름>.jpg, 1200x630)를 만드는 도구.

  python3 _tools/og_post.py 2027-changes     # 글 하나
  python3 _tools/og_post.py --all            # _blog/posts 의 모든 글
  python3 _tools/og_post.py home play        # 홈과 '심심할 때' 이미지

글 맨 위 정보의 og: 줄이 제목이에요. 줄을 바꿀 곳에 | 를 넣어요. og 가 없으면 short 를 써요.
"""
import json, os, re, sys, glob, html
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = json.load(open(os.path.join(ROOT, '_blog/icons.json'), encoding='utf-8'))
SITE = json.load(open(os.path.join(ROOT, '_blog/site.json'), encoding='utf-8'))
CATS = {c['id']: c['n'] for c in SITE['cats']}

CSS = """*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:"Pretendard Variable",Pretendard,"Noto Sans CJK KR","Noto Sans KR",sans-serif;color:#fff;background:var(--c);display:grid;grid-template-columns:1fr 430px;align-items:center;padding:0 64px 0 76px;word-break:keep-all;overflow:hidden}
.k{font-size:32px;font-weight:700;opacity:.88}h1{font-size:92px;line-height:1.17;font-weight:900;letter-spacing:-.045em;margin:14px 0 40px}
.b{display:flex;align-items:center;gap:14px;font-size:32px;font-weight:800;letter-spacing:-.03em}.b i{width:36px;height:36px;border-radius:11px;background:#ff5c8a;box-shadow:inset 0 -6px 0 rgba(0,0,0,.14);transform:rotate(-8deg)}
svg{width:430px;height:auto}.g{display:grid;grid-template-columns:1fr 1fr;gap:18px}.g span{border-radius:34px;display:grid;place-items:center;aspect-ratio:1/.84}.g svg{width:150px}"""


def page(color, kick, title, art):
    t = '<br>'.join(html.escape(x) for x in title.split('|'))
    return f'<!DOCTYPE html><meta charset="utf-8"><style>{CSS}</style><body style="--c:{color}"><div><p class="k">{html.escape(kick)}</p><h1>{t}</h1><p class="b"><i></i>몽글테스트</p></div>{art}</body>'


def meta(slug):
    raw = open(os.path.join(ROOT, f'_blog/posts/{slug}.html'), encoding='utf-8').read()
    return {k.strip(): v.strip() for k, v in (ln.split(':', 1) for ln in re.match(r'<!--\n(.*?)\n-->', raw, re.S).group(1).split('\n') if ':' in ln)}


def grid(names, colors):
    return '<div class="g">' + ''.join(f'<span style="background:{c}">{ICONS[n]}</span>' for n, c in zip(names, colors)) + '</div>'


def build(slug):
    if slug == 'home':
        return page('#d6336c', '요즘 필요한 생활 정보', '짧게 확인하고|심심하면 한 판', grid(['cal', 'bell', 'cat', 'grid'], ['#e2513f', '#1f2f5c', '#3d9bff', '#1f8a8a']))
    if slug == 'play':
        return page('#2b1a17', '로그인 없이 바로', '얼마나|심심하세요?', grid(['cat', 'abc', 'heart', 'sheep'], ['#3d9bff', '#5b3fd6', '#ff5a5f', '#a4161a']))
    m = meta(slug)
    return page(m['color'], CATS[m['cat']], m.get('og') or m['short'], ICONS[m['icon']])


def main():
    names = sys.argv[1:]
    if not names:
        sys.exit(__doc__)
    if '--all' in names:
        names = [os.path.basename(p)[:-5] for p in sorted(glob.glob(os.path.join(ROOT, '_blog/posts/*.html')))]
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={'width': 1200, 'height': 630})
        for n in names:
            pg.set_content(build(n))
            pg.wait_for_timeout(150)
            w = pg.evaluate("()=>{const h=document.querySelector('h1');let s=92;while((h.scrollWidth>h.clientWidth||h.offsetHeight>400)&&s>54){s-=4;h.style.fontSize=s+'px'}return s}")
            pg.screenshot(path=os.path.join(ROOT, f'og/{n}.jpg'), type='jpeg', quality=88)
            print(f'og/{n}.jpg (제목 {w}px)')
        b.close()


if __name__ == '__main__':
    main()
