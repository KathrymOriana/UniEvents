"""Regenera las ilustraciones de eventos y campus (requiere: pip install pillow numpy). Uso: python client/scripts/generate-art.py
Genera ilustraciones estilizadas (escenas con luz, bruma, siluetas y grano) para eventos y campus."""
import numpy as np, random, math, os
from PIL import Image, ImageDraw, ImageFilter
W, H = 1200, 800
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'images')
os.makedirs(OUT + '/events', exist_ok=True); os.makedirs(OUT + '/photos', exist_ok=True)
rgb = lambda h: tuple(int(h.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4))

def vgrad(top, bot):
    t = np.linspace(0, 1, H)[:, None, None]; a = np.array(rgb(top), float); b = np.array(rgb(bot), float)
    return Image.fromarray((a + (b - a) * t).repeat(W, axis=1).astype('uint8'))
def glow(img, cx, cy, r, color, a=.8):
    y, x = np.ogrid[:H, :W]; m = np.clip(1 - np.sqrt((x - cx) ** 2 + (y - cy) ** 2) / r, 0, 1) ** 2 * a
    arr = np.asarray(img).astype(float); arr = arr * (1 - m[..., None]) + np.array(rgb(color), float) * m[..., None]
    return Image.fromarray(arr.astype('uint8'))
layer = lambda: Image.new('RGBA', (W, H), (0, 0, 0, 0))
def paste(img, lay, blur=0):
    if blur: lay = lay.filter(ImageFilter.GaussianBlur(blur))
    return Image.alpha_composite(img.convert('RGBA'), lay).convert('RGB')
def beams(img, ox, oy, targets, color, alpha=50, width=90, blur=14):
    l = layer(); d = ImageDraw.Draw(l)
    for tx, ty in targets: d.polygon([(ox, oy), (tx - width, ty), (tx + width, ty)], fill=rgb(color) + (alpha,))
    return paste(img, l, blur)
