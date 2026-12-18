#!/usr/bin/env python3
"""Original TabCopy PRO icon, reproducible offline; requires Pillow.
Vector-like geometry is rasterized at 4x the 128px master then downsampled.
No third-party assets or fonts. Run from any directory.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1] / 'Extension' / 'icons'
S = 4
N = 128 * S
im = Image.new('RGBA', (N, N))
mask = Image.new('L', im.size)
md = ImageDraw.Draw(mask)
md.rounded_rectangle((4*S,4*S,124*S-1,124*S-1),radius=26*S,fill=255)
bg = Image.new('RGBA',im.size)
pix=bg.load()
for y in range(N):
    for x in range(N):
        t=(x+y)/(2*(N-1))
        pix[x,y]=(round(16+13*t),round(37+23*t),round(76+40*t),255)
bg.putalpha(mask)
im.alpha_composite(bg)
d=ImageDraw.Draw(im)

def pts(seq): return [(round(x*S),round(y*S)) for x,y in seq]
def line(seq,color,width):
    points=pts(seq)
    d.line(points,fill=color,width=round(width*S),joint='curve')
    r=width*S/2
    for x,y in (points[0],points[-1]):
        d.ellipse((round(x-r),round(y-r),round(x+r),round(y+r)),fill=color)

# Rear browser tab: luminous blue outline; visible across the top and left.
line([(22,82),(22,38),(26,33),(48,33),(57,24),(91,24),(96,29),(96,41)],'#58D6ED',7.5)
# Foreground tab, with a recognizable raised tab on the top edge.
front=[(39,48),(44,43),(62,43),(72,34),(99,34),(106,41),(106,99),(100,105),(44,105),(38,99),(38,49)]
d.polygon(pts(front),fill='#F4F9FF')
# The dark inset keeps the mark legible on light and dark toolbar themes.
inner=[(46,51),(64,51),(75,42),(97,42),(98,44),(98,95),(96,97),(46,97),(46,51)]
d.polygon(pts(inner),fill='#21477E')
# One clear arrow denotes copying/transferring to another tab/window.
line([(55,74),(83,74)],'#7FF2E0',8)
line([(76,64),(86,74),(76,84)],'#7FF2E0',7.5)

ROOT.mkdir(parents=True,exist_ok=True)
for size in (16,24,32,48,64,128,256):
    im.resize((size,size),Image.Resampling.LANCZOS).save(ROOT/f'icon-{size}.png',optimize=True)
