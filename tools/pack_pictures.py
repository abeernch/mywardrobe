"""Turns the cleaned cut-outs into the app's pictures: python3 tools/pack_pictures.py CUTOUTS_FOLDER

Each picture is trimmed, toned down a little to suit the app's soft background, given a soft shadow and
saved twice as WebP: pics/ (large) and thumbs/ (small). Sizes go into pics.json for the layout.
"""
import glob, json, os, re, sys
import cv2
import numpy as np
from PIL import Image

SRC = sys.argv[1]
WEB = os.path.join(os.path.dirname(__file__), '..', 'app', 'src', 'main', 'assets', 'web')
BIG, SMALL = 1040, 400


def shape(im, side):
    """Trim, scale so the longest side is `side`, mellow the colours, add the shadow."""
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox())
    m = round(side * .035)
    k = (side - 2 * m) / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    p = np.zeros((im.height + 2 * m, im.width + 2 * m, 4), np.float32)
    p[m:m + im.height, m:m + im.width] = np.asarray(im, np.float32)
    rgb, a = p[..., :3], p[..., 3] / 255
    grey = (rgb @ np.array([.299, .587, .114], np.float32))[..., None]
    rgb = (grey + (rgb - grey) * .92) * .955
    s = cv2.GaussianBlur(np.roll(a, round(m * .38), 0), (0, 0), m * .30) * .26
    out = a + s * (1 - a)
    col = (rgb * a[..., None] + np.array([48, 60, 56], np.float32) * (s * (1 - a))[..., None]) / np.maximum(out, 1e-4)[..., None]
    return Image.fromarray(np.dstack([col.clip(0, 255), out * 255]).round().astype('uint8'), 'RGBA')


def main():
    sizes = {}
    for data in ('tops', 'shirts', 'bottoms', 'shoes'):
        folder = {'tops': 'items'}.get(data, data)
        for d in json.load(open(f'{SRC}/wardrobe_{data}.json')):
            for key, tag in (('image', ''), ('image_full', ''), ('image_folded', '-folded'), ('image_side', ''), ('image_angle', '-angle'), ('image_pair', '-pair')):
                if not d.get(key):
                    continue
                name = d['id'] + tag
                im = Image.open(f'{SRC}/{folder}/{d[key]}').convert('RGBA')
                small_source = max(im.size) < 700
                big = shape(im, 620 if small_source else BIG)
                big.save(f'{WEB}/pics/{name}.webp', quality=84, alpha_quality=90, method=6)
                shape(im, SMALL).save(f'{WEB}/thumbs/{name}.webp', quality=80, alpha_quality=85, method=6)
                sizes[name] = [big.width, big.height]
    json.dump(sizes, open(f'{WEB}/pics.json', 'w'), separators=(',', ':'))
    print(len(sizes), 'pictures')


main()