def bokeh(img, n, colors, rmin, rmax, alpha=70, region=(0, 0, W, H), blur=2.5, seed=1):
    rnd = random.Random(seed); l = layer(); d = ImageDraw.Draw(l)
    for _ in range(n):
        r = rnd.randint(rmin, rmax); x = rnd.randint(region[0], region[2]); y = rnd.randint(region[1], region[3])
        d.ellipse([x - r, y - r, x + r, y + r], fill=rgb(rnd.choice(colors)) + (rnd.randint(alpha // 2, alpha),))
    return paste(img, l, blur)
def people(img, y, n, color, size, seed=2, arms=.25, x0=0, x1=W):
    rnd = random.Random(seed); l = layer(); d = ImageDraw.Draw(l); col = rgb(color) + (255,)
    for _ in range(n):
        x = rnd.randint(x0, x1); s = size * rnd.uniform(.85, 1.15); yy = y + rnd.randint(-int(size * .3), int(size * .3))
        d.ellipse([x - s * .28, yy - s, x + s * .28, yy - s * .42], fill=col)
        d.rounded_rectangle([x - s * .7, yy - s * .38, x + s * .7, yy + s * 2], radius=int(s * .45), fill=col)
        if rnd.random() < arms:
            ax = x + rnd.choice([-1, 1]) * s * .6; d.line([(ax, yy - s * .2), (ax + rnd.uniform(-.2, .2) * s, yy - s * 1.9)], fill=col, width=int(s * .28))
    return paste(img, l, 1)
def finish(img, grain=7, vig=.55, seed=3):
    a = np.asarray(img).astype(float); a += np.random.default_rng(seed).normal(0, grain, a.shape[:2])[..., None]
    y, x = np.ogrid[:H, :W]; d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    a *= (1 - vig * np.clip(d - .45, 0, 1) ** 1.5)[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))

def stage(top, bot, a, b, seed=1):
    img = glow(vgrad(top, bot), W * .5, H * .42, W * .55, a, .55)
    img = beams(img, W * .5, -40, [(W * (.08 + .84 * i / 6), H * .75) for i in range(7)], b, 46, 60, 16)
    img = glow(img, W * .5, H * .55, W * .32, b, .35)
    img = bokeh(img, 26, [a, b, '#ffffff'], 10, 38, 60, (0, 0, W, int(H * .6)), 3, seed)
    img = people(img, H * .86, 26, '#06030d', 64, seed, .35)
    return finish(people(img, H * 1.02, 16, '#030108', 104, seed + 1, .3))
def hall(top, bot, a, b, seed=1):
    img = glow(vgrad(top, bot), W * .5, H * .3, W * .65, a, .45)
    l = layer(); d = ImageDraw.Draw(l); d.rounded_rectangle([W * .27, H * .13, W * .8, H * .5], radius=16, fill=rgb(b) + (240,))
    for i, wd in enumerate([.36, .24, .3, .2]): d.rounded_rectangle([W * .32, H * (.2 + i * .065), W * (.32 + wd), H * (.2 + i * .065) + 16], radius=8, fill=(255, 255, 255, 175))
    img = glow(paste(img, l, 0), W * .53, H * .32, W * .5, b, .4)
    img = beams(img, W * .5, -40, [(W * .35, H * .75), (W * .65, H * .75)], a, 34, 140, 26)
    img = bokeh(img, 14, [a, b], 8, 24, 45, (0, 0, W, int(H * .45)), 3, seed)
    l = layer(); d = ImageDraw.Draw(l); c = (5, 3, 11, 255)
    d.ellipse([W * .17, H * .36, W * .2, H * .36 + W * .037], fill=c); d.rounded_rectangle([W * .145, H * .43, W * .225, H * .7], radius=22, fill=c); d.rounded_rectangle([W * .22, H * .58, W * .27, H * .72], radius=6, fill=c)
    img = paste(img, l, 1)
    for r, (yy, n, sz, col) in enumerate([(.8, 16, 58, '#0a0618'), (.9, 14, 80, '#070412'), (1.02, 10, 112, '#030108')]): img = people(img, H * yy, n, col, sz, seed + r, .08)
    return finish(img)
def court(top, bot, a, b, seed=1):
    img = vgrad(top, bot)
    for x in (.18, .5, .82): img = glow(img, W * x, -30, 460, a, .55)
    img = beams(img, W * .5, -30, [(W * .2, H * .7), (W * .5, H * .7), (W * .8, H * .7)], '#ffffff', 22, 120, 20)
    l = layer(); d = ImageDraw.Draw(l)
    d.polygon([(0, H * .6), (W, H * .6), (W * 1.25, H), (-W * .25, H)], fill=rgb(b) + (80,))
    for i in range(1, 6): x = W * i / 6; d.line([(W * .5 + (x - W * .5) * .7, H * .6), (W * .5 + (x - W * .5) * 1.9, H)], fill=(255, 255, 255, 80), width=3)
    d.line([(0, H * .78), (W, H * .78)], fill=(255, 255, 255, 80), width=3)
    d.rectangle([W * .16, H * .4, W * .84, H * .6], fill=(10, 8, 24, 150))
    for i in range(1, 24): d.line([(W * .16 + i * W * .68 / 24, H * .4), (W * .16 + i * W * .68 / 24, H * .6)], fill=(255, 255, 255, 60))
    for j in range(1, 6): d.line([(W * .16, H * .4 + j * H * .2 / 6), (W * .84, H * .4 + j * H * .2 / 6)], fill=(255, 255, 255, 60))
    d.rectangle([W * .16, H * .4, W * .84, H * .415], fill=(255, 255, 255, 230)); d.rectangle([W * .15, H * .38, W * .16, H * .66], fill=(255, 255, 255, 200)); d.rectangle([W * .84, H * .38, W * .85, H * .66], fill=(255, 255, 255, 200))
    img = glow(paste(img, l, .6), W * .5, H * .26, 160, '#ffffff', .5)
    l = layer(); d = ImageDraw.Draw(l); bx, by = W * .5, H * .26; d.ellipse([bx - 46, by - 46, bx + 46, by + 46], fill=(255, 255, 255, 255))
    for ang in (0, 120, 240): d.arc([bx - 46, by - 46, bx + 46, by + 46], ang, ang + 80, fill=rgb(a) + (255,), width=7)
    return finish(people(paste(img, l, .8), H * .95, 22, '#05030b', 90, seed, .3))
def board(top, bot, a, b, seed=1):
    img = bokeh(glow(vgrad(top, bot), W * .5, H * .3, W * .5, a, .5), 18, [a, b, '#ffffff'], 8, 30, 45, (0, 0, W, int(H * .5)), 3, seed)
    l = layer(); d = ImageDraw.Draw(l); y0 = H * .5
    ys = [y0 + (H - y0) * (r / 8) ** 1.5 for r in range(9)]; hw = lambda y: W * (.2 + .95 * (y - y0) / (H - y0))
    xl = lambda y, c: W / 2 - hw(y) + 2 * hw(y) * c / 8
    for r in range(8):
        for c in range(8):
            d.polygon([(xl(ys[r], c), ys[r]), (xl(ys[r], c + 1), ys[r]), (xl(ys[r + 1], c + 1), ys[r + 1]), (xl(ys[r + 1], c), ys[r + 1])], fill=(rgb(a) + (200,)) if (r + c) % 2 else (14, 8, 34, 235))
    for r, c, kind in sorted([(2, 1, 'p'), (2, 3, 'p'), (2, 5, 'p'), (3, 4, 'p'), (1, 2, 'r'), (1, 5, 'k'), (4, 2, 'p'), (4, 6, 'p'), (5, 3, 'k'), (6, 5, 'r')]):
        ym = (ys[r] + ys[r + 1]) / 2; x = xl(ym, c + .5); s = (ys[r + 1] - ys[r]) * 1.5; yb = ys[r + 1] - s * .08; col = (7, 4, 18, 255); rim = rgb(b) + (255,)
        d.ellipse([x - s * .38, yb - s * .1, x + s * .38, yb + s * .1], fill=col, outline=rim)
        d.polygon([(x - s * .3, yb), (x + s * .3, yb), (x + s * .15, yb - s * .7), (x - s * .15, yb - s * .7)], fill=col)
        d.ellipse([x - s * .2, yb - s * 1.05, x + s * .2, yb - s * .65], fill=col, outline=rim)
        if kind == 'k': d.rectangle([x - s * .03, yb - s * 1.3, x + s * .03, yb - s * 1.05], fill=col); d.rectangle([x - s * .1, yb - s * 1.22, x + s * .1, yb - s * 1.16], fill=col)
        if kind == 'r': d.rectangle([x - s * .24, yb - s * 1.2, x + s * .24, yb - s * 1.02], fill=col)
    return finish(paste(img, l, .8))
def forest(top, bot, a, b, seed=1):
    img = glow(glow(vgrad(top, bot), W * .62, H * .52, W * .55, b, .8), W * .62, H * .52, 150, '#ffffff', .55); rnd = random.Random(seed)
    for i, (yb, sz, col) in enumerate([(.62, 120, '#3b2b7a'), (.72, 170, '#2a1d5c'), (.84, 230, '#160e3a'), (1.0, 330, '#07041a')]):
        l = layer(); d = ImageDraw.Draw(l); c = rgb(col) + (255,); x = -60
        while x < W + 60:
            s = sz * rnd.uniform(.7, 1.2); base = H * yb; d.rectangle([x - s * .04, base - s * .15, x + s * .04, base + s * .4], fill=c)
            for k in range(4): w = s * (.5 - k * .09); d.polygon([(x - w, base - k * s * .28), (x + w, base - k * s * .28), (x, base - k * s * .28 - s * .5)], fill=c)
            x += s * rnd.uniform(.35, .6)
        img = glow(paste(img, l, 1 + i * .6), W * .5, H * (yb + .02), W * .6, bot, .18 + .1 * i)
    return finish(bokeh(img, 24, ['#ffffff', b], 4, 14, 70, (0, int(H * .2), W, int(H * .8)), 2, seed))
def cinema(top, bot, a, b, seed=1):
    img = vgrad(top, bot); l = layer(); d = ImageDraw.Draw(l)
    d.polygon([(W * .22, H * .12), (W * .78, H * .12), (W * .74, H * .5), (W * .26, H * .5)], fill=rgb(b) + (250,))
    img = glow(glow(paste(img, l, 0), W * .5, H * .3, W * .62, a, .7), W * .5, H * .3, W * .3, '#ffffff', .5)
    img = beams(img, W * .5, H * 1.05, [(W * .5, H * .3)], '#ffffff', 26, 260, 24)
    for r, (yy, n, sz, col) in enumerate([(.72, 18, 52, '#140a2a'), (.84, 15, 74, '#0c0620'), (.97, 11, 104, '#04010c')]): img = people(img, H * yy, n, col, sz, seed + r, .04)
    return finish(img)
def fair(top, bot, a, b, seed=1):
    img = glow(vgrad(top, bot), W * .5, H * .62, W * .6, a, .5)
    l = layer(); d = ImageDraw.Draw(l); l2 = layer(); d2 = ImageDraw.Draw(l2)
    for y0 in (.16, .3):
        for i in range(40):
            x = W * i / 39; y = H * y0 + math.sin(math.pi * i / 39) * 70; d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 236, 180, 255)); d2.ellipse([x - 18, y - 18, x + 18, y + 18], fill=(255, 220, 150, 80))
    img = paste(paste(img, l2, 9), l, 0); l = layer(); d = ImageDraw.Draw(l)
    for x, w, h in [(.12, .24, .3), (.4, .28, .34), (.7, .26, .3)]:
        d.polygon([(W * x, H * .62), (W * (x + w), H * .62), (W * (x + w / 2), H * (.62 - h))], fill=(12, 7, 28, 255)); d.rectangle([W * (x + w * .08), H * .62, W * (x + w * .92), H * .8], fill=rgb(b) + (210,))
    img = glow(paste(img, l, 1), W * .5, H * .74, W * .45, b, .35)
    return finish(people(people(img, H * .93, 26, '#06030d', 84, seed, .2), H * 1.03, 12, '#020106', 118, seed + 1, .15))
