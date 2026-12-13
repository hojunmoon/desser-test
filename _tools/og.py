import sys
from PIL import Image, ImageDraw, ImageFont

S = 2  # supersample
W, H = 1200, 630
BLACK = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
BOLD = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'

def face(d, x, y, w, fill, stroke):
    h = int(w * 0.73)
    d.rounded_rectangle([x, y, x + w, y + h], radius=int(h * 0.42), fill=fill, outline=stroke, width=int(w * 0.04))
    e = int(w * 0.05)
    for cx in (x + w * 0.33, x + w * 0.67):
        d.ellipse([cx - e, y + h * 0.38 - e, cx + e, y + h * 0.38 + e], fill='#2b1a17')
    d.arc([x + w * 0.4, y + h * 0.38, x + w * 0.6, y + h * 0.66], 20, 160, fill='#2b1a17', width=int(w * 0.035))
    for cx in (x + w * 0.22, x + w * 0.78):
        r = w * 0.06
        d.ellipse([cx - r, y + h * 0.55 - r, cx + r, y + h * 0.55 + r], fill='#ff9ab8')

def make(out, bg, dark, title, sub, faces):
    im = Image.new('RGB', (W * S, H * S), bg)
    d = ImageDraw.Draw(im)
    lines = title.split('\\n')
    f = ImageFont.truetype(BLACK, 92 * S, index=1)
    y = (70 + (2 - len(lines)) * 70) * S
    for ln in lines:
        tw = d.textlength(ln, font=f)
        d.text(((W * S - tw) / 2 + 6 * S, y + 6 * S), ln, font=f, fill=dark)
        d.text(((W * S - tw) / 2, y), ln, font=f, fill='white')
        y += 112 * S
    fs = ImageFont.truetype(BOLD, 38 * S, index=1)
    tw = d.textlength(sub, font=fs)
    d.text(((W * S - tw) / 2, y + 8 * S), sub, font=fs, fill='white')
    n = len(faces)
    fw = 140 * S
    gap = 24 * S
    total = n * fw + (n - 1) * gap
    x0 = (W * S - total) / 2
    fy = H * S - 190 * S
    for i, (c, s) in enumerate(faces):
        face(d, x0 + i * (fw + gap), fy, fw, c, s)
    im.resize((W, H), Image.LANCZOS).save(out, quality=90)

if __name__ == '__main__':
    out, bg, dark, title, sub, *fc = sys.argv[1:]
    faces = [tuple(p.split('/')) for p in fc]
    make(out, bg, dark, title, sub, faces)
