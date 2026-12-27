from engrave import *
import math, random
from PIL import ImageFilter
P = lambda d, x='': f'<path d="{d}" {x}/>'
S = lambda d, w, x='': f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
C = lambda x, y, r: f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}"/>'
def bloom(x, y, r, a): # one jasmine: five round petals
    return ''.join(f'<ellipse cx="{x + r * .55 * math.cos(a + i * 1.2566):.1f}" cy="{y + r * .55 * math.sin(a + i * 1.2566):.1f}" rx="{r * .52:.1f}" ry="{r * .40:.1f}" transform="rotate({math.degrees(a + i * 1.2566):.0f} {x + r * .55 * math.cos(a + i * 1.2566):.1f} {y + r * .55 * math.sin(a + i * 1.2566):.1f})"/>' for i in range(5))
def bez(p, t): u = 1 - t; return [u**3 * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t**3 * p[3][i] for i in (0, 1)]
FACE = lambda chin=7: [
 dict(kind='add', body='<ellipse cx="596" cy="500" rx="64" ry="54"/>', amp=20, soft=26),                      # cheek
 dict(kind='add', body='<ellipse cx="664" cy="484" rx="16" ry="18"/>', amp=13, soft=7),                        # nostril wing
 dict(kind='add', body='<ellipse cx="622" cy="392" rx="38" ry="24"/>', amp=-16, soft=13),                      # eye socket
 dict(kind='add', body='<ellipse cx="654" cy="660" rx="26" ry="22"/>', amp=chin, soft=16)]                       # chin

def woman():
    rnd = random.Random(4); a = []
    # saree over the far shoulder, blouse, skin of the neck
    a += [dict(body=P(WOMAN['neck']), tone=.80, amp=64, soft=46, fam=1, edge=5)]
    a += [dict(body=P('M88 1130C92 1010 128 930 208 884C250 862 282 858 304 868C330 930 420 990 530 1004C620 1012 690 984 716 950C770 1000 792 1060 796 1130Z'), tone=.62, amp=54, soft=34, fam=4, edge=6)]
    a += [dict(body=P('M560 1130C590 1060 640 980 668 896C724 930 776 1000 796 1130Z'), tone=.80, amp=40, soft=26, fam=7, edge=6),
          dict(body=S('M536 1130C570 1050 622 968 654 886', 30), tone=1.05, amp=12, soft=9, fam=8, edge=4),
          dict(kind='ink', body=S('M536 1130C570 1050 622 968 654 886', 7, 'stroke-dasharray="1 15"'))]
    a += [dict(body=P(WOMAN['face']), tone=.90, amp=76, soft=74, base=30, fam=1, edge=6)] + FACE(0)
    a += [dict(kind='add', body='<ellipse cx="692" cy="556" rx="17" ry="11"/>', amp=9, soft=5, tone=.55, tint=.8), dict(kind='add', body='<ellipse cx="688" cy="592" rx="17" ry="12"/>', amp=11, soft=5, tone=.55, tint=.8)]
    a += [dict(kind='ink', body=S('M692 577C680 580 666 574 656 560', 5) + S('M672 497C664 502 654 498 652 488', 5) + S('M560 346C584 320 620 314 648 330', 9) + S('M572 398C590 374 620 366 642 380', 8.5) + S('M576 400C596 412 620 412 636 404', 4) + S('M642 380L654 371M634 375L644 363', 4.5) + C(620, 390, 12.5)), dict(kind='white', body=C(624, 386, 4))]
    a += [dict(body=P(WOMAN['ear']), tone=.80, amp=22, soft=12, base=78, fam=1, edge=5), dict(kind='ink', body=S('M438 420C452 410 462 420 460 440C458 458 452 466 446 470', 4))]
    a += [dict(body=P(WOMAN['hair']), tone=.36, amp=92, soft=54, base=26, fam=2, edge=6)]
    a += [dict(body=P(WOMAN['bun']), tone=.34, amp=80, soft=30, base=40, fam=3, edge=6)]
    # jasmine: a thick string round the bun and two falling over the shoulder
    seat = []
    for ring, r, n in ((0, 112, 22), (1, 88, 17)):
        for i in range(n): t = i / n * 2 * math.pi + ring * .2; seat.append((248 + r * 1.02 * math.cos(t), 545 + r * .99 * math.sin(t), 19))
    for q in ([(196, 632), (170, 720), (196, 800), (168, 905)], [(238, 650), (226, 740), (250, 830), (222, 960)]):
        for i in range(15): x, y = bez(q, i / 14); seat.append((x + rnd.uniform(-3, 3), y, 20))
    for k in range(4): g = seat[k::4]; a += [dict(body=''.join(bloom(x, y, r, rnd.uniform(0, 1.2)) for x, y, r in g), tone=1.3, amp=26, soft=4, base=110, fam=9, edge=3.4), dict(kind='ink', body=''.join(C(x, y, 3) for x, y, r in g))]
    # gold: parting jewel, jimikki, two necklaces
    a += [dict(body=S('M600 214C590 190 560 158 520 136', 9), tone=1.2, amp=16, soft=4, base=110, fam=8, edge=3)]
    a += [dict(body=C(618, 232, 15), tone=1.15, amp=20, soft=6, base=110, fam=8, edge=4), dict(body=P('M610 246h18l-2 20h-12Z') , tone=1.2, amp=10, soft=3, base=110, fam=8, edge=3)]
    a += [dict(body=C(446, 506, 15), tone=1.15, amp=20, soft=6, base=100, fam=8, edge=4), dict(body=P('M446 520C418 526 406 552 404 576H488C486 552 474 526 446 520Z'), tone=1.05, amp=34, soft=14, base=100, fam=8, edge=5)]
    a += [dict(body=''.join(C(410 + i * 14.4, 586, 7.5) for i in range(6)), tone=1.2, amp=14, soft=3, base=104, fam=8, edge=3)]
    for q, n, r in (([(352, 742), (400, 826), (500, 838), (562, 776)], 19, 11.5), ([(296, 836), (380, 948), (540, 960), (640, 880)], 25, 13)):
        for k in range(2): a.append(dict(body=''.join(C(*bez(q, i / (n - 1)), r) for i in range(k, n, 2)), tone=1.2, amp=20, soft=5, base=70, fam=8, edge=3.6))
    a += [dict(body=P('M470 930C440 940 432 968 446 988C458 1004 482 1004 494 988C508 968 500 940 470 930Z'), tone=1.1, amp=26, soft=9, base=74, fam=8, edge=4), dict(kind='ink', body=C(470, 968, 9))]
    return a