def code(top, bot, a, b, seed=1):
    img = vgrad(top, bot); rnd = random.Random(seed)
    for cx, cy, s in [(.22, .46, .8), (.5, .4, 1.0), (.78, .46, .8)]:
        img = glow(img, W * cx, H * cy, 300 * s, a, .55); l = layer(); d = ImageDraw.Draw(l); w, h = 300 * s, 190 * s
        d.polygon([(W * cx - w / 2, H * cy - h / 2), (W * cx + w / 2, H * cy - h / 2), (W * cx + w / 2 + 14, H * cy + h / 2), (W * cx - w / 2 - 14, H * cy + h / 2)], fill=rgb(top) + (255,), outline=rgb(a) + (255,))
        for i in range(9): ln = rnd.uniform(.25, .85); yy = H * cy - h / 2 + 16 + i * h * .095; d.rounded_rectangle([W * cx - w / 2 + 16, yy, W * cx - w / 2 + 16 + (w - 40) * ln, yy + 8], radius=4, fill=rgb(rnd.choice([a, b, '#ffffff'])) + (210,))
        img = paste(img, l, .6)
    return finish(people(bokeh(img, 16, [a, b], 8, 28, 40, (0, 0, W, H), 3, seed), H * .97, 6, '#04020a', 150, seed, 0, int(W * .12), int(W * .88)))
