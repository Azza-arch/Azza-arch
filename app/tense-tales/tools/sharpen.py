"""Builds the sharp stage art in assets/stage from the small Kenney PNGs.

The scenery pictures are small and blur when the stage shows them large. Each
one is snapped to its own flat colours, traced to curves with vtracer and
drawn again at a larger size. (The characters are drawn in src/stage/rig.js.)

    pip install vtracer pillow numpy resvg-py
    python tools/sharpen.py        (from app/tense-tales)
"""
import io
from collections import Counter
from pathlib import Path

import numpy as np
import resvg_py
import vtracer
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
VENDOR = ROOT / 'assets' / 'vendor'
OUT = ROOT / 'assets' / 'stage'


def palette(images):
    seen = Counter()
    for image in images:
        pixels = np.array(image)
        seen.update(map(tuple, pixels[pixels[..., 3] == 255][:, :3].tolist()))
    keep = []
    for colour, count in seen.most_common(80):
        if count < 12:
            break
        if all(sum((a - b) ** 2 for a, b in zip(colour, other)) > 150 for other in keep):
            keep.append(colour)
    return np.array(keep)


def sharpen(image, colours, size, detail=8):
    big = image.convert('RGBa').resize((image.width * detail, image.height * detail), Image.LANCZOS).convert('RGBA')
    pixels = np.array(big).astype(int)
    distance = ((pixels[..., None, :3] - colours) ** 2).sum(-1)
    pixels[..., :3] = colours[distance.argmin(-1)]
    pixels[..., 3] = np.where(pixels[..., 3] > 127, 255, 0)
    buffer = io.BytesIO()
    Image.fromarray(pixels.astype('uint8')).save(buffer, 'PNG')
    config = vtracer.Config(mode='spline', filter_speckle=14, color_precision=8, layer_difference=0,
                            corner_threshold=75, length_threshold=10, splice_threshold=60, path_precision=1)
    svg = vtracer.convert_bytes(buffer.getvalue(), config)
    svg = svg if isinstance(svg, str) else svg.decode()
    drawn = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg)))).convert('RGBA')
    return drawn.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')


def scenery():
    folder = VENDOR / 'kenney-background-elements-remastered' / 'PNG'
    for source, name, scale in (('tree', 'tree', 4), ('treeSmall_green2', 'pine', 6), ('bush1', 'bush', 3),
                                ('bush2', 'fern', 4), ('cloud6', 'cloud-a', 2), ('cloud2', 'cloud-b', 2)):
        image = Image.open(folder / f'{source}.png').convert('RGBA')
        box = image.getbbox()
        image = image.crop(box)
        padded = Image.new('RGBA', (image.width + 4, image.height + 2))
        padded.paste(image, (2, 2))
        sharpen(padded, palette([padded]), (padded.width * scale, padded.height * scale)).save(OUT / f'{name}.webp', quality=84, method=6)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    scenery()