def man():
    a = [dict(body=P(MAN['neck']), tone=.74, amp=66, soft=46, fam=1, edge=5)]
    a += [dict(body=P('M56 1130C70 990 130 900 226 850C262 834 300 826 322 836C372 930 470 960 560 930C600 912 616 880 624 846C720 880 836 950 858 1130Z'), tone=.98, amp=58, soft=36, fam=4, edge=6)]
    a += [dict(body=P('M312 768C296 786 288 812 296 838C350 930 470 966 556 936C600 918 624 882 630 838C628 818 618 802 604 794C600 842 574 872 520 878C436 884 352 846 312 768Z'), tone=1.08, amp=16, soft=10, base=52, fam=7, edge=5),
          dict(kind='ink', body=S('M566 934C590 990 604 1060 608 1130M520 944C544 1000 556 1064 560 1130', 4) + C(566, 990, 7) + C(582, 1066, 7) + S('M690 930C720 990 730 1060 728 1130M770 980C784 1030 790 1080 788 1130', 3)),
          dict(body=P('M214 852C254 836 300 832 330 844C332 940 400 1040 470 1130H196C168 1040 176 930 214 852Z'), tone=1.02, amp=34, soft=16, base=58, fam=10, edge=6),
          dict(body=S('M330 846C332 940 400 1040 474 1136', 26), tone=.95, amp=12, soft=8, base=74, fam=8, edge=4), dict(kind='ink', body=S('M330 846C332 940 400 1040 474 1136', 6, 'stroke-dasharray="1 14"') + S('M262 842C262 950 300 1050 356 1136M222 862C216 960 232 1050 262 1136', 3.5))]
    a += [dict(body=P(MAN['face']), tone=.78, amp=88, soft=58, base=26, fam=1, edge=6)] + FACE()
    a += [dict(kind='add', body='<ellipse cx="636" cy="346" rx="32" ry="14"/>', amp=12, soft=9)]
    a += [dict(body=P(MAN['beard']), tone=.40, amp=60, soft=42, base=52, fam=6)]
    a += [dict(kind='add', body='<ellipse cx="694" cy="599" rx="15" ry="11"/>', amp=9, soft=5, tone=.62, tint=1)]
    a += [dict(kind='ink', body=S('M698 590C686 590 676 588 668 584', 5) + S('M684 512C674 516 664 510 662 500', 5) + S('M566 350C590 324 630 320 660 338', 17) + S('M582 396C598 378 626 374 648 384', 8) + S('M586 398C604 406 628 406 644 400', 4) + C(630, 391, 10.5)), dict(kind='white', body=C(633, 388, 3.4))]
    a += [dict(body=P(MAN['ear']), tone=.74, amp=22, soft=12, base=78, fam=1, edge=5), dict(kind='ink', body=S('M436 420C452 408 466 420 463 442C460 462 454 472 448 478', 4))]
    a += [dict(body=P(MAN['hair']), tone=.34, amp=92, soft=50, base=26, fam=5, edge=6)]
    return a