def campus():
    img = glow(vgrad('#120a2e', '#c46fa8'), W * .5, H * .62, W * .7, '#ff9a76', .55); rnd = random.Random(5)
    l = layer(); d = ImageDraw.Draw(l)
    for _ in range(90): x, y = rnd.randint(0, W), rnd.randint(0, int(H * .4)); d.ellipse([x, y, x + 2, y + 2], fill=(255, 255, 255, rnd.randint(80, 220)))
    img = paste(img, l, .5); l = layer(); d = ImageDraw.Draw(l); c = (10, 6, 32, 255); g = H * .82
    d.rectangle([W * .18, H * .55, W * .82, g], fill=c); d.polygon([(W * .15, H * .55), (W * .5, H * .38), (W * .85, H * .55)], fill=c); d.rectangle([W * .46, H * .22, W * .54, H * .42], fill=c); d.polygon([(W * .45, H * .23), (W * .5, H * .14), (W * .55, H * .23)], fill=c)
    d.rectangle([0, H * .64, W * .2, g], fill=c); d.rectangle([W * .8, H * .64, W, g], fill=c); d.rectangle([0, g, W, H], fill=(6, 4, 20, 255))
    for i in range(9): d.rectangle([W * .2 + i * W * .075, H * .58, W * .2 + i * W * .075 + 14, g], fill=(24, 16, 56, 255))
    for r in range(3):
        for i in range(8):
            if rnd.random() < .75: x = W * .215 + i * W * .075 + 22; y = H * .6 + r * H * .07; d.rectangle([x, y, x + 22, y + 36], fill=(255, 214, 140, 235))
    for x0 in (.02, .84):
        for i in range(3):
            for r in range(2): x = W * x0 + i * W * .05; y = H * .68 + r * H * .07; d.rectangle([x, y, x + 20, y + 32], fill=(255, 214, 140, 220))
    img = glow(paste(img, l, .8), W * .5, H * .7, W * .4, '#ffd28a', .25); l = layer(); d = ImageDraw.Draw(l)
    for x in (80, 240, 950, 1110): d.ellipse([x - 90, H * .7, x + 90, H * .7 + 170], fill=(8, 5, 26, 255)); d.rectangle([x - 8, H * .82, x + 8, H * .9], fill=(8, 5, 26, 255))
    img = paste(img, l, 1.2)
    for x in (330, 870): img = glow(img, x, H * .8, 60, '#ffd28a', .8)
    return finish(img, 5, .5)

