import sys, os
k = sys.argv[1]; os.environ['SIZE'] = dict(leaf='1000x620', fan='900x1000', cam='1000x760', kula='900x1000')[k]
from couple import *
E = lambda x, y, a, b, r=0: f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" transform="rotate({r} {x} {y})"/>'
R = lambda x, y, w, h, r: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}"/>'
s = 21; a = []
F = {1: ((X * .5 + Y) / s, .5 / s, None), 2: ((X * .92 + Y * .55) / s, .2 / s, None), 3: ((X * .92 - Y * .55) / s, .2 / s, None), 4: (Y / s, .6 / s, None), 5: (X / s, .4 / s, None), 6: ((X * .7 - Y * .7) / s, .3 / s, None)}
if k == 'leaf':
    top = 'M36 330C120 150 360 74 620 82C800 88 930 116 966 160L968 318Z'; low = 'M36 330L968 318L966 474C930 530 780 574 600 572C340 570 120 500 36 330Z'
    a += [dict(body=P(top), tone=.62, amp=46, soft=60, fam=2, edge=9), dict(body=P(low), tone=.56, amp=46, soft=60, fam=3, edge=9), dict(body=P('M36 330C300 316 700 306 968 306V332C700 336 300 344 36 330Z'), tone=1.1, amp=20, soft=8, base=40, fam=4, edge=6)]
    a += [dict(body=E(486, 436, 176, 92), tone=1.22, amp=80, soft=44, base=30, fam=1, edge=8), dict(kind='ink', body=''.join(E(390 + (i * 67) % 196, 384 + (i * 41) % 96, 9, 4, i * 47) for i in range(17)))]
    for i, (x, y, w, t) in enumerate([(236, 236, 52, .5), (352, 194, 50, .95), (466, 172, 52, .62), (584, 166, 50, 1.05), (700, 170, 52, .55), (816, 182, 50, .9)]): a.append(dict(body=E(x, y, w, w * .72), tone=t, amp=60, soft=16, base=36, fam=1 if i % 2 else 6, edge=8))
    a += [dict(body=E(776, 436, 104, 84), tone=1.12, amp=18, soft=12, base=40, fam=1, edge=8), dict(kind='ink', body=''.join(C(706 + (i * 53) % 140, 392 + (i * 37) % 90, 7) for i in range(12)))]
    a += [dict(body=P('M168 402C190 470 270 496 322 452C328 446 322 436 312 440C268 456 214 440 192 392C184 384 166 390 168 402Z'), tone=1.05, amp=40, soft=13, base=34, fam=4, edge=8)]
if k == 'fan':
    blade = lambda d: dict(body=P(d), tone=.80, amp=26, soft=16, base=20, fam=4, edge=9)
    a += [dict(body=R(438, 14, 24, 108, 6), tone=.7, amp=20, soft=7, fam=5, edge=7), blade('M400 150L70 118C36 116 22 146 40 172C56 192 90 196 120 192L410 190Z'), blade('M500 146L824 92C858 88 876 112 866 140C856 164 830 172 800 176L506 188Z')]
    a += [dict(body=P('M352 118H548L568 168C566 206 516 226 450 226C384 226 334 206 332 168Z'), tone=.72, amp=60, soft=26, base=30, fam=5, edge=9), blade('M424 214L404 330C402 362 428 376 456 374C486 372 506 356 502 326L480 214Z')]
    a += [dict(kind='ink', body=S('M120 238C220 268 300 280 360 280M560 280C660 272 740 254 800 226', 8))]
    # the plastic chair every hall has
    a += [dict(body=P('M262 470C262 436 300 424 450 424C600 424 638 436 638 470L622 716H278Z M340 484L346 690H384V480Z M422 478V690H478V478Z M516 480V690H554L560 484Z'), tone=.92, amp=26, soft=11, base=20, fam=5, edge=9)]
    for x, m in ((0, 1), (900, -1)): q = lambda v: x + m * v; a.append(dict(body=P(f'M{q(262)} 560C{q(206)} 556 {q(176)} 574 {q(176)} 606L{q(196)} 988H{q(244)}L{q(236)} 640L{q(286)} 636Z'), tone=.92, amp=30, soft=11, base=34, fam=5, edge=9))
    a += [dict(body=P('M236 708H664L690 768C690 792 670 800 640 800H260C230 800 210 792 210 768Z'), tone=.98, amp=40, soft=22, base=44, fam=4, edge=9), dict(body=P('M262 800H638V832H262Z'), tone=.6, amp=10, soft=8, base=20, fam=4, edge=8)]
