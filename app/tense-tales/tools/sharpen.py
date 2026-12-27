"""Builds the sharp stage art in assets/stage from the small Kenney PNGs.

The vendor poses are 96x128 px and blur when the stage shows them large.
Each one is snapped to the pack's own flat colours, traced to curves with
vtracer and drawn again at four times the size.

    pip install vtracer pillow numpy scipy resvg-py
    python tools/sharpen.py        (from app/tense-tales)
"""
import io
from concurrent.futures import ProcessPoolExecutor
from collections import Counter
from pathlib import Path

import numpy as np
import resvg_py
import vtracer
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
VENDOR = ROOT / 'assets' / 'vendor'
OUT = ROOT / 'assets' / 'stage'

# Keep in step with POSES in src/stage/actor.js.
POSES = ['walk0', 'walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7',
         'carry0', 'carry1', 'carry2', 'carry3', 'carry4', 'carry5', 'carry6', 'carry7',
         'idle', 'hold', 'hit', 'fall', 'down', 'slide', 'duck', 'show',
         'cheer0', 'cheer1', 'wide', 'think', 'interact', 'talk', 'run0', 'run2']
COLUMNS = 8
CELL = (288, 384)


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


def carrying(hold, walk):
    """The pack has no walk-while-holding: legs from the walk, the rest from the hold."""
    belt = 101
    legs = np.array(walk)
    legs[:belt] = 0
    skin = (legs[..., 0] > 200) & (legs[..., 1] > 170) & (legs[..., 2] > 130)
    columns = np.arange(96)[None, :]
    rows = np.arange(128)[:, None]
    legs[skin & ((columns < 34) | (columns > 60)) & (rows < 116)] = 0
    top = np.array(hold)
    hands = (top[..., 0] > 200) & (top[..., 1] > 160) & (top[..., 2] > 120) & (rows < 111)
    top[(rows >= belt + 2) & ~hands] = 0
    result = Image.fromarray(legs)
    result.alpha_composite(Image.fromarray(top))
    # Drop the crumbs left where the walking hands were.
    pixels = np.array(result)
    parts, count = ndimage.label(pixels[..., 3] > 0)
    sizes = ndimage.sum(pixels[..., 3] > 0, parts, range(1, count + 1))
    for part, size in enumerate(sizes, 1):
        if size < 90:
            pixels[parts == part] = 0
    return Image.fromarray(pixels)


def characters():
    for folder, name in (('Female', 'aina'), ('Male', 'amir')):
        def pose(key):
            file = f'character_{folder.lower()}Adventurer_{key}.png'
            return Image.open(VENDOR / 'kenney-toon-characters' / f'{folder} adventurer' / 'Poses' / file).convert('RGBA')
        colours = palette([pose(k) for k in ('idle', 'walk2', 'hold', 'slide', 'cheer0', 'show')])
        rows = -(-len(POSES) // COLUMNS)
        sheet = Image.new('RGBA', (CELL[0] * COLUMNS, CELL[1] * rows))
        sources = [carrying(pose('hold'), pose('walk' + key[-1])) if key.startswith('carry') else pose(key) for key in POSES]
        with ProcessPoolExecutor() as pool:
            cells = pool.map(sharpen, sources, [colours] * len(sources), [CELL] * len(sources))
            for i, cell in enumerate(cells):
                sheet.paste(cell, (i % COLUMNS * CELL[0], i // COLUMNS * CELL[1]))
        sheet.save(OUT / f'{name}.webp', quality=84, method=6)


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
    characters()
    scenery()