def fields(s): # s: distance between lines
    r = np.hypot(X - 446, (Y - 452) * .9); b = np.hypot(X - 248, Y - 545); sw = np.arctan2(Y - 545, X - 248) / (2 * np.pi)
    m = np.hypot((X - 500) * .8, (Y - 420)) # the man's hair sweeps up and back
    return {1: ((Y + .10 * X) / s, .42 / s, (X * .8 - Y * .6) / s), 2: (r / (s * .92), .012, None), 3: (b / (s * .85) + sw, 0, None), 4: ((X * .86 - Y * .5) / s, .045 * 16 / s, (X * .3 + Y * .9) / s),
            5: (m / (s * .92) + .5 * np.sin(np.arctan2(Y - 420, X - 500) * 3), .012, None), 6: ((X * .94 + Y * .34) / (s * .82), .02, None), 7: ((X * .4 + Y * .9) / s, .05 * 16 / s, None), 8: ((Y - X * .3) / (s * .8), .03, None), 9: (Y / (s * .8), .02, None), 10: ((X * .94 - Y * .34) / s, .05 * 16 / s, None)}

def save(name, ink, scale=1.0):
    a = Image.fromarray((np.clip(ink, 0, 1) * 255).astype(np.uint8)); a = a.resize((round(a.width * scale), round(a.height * scale)), Image.LANCZOS); a.save(name + '.png'); return a
def both(s): # two profiles on one medal, she in front
    f = fields(s); w = scene(woman()); m = scene(man()); wi = lines(*w[:4], f)[0]; mi = lines(*m[:4], f)[0]
    def big(a, dx, dy): c = np.zeros((1120, 1240), np.float32); t = max(dy, 0); u = max(-dy, 0); n = min(1240 - dx, W); c[t:1120 - u, dx:dx + n] = a[u:H - t, :n]; return c
    return big(wi, 40, 0), big(w[4], 40, 0), big(mi, 240, -14), big(m[4], 240, -14)
def grow(m, k): return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(k)), np.float32) / 255
def solo(s, who, ow, oh, cx, cy, out, width, flip):
    f = scene((woman if who == 'woman' else man)()); i = lines(*f[:4], fields(s))[0]; z = np.zeros((1120, 240), np.float32); frame(np.hstack([i, z]), grow(np.hstack([f[4], z]), 17), ow, oh, cx, cy, out, width, s, flip)
def medal(s, ow, oh, cx, cy, out, width): # oval frame ow x oh round (cx, cy)
    import os; c = f'.both-{s}.npz'; stale = not os.path.exists(c) or os.path.getmtime(c) < max(os.path.getmtime(p) for p in ('couple.py', 'engrave.py'))
    if stale: np.savez(c, *both(s))
    wi, wc, mi, mc = np.load(c).values(); near = grow(wc, 15); far = grow(np.maximum(wc, mc), 17)
    frame(np.maximum(mi * (1 - near), wi), far, ow, oh, cx, cy, out, width, s)
def frame(art, far, ow, oh, cx, cy, out, width, s, flip=0, ink=(43, 15, 94)):
    h, w = art.shape; y, x = np.mgrid[0:h, 0:w].astype(np.float32); e = np.hypot((x - cx) / (ow / 2), (y - cy) / (oh / 2)); px = np.hypot(*np.gradient(e)); st = s * .66
    tone = np.clip(.20 + .42 * e ** 2.2, 0, .7); bg = np.clip((np.abs(2 * (y / st % 1) - 1) - (1 - tone)) / (2 / st) + .5, 0, 1) * (1 - far)
    a = np.maximum(art, bg) * np.clip((1 - e) / np.maximum(px, 1e-6) + .5, 0, 1); a = a[int(cy - oh / 2) - 2:int(cy + oh / 2) + 2, int(cx - ow / 2) - 2:int(cx + ow / 2) + 2]
    put(a[:, ::-1] if flip else a, out, width, ink)
def put(a, out, width, ink=(43, 15, 94)):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)); im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
    c = Image.new('RGBA', im.size, ink + (0,)); c.putalpha(im); c.save(out + '.webp', lossless=False, quality=50, alpha_quality=60, method=6); v = Image.new('RGB', im.size, '#fff'); v.paste(c, (0, 0), c); v.save(out + '-view.png')
if __name__ == '__main__':
    k = sys.argv[1]
    if k == 'medal': medal(13, 1040, 1080, 596, 574, 'medal', 820)
    if k == 'woman': solo(19, 'woman', 880, 1060, 470, 580, 'woman', 420, 0)
    if k == 'man': solo(19, 'man', 880, 1060, 490, 560, 'man', 420, 1)