SCENES = {
 'congreso-software': (hall, '#0a0820', '#1b1250', '#5b34b5', '#4f7bff'), 'feria-empleo': (fair, '#1a0f3a', '#7a3f8f', '#ffb36b', '#ff7a59'),
 'festival-folclorico': (stage, '#12051f', '#3a0f4f', '#e8307f', '#ff9a5b'), 'voley': (court, '#07101c', '#14213d', '#34d3b0', '#8b5cf6'),
 'taller-ia': (code, '#07071a', '#14123a', '#7c4dff', '#22d3ee'), 'conferencia': (hall, '#0b0a24', '#241552', '#7c5ce0', '#9b6bff'),
 'voluntariado': (forest, '#14123a', '#6fbf8a', '#2f9e6e', '#ffd28a'), 'seminario': (hall, '#0a1020', '#1a1b45', '#4f46e5', '#2dd4bf'),
 'hackathon': (code, '#0a0618', '#1b0b44', '#c026d3', '#7c4dff'), 'cine-foro': (cinema, '#0d0616', '#2a0f3d', '#c084fc', '#fb7185'),
 'ajedrez': (board, '#0b0618', '#1c0f3d', '#8b5cf6', '#fbbf24'), 'salud-mental': (hall, '#0e1030', '#2b2a6b', '#a78bfa', '#5eead4'),
 'simposio': (hall, '#081025', '#1a2a5e', '#60a5fa', '#a78bfa'), 'maraton': (code, '#06101a', '#102a3a', '#22d3ee', '#7c4dff'),
}
tiles = []
for i, (key, (fn, *args)) in enumerate(SCENES.items()):
    im = fn(*args, seed=i + 1); im.resize((1000, 667), Image.LANCZOS).save(f'{OUT}/events/{key}.jpg', quality=84, optimize=True); tiles.append(im.resize((300, 200)))
campus().resize((1000, 667), Image.LANCZOS).save(f'{OUT}/photos/campus.jpg', quality=82, optimize=True)
sheet = Image.new('RGB', (1200, 800), (0, 0, 0))
for i, t in enumerate(tiles): sheet.paste(t, ((i % 4) * 300, (i // 4) * 200))
sheet.paste(Image.open(f'{OUT}/photos/campus.jpg').resize((300, 200)), (600, 600)); pass
print(sorted(os.listdir(OUT + '/events')))
