# Banknote-style engraving: flat shapes become a relief, then parallel lines bend over the relief and swell in the shadows.
import numpy as np, subprocess, io, sys, os
from PIL import Image
W, H = map(int, os.environ.get('SIZE', '1000x1120').split('x'))
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
fy, fx = np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None, :]
def blur(a, s): return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * s * s * (fx * fx + fy * fy)), s=(H, W)).astype(np.float32)
def raster(body): 
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="100%" height="100%"/><g fill="#fff">{body}</g></svg>'
    return np.asarray(Image.open(io.BytesIO(subprocess.run(['rsvg-convert'], input=svg.encode(), capture_output=True, check=True).stdout)).convert('L'), np.float32) / 255
def dome(m, s): return np.sqrt(np.clip(2 * blur(m, s) - 1, 0, 1)) * m

WOMAN = dict(
 neck='M352 560C360 690 344 790 262 846C176 896 120 960 100 1130H790C784 1010 730 930 650 878C582 834 548 800 548 690L560 600Z',
 face='M604 214C634 244 655 292 660 342C661 362 653 374 655 390C668 420 694 450 719 474C730 486 725 500 708 503C695 504 684 505 681 512C679 522 682 531 687 539C702 545 712 555 708 565C704 572 694 573 691 577C700 583 706 594 699 604C693 612 681 614 678 623C676 633 685 643 686 660C686 686 662 706 630 705C588 703 550 684 518 654C468 624 428 582 408 528L380 330L480 220Z',
 ear='M430 404C450 388 474 398 473 431C471 464 460 496 444 500C428 498 422 470 420 442C418 420 421 411 430 404Z',
 hair='M612 212C596 148 520 108 432 116C318 126 232 214 228 338C226 440 262 540 338 604C366 616 396 596 412 560C424 530 416 502 416 464C414 424 424 394 452 386C500 374 540 336 568 286C582 258 598 236 612 212Z',
 bun='M330 474C300 430 236 424 192 456C146 490 136 556 166 606C196 654 262 664 308 632C352 600 362 530 330 474Z')
MAN = dict(
 neck='M318 500C344 700 320 790 214 850C140 890 90 950 70 1130H850C846 1010 790 920 700 872C622 832 594 800 594 720L600 600L440 470Z',
 face='M598 206C632 236 662 292 673 340C675 360 662 372 663 388C678 424 708 460 737 488C749 501 740 516 724 517C708 518 697 522 694 530C693 541 696 550 700 556C712 562 718 570 713 578C708 584 700 586 699 590C707 596 712 604 707 613C702 622 690 624 688 634C688 646 703 658 705 678C705 710 678 731 642 731C602 729 560 714 526 690C490 664 462 632 446 590L400 520L380 320L480 206Z',
 ear='M426 400C450 380 481 392 479 432C477 470 463 506 445 510C427 508 420 476 418 444C416 422 416 410 426 400Z',
 hair='M616 214C636 164 598 108 520 96C420 80 306 106 256 200C222 268 226 400 262 496C284 550 316 584 346 590C374 590 394 560 402 524C406 488 400 440 414 404C430 382 458 374 472 386C484 412 488 440 490 476C504 478 514 470 516 452C518 402 526 348 554 304C578 270 604 246 616 214Z',
 beard='M488 452C486 500 474 548 462 566C462 610 494 668 530 692C566 716 606 730 642 731C678 731 705 710 705 678C703 660 690 646 688 636C676 636 668 628 664 618C670 610 684 610 692 604C686 598 676 596 668 590C676 582 696 580 712 576C716 562 706 552 698 544C680 536 652 546 636 568C622 592 616 612 600 620C566 616 536 578 528 530C522 498 520 474 516 452C508 446 496 446 488 452Z')

def scene(shapes):
    h = np.zeros((H, W), np.float32); alb = np.ones((H, W), np.float32); fam = np.zeros((H, W), np.int8); ink = np.zeros((H, W), np.float32); cover = np.zeros((H, W), np.float32)
    for s in shapes:
        m = raster(s['body']); k = s.get('kind', 'over')
        if k == 'over':
            top = s.get('base', 0) + s['amp'] * dome(m, s['soft']); h = h * (1 - m) + top * m; alb = alb * (1 - m) + s['tone'] * m; fam[m > .5] = s['fam']; ink *= 1 - m; cover = np.maximum(cover, m)
            if s.get('edge'): ink = np.maximum(ink, np.clip((1 - np.abs(2 * blur(m, s['edge'] * .55) - 1) - .42) * 5, 0, 1))
        elif k == 'add': h += s['amp'] * blur(m, s['soft']); alb = alb * (1 - m * s.get('tint', 0)) + s.get('tone', 1) * m * s.get('tint', 0)
        elif k == 'ink': ink = np.maximum(ink, m)
        elif k == 'white': ink *= 1 - m; alb = alb * (1 - m) + 1.35 * m; h += s.get('amp', 0) * blur(m, s.get('soft', 3))
    return h, alb, fam, ink, cover

def lines(h, alb, fam, ink, fields, gain=1.0, amb=.36):
    g = blur(h, 1.6); gy, gx = np.gradient(g); n = 1 / np.sqrt(1 + gx * gx + gy * gy)
    L = np.array([-.42, -.62, .66]); L /= np.linalg.norm(L)
    diff = np.clip((-gx * L[0] - gy * L[1] + L[2]) * n, 0, 1); occ = np.clip((blur(h, 26) - h) / 60, 0, .55)
    am = np.where(fam == 1, max(amb, .52), amb); v = alb * (am + (1 - am) * diff ** 1.15 * 1.18) - occ; d = np.clip(1 - v, 0, 1) ** gain
    out = np.zeros_like(h); soft = blur(h, 9)
    for i, (phase, disp, cross) in fields.items():
        p = phase + disp * soft; py, px = np.gradient(p); foot = np.clip(2 * np.sqrt(px * px + py * py), .02, 1.2)
        tri = np.abs(2 * (p % 1) - 1); w = np.where(d < .10, 0, np.clip(d * 1.02, .10, .90)); a = np.clip((tri - (1 - w)) / foot + .5, 0, 1) * (w > 0)
        if cross is not None:
            q = cross + disp * .6 * soft; qy, qx = np.gradient(q); f2 = np.clip(2 * np.sqrt(qx * qx + qy * qy), .02, 1.2); w2 = np.clip((d - .60) * 1.5, 0, .55); a = np.maximum(a, np.clip((np.abs(2 * (q % 1) - 1) - (1 - w2)) / f2 + .5, 0, 1) * (w2 > .02))
        out = np.where(fam == i, a, out)
    return np.maximum(out, ink), d