if k == 'cam':
    a += [dict(body=P('M354 206L396 118C402 104 414 98 430 98H590C606 98 618 104 624 118L666 206Z'), tone=.5, amp=44, soft=22, base=10, fam=4, edge=9), dict(body=R(196, 150, 110, 60, 16), tone=.8, amp=30, soft=10, fam=5, edge=8)]
    a += [dict(body=R(90, 190, 820, 480, 64), tone=.42, amp=60, soft=36, base=20, fam=4, edge=10), dict(body=R(90, 300, 820, 250, 4), tone=.30, amp=6, soft=10, base=72, fam=6, edge=6), dict(body=R(734, 226, 124, 52, 12), tone=1.2, amp=16, soft=8, base=80, fam=4, edge=7), dict(kind='white', body=C(168, 250, 17))]
    for i, (q, t, f, b) in enumerate([(224, .86, 7, 70), (186, .42, 7, 96), (150, .9, 7, 84), (118, .24, 7, 70)]): a.append(dict(body=C(496, 440, q), tone=t, amp=26, soft=12, base=b, fam=f, edge=9))
    F[7] = (np.hypot(X - 496, Y - 440) / s, .1 / s, None); a += [dict(kind='white', body=E(452, 392, 40, 24, -40)), dict(kind='white', body=C(540, 492, 12))]
if k == 'kula': # a bunch of nendran bananas, stalk up, hands of fruit curling out and up
    a += [dict(body=P('M424 30C420 120 412 220 410 330H486C488 220 480 120 484 26C464 12 440 14 424 30Z'), tone=.6, amp=40, soft=16, base=20, fam=5, edge=9)]
    bend = lambda q: f'M{-34 + q * 0:.0f} 0C{-62 + q * .1:.0f} -70 {-58 + q * .3:.0f} -160 {-22 + q:.0f} -232C{-12 + q:.0f} -250 {14 + q:.0f} -250 {20 + q:.0f} -230C{54 + q * .3:.0f} -160 {60 + q * .1:.0f} -70 34 0C16 20 -16 20 -34 0Z'
    tip = lambda q: f'M{-17 + q:.0f} -228C{-10 + q:.0f} -248 {12 + q:.0f} -248 {17 + q:.0f} -228C{8 + q:.0f} -220 {-8 + q:.0f} -220 {-17 + q:.0f} -228Z'
    for y, r in ((452, 1.12), (668, 1.24), (872, 1.06)):
        for i in (-2.1, 2.1, -1.08, 1.08, 0):
            tr = f'<g transform="translate({450 + i * 54 * r:.0f} {y - abs(i) * 14:.0f}) rotate({i * 31:.0f}) scale({r:.2f} {r * (1 - .06 * abs(i)):.2f})">'
            a += [dict(body=tr + P(bend(-i * 16)) + '</g>', tone=1.02, amp=70, soft=22, base=30 - abs(i) * 8, fam=1, edge=10), dict(kind='ink', body=tr + P(tip(-i * 16)) + '</g>')]
    a.append(dict(body=P('M430 872C424 916 438 962 456 986C476 960 490 916 484 872Z'), tone=.5, amp=36, soft=12, base=20, fam=5, edge=8))
i = lines(*scene(a)[:4], F)[0]; put(i, k, 330)
