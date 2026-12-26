#!/usr/bin/env python3
"""애드센스 승인 뒤 한 번에 광고를 켜는 도구.

  python3 _tools/adsense_on.py              # 모든 페이지 <head>에 애드센스 코드 + ads.js 연결 (자동 광고만)
  python3 _tools/adsense_on.py --slot 1234567890   # 디스플레이 광고 단위 번호까지 넣어 페이지 안 광고 칸도 채움
  python3 _tools/adsense_on.py --dry-run    # 바꿀 파일만 보여 주고 아무것도 안 바꿈
  python3 _tools/adsense_on.py --off        # 넣은 코드를 모두 빼서 원래대로

- 페이지에는 <!-- adsense --> … <!-- /adsense --> 사이의 광고 코드만 들어가요 (소유자 허락 범위: 광고 코드만).
- style.css, pro.css는 건드리지 않아요. 광고 칸을 보이게 하는 것은 ads.js가 맡아요.
- 광고 칸 위치 규칙은 ads.js 맨 위 설명을 보세요.
"""
import argparse, glob, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLIENT = 'ca-pub-7275002129604689'
PLACE = '<!-- 애드센스 승인 후 구글이 준 코드를 여기에 붙여 넣으세요 -->'
BLOCK_RE = re.compile(r'<!-- adsense -->.*?<!-- /adsense -->\n?', re.S)


def block(client):
    return ('<!-- adsense -->\n'
            f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={client}" crossorigin="anonymous"></script>\n'
            '<script src="ads.js?v=1" defer></script>\n'
            '<!-- /adsense -->\n')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--slot', default='')
    ap.add_argument('--off', action='store_true')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    if a.slot and not re.fullmatch(r'\d{6,}', a.slot):
        sys.exit('광고 단위 번호(data-ad-slot)는 숫자만 넣어 주세요.')
    ads_txt = open(os.path.join(ROOT, 'ads.txt'), encoding='utf-8').read()
    if CLIENT.replace('ca-', '') not in ads_txt:
        sys.exit('ads.txt의 게시자 ID와 이 도구의 CLIENT가 달라요. 확인해 주세요.')
    changed = []
    for path in sorted(glob.glob(os.path.join(ROOT, '*.html'))):
        s = open(path, encoding='utf-8').read()
        t = BLOCK_RE.sub('', s)
        if not a.off:
            if PLACE in t:
                t = t.replace(PLACE, PLACE + '\n' + block(CLIENT).rstrip('\n'), 1)
            elif '</head>' in t:
                t = t.replace('</head>', block(CLIENT) + '</head>', 1)
        if t != s:
            changed.append(os.path.basename(path))
            if not a.dry_run:
                open(path, 'w', encoding='utf-8').write(t)
    js = os.path.join(ROOT, 'ads.js')
    j = open(js, encoding='utf-8').read()
    j2 = re.sub(r"slot:'\d*'", f"slot:'{'' if a.off else a.slot}'", j, count=1)
    if j2 != j:
        changed.append('ads.js')
        if not a.dry_run:
            open(js, 'w', encoding='utf-8').write(j2)
    print(('(미리 보기) ' if a.dry_run else '') + f'{len(changed)}개 파일: ' + ', '.join(changed))


if __name__ == '__main__':
    main()
