"""Idol Stage's character rig and its wardrobe art, from the artists' exports.

    python tools/make_idol_stage_rig.py ["path/to/new rig"]

Reads (default: ../../new rig, next to the repo's game folder):
  Export 4_3/kpop_char/       kpop_char.skel.bytes, kpop_char.atlas.txt, kpop_char.png, kpop_char_2.png
  Dressup_export/hair_exports/     hair_back, hair_base, hair_bangs (NN_hair_*.png)
  Dressup_export/dressup_exports/  shoes, pants, shorts, skirts, belts, tops, necklaces, jackets, sleeves,
                                   earrings, glasses, accessories
Writes:
  idol-stage/assets/rig.js       TL_IDOL_RAW: the skeleton, the atlas and its two pages (webp), the same
                                 keys Tour Loop's idol-bundle.js uses, so TlIdols loads it unchanged
  idol-stage/assets/closet-art.js  IS_CLOSET_ART: every hair and clothing piece (images downscaled to the
                                 atlas's scale, webp, shared through one picture list), its icon, and the
                                 make-up pieces by atlas region name (their art is already in the rig's atlas)
Make-up needs no images: brows, eyeshadow, blush, lips (four mouth shapes), iris and lashes are all regions
of the rig's atlas, and closet.js swaps them onto the makeup/* template attachments.
"""
import base64
import io
import json
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.dirname(HERE)
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(GAME, '..', 'new rig'))
RIG = os.path.join(SRC, 'Export 4_3', 'kpop_char')
HAIR = os.path.join(SRC, 'Dressup_export', 'hair_exports')
DRESS = os.path.join(SRC, 'Dressup_export', 'dressup_exports')
OUT = os.path.join(GAME, 'idol-stage', 'assets')

SCALE = 0.33          # the exports are 1:1 Spine units; the atlas packs at 0.3
ICON = 176            # icon's longest side, px
Q_ART, Q_ICON, Q_PAGE = 82, 80, 90

# Where the template attachments sit in the setup pose (Spine units: x left..right, y feet up), read from
# the rig: the icons of pieces in several parts are put together from these.
BOX = {
    'hair_back': (-562, 962, 549, 2535), 'hair_base': (-317, 1988, 285, 2416), 'hair_bangs': (-362, 1649, 357, 2376),
    'pants_base': (-226, 1075, 220, 1415), 'pants_legR': (-11, 11, 423, 1278), 'pants_legL': (-423, 20, 14, 1277),
    'shorts_base': (-230, 1087, 223, 1415), 'shorts_legR': (-31, 781, 317, 1273), 'shorts_legL': (-320, 780, 29, 1273),
}


def webp(im, q):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, alpha_quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def load(path):
    return Image.open(path).convert('RGBA')


def scaled(im):
    return im.resize((max(1, round(im.width * SCALE)), max(1, round(im.height * SCALE))), Image.LANCZOS)


def trimmed(im, side=ICON):
    box = im.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox() or (0, 0, im.width, im.height)
    im = im.crop(box)
    k = min(1, side / max(im.size))
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def composed(parts):
    """parts: [(image at 1:1, box name)], drawn in order into one picture."""
    boxes = [BOX[n] for _, n in parts]
    x0 = min(b[0] for b in boxes)
    y1 = max(b[3] for b in boxes)
    w = max(b[2] for b in boxes) - x0
    h = y1 - min(b[1] for b in boxes)
    c = Image.new('RGBA', (w + 1, h + 1))
    for im, n in parts:
        b = BOX[n]
        cx = (b[0] + b[2]) / 2 - x0
        cy = y1 - (b[1] + b[3]) / 2
        c.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))
    return c


class Pics:
    """One list of data URIs; items point at them by index (a picture used twice is stored once)."""

    def __init__(self):
        self.list, self.at = [], {}

    def art(self, path):
        key = ('art', path)
        if key not in self.at:
            self.at[key] = len(self.list)
            self.list.append(webp(scaled(load(path)), Q_ART))
        return self.at[key]

    def icon(self, im):
        self.list.append(webp(trimmed(im), Q_ICON))
        return len(self.list) - 1


def files(folder):
    return sorted(f for f in os.listdir(folder) if f.lower().endswith('.png'))


def stem(f):
    return f[:-4]


def fam_of(name):
    f = name.split('_')[0].lower()
    return {'noen': 'neon'}.get(f, f)


def main():
    os.makedirs(OUT, exist_ok=True)
    pics = Pics()
    items = []

    # ---- hair: NN_hair_back / base / bangs
    for f in files(os.path.join(HAIR, 'hair_base')):
        n = f.split('_')[0]
        p = {k: os.path.join(HAIR, f'hair_{k}', f'{n}_hair_{k}.png') for k in ('back', 'base', 'bangs')}
        icon = composed([(load(p['back']), 'hair_back'), (load(p['base']), 'hair_base'), (load(p['bangs']), 'hair_bangs')])
        items.append({'id': f'hair_{n}', 'cat': 'hair', 'kind': 'hair', 'fam': '', 'art': {k: pics.art(v) for k, v in p.items()}, 'icon': pics.icon(icon)})

    d = lambda *a: os.path.join(DRESS, *a)
    sleeves = {'upper': {}, 'lower': {}}
    for part, folder in (('upper', d('07_sleeves', 'sleeve_upper')), ('lower', d('07_sleeves', 'sleeve_lower'))):
        for f in files(folder):
            m = re.match(rf'(.+)_sleeve_{part}(?:_(left|right))?$', stem(f), re.I)
            owner = m.group(1).lower()
            sleeves[part].setdefault(owner, {})[m.group(2) or 'both'] = pics.art(os.path.join(folder, f))

    def sleeve_art(owner):
        art = {}
        for part in ('upper', 'lower'):
            s = sleeves[part].get(owner)
            if not s:
                continue
            l = s.get('left', s.get('both', s.get('right')))
            r = s.get('right', s.get('both', s.get('left')))
            art[f'{part}L'], art[f'{part}R'] = l, r
        return art

    # ---- tops and jackets (their sleeves by the same name)
    for f in files(d('05_tops', 'top')):
        id_ = re.sub(r'^noen', 'neon', stem(f).lower())
        art = {'top': pics.art(d('05_tops', 'top', f)), **sleeve_art(id_)}
        items.append({'id': id_, 'cat': 'top', 'kind': 'top', 'fam': fam_of(id_), 'art': art, 'icon': pics.icon(load(d('05_tops', 'top', f)))})
    for f in files(d('07_jackets', 'jacket')):
        id_ = stem(f).lower()
        art = {'jacket': pics.art(d('07_jackets', 'jacket', f)), **sleeve_art(id_)}
        items.append({'id': id_, 'cat': 'jacket', 'kind': 'jacket', 'fam': fam_of(id_), 'art': art, 'icon': pics.icon(load(d('07_jackets', 'jacket', f)))})

    # ---- bottoms: skirts (short / long), pants and shorts (a base and two legs)
    for sub, long_ in (('skirt_short', False), ('skirt_long', True)):
        for f in files(d('03_skirts', sub)):
            s = stem(f).lower()
            id_ = re.sub(r'_(short|long)$', '', s)
            items.append({'id': id_, 'cat': 'bottom', 'kind': 'skirt', 'fam': fam_of(s), 'long': long_,
                          'art': {'skirt': pics.art(d('03_skirts', sub, f))}, 'icon': pics.icon(load(d('03_skirts', sub, f)))})
    for kind, top, base_dir, leg_dir in (('pants', '02_pants', 'pants_base', 'pants_leg'), ('shorts', '03_shorts', 'shorts_base', 'shorts_leg')):
        legs = files(d(top, leg_dir))
        for f in files(d(top, base_dir)):
            fam = fam_of(stem(f))
            mine = [x for x in legs if x.lower().startswith(f'{fam}_')]
            pick = lambda side: next((x for x in mine if side in x), None) or next(x for x in mine if 'left' not in x and 'right' not in x)
            L, R = d(top, leg_dir, pick('left')), d(top, leg_dir, pick('right'))
            B = d(top, base_dir, f)
            icon = composed([(load(R), f'{kind}_legR'), (load(L), f'{kind}_legL'), (load(B), f'{kind}_base')])
            items.append({'id': f'{fam}_{kind}', 'cat': 'bottom', 'kind': kind, 'fam': fam,
                          'art': {'base': pics.art(B), 'legL': pics.art(L), 'legR': pics.art(R)}, 'icon': pics.icon(icon)})

    # ---- shoes: a side and a straight view
    for f in files(d('01_shoes', 'shoe_straight')):
        s = stem(f).lower()
        side = f.replace('straight', 'side')
        id_ = {'rock_boot_straight': 'rock_boots'}.get(s) or re.sub(r'_shoe_straight(_(\d))?$', lambda m: f'_shoes{"_" + m.group(2) if m.group(2) else ""}', s)
        items.append({'id': id_, 'cat': 'shoes', 'kind': 'shoes', 'fam': fam_of(s),
                      'art': {'side': pics.art(d('01_shoes', 'shoe_side', side)), 'straight': pics.art(d('01_shoes', 'shoe_straight', f))},
                      'icon': pics.icon(load(d('01_shoes', 'shoe_straight', f)))})

    # ---- accessories, one per body spot
    for spot, folder in (('waist', ('04_belts', 'belts')), ('neck', ('06_necklaces', 'necklace')), ('ears', ('08_earrings', 'earrings')),
                         ('eyes', ('09_glasses', 'glasses')), ('head', ('10_accessories', 'accessories'))):
        for f in files(d(*folder)):
            id_ = stem(f).lower()
            items.append({'id': id_, 'cat': 'acc', 'kind': spot, 'spot': spot, 'fam': fam_of(id_),
                          'art': {'img': pics.art(d(*folder, f))}, 'icon': pics.icon(load(d(*folder, f)))})

    # ---- make-up: atlas regions only
    atlas = open(os.path.join(RIG, 'kpop_char.atlas.txt'), encoding='utf-8').read()
    regions = [l for l in atlas.splitlines() if l.startswith('makeup/') and l.count('/') == 2]
    folder = lambda name: sorted(r.split('/')[2] for r in regions if r.split('/')[1] == name)
    makeup = {
        'brow': folder('brow'), 'eyeshadow': folder('eyeshadow'), 'blush': folder('blush'),
        'iris': folder('iris'), 'lashes': folder('lashes'),
        'lips': [x[len('soft_smile_'):] for x in folder('mouth_soft_smile')],
        'mouth': {k: folder(f'mouth_{k}') for k in ('soft_smile', 'ooh', 'open', 'open_smile')},
    }

    # ---- write
    with open(os.path.join(OUT, 'closet-art.js'), 'w', encoding='utf-8') as o:
        o.write('// generated by tools/make_idol_stage_rig.py - do not edit\n')
        o.write('const IS_CLOSET_ART = ' + json.dumps({'pics': pics.list, 'items': items, 'makeup': makeup}, separators=(',', ':')) + ';\n')

    raw = lambda p: open(p, 'rb').read()
    page = lambda p: webp(Image.open(p).convert('RGBA'), Q_PAGE)
    bundle = {
        'idol.skel': 'data:application/octet-stream;base64,' + base64.b64encode(raw(os.path.join(RIG, 'kpop_char.skel.bytes'))).decode(),
        'idol.atlas': 'data:text/plain;base64,' + base64.b64encode(atlas.encode()).decode(),
        'kpop_char.png': page(os.path.join(RIG, 'kpop_char.png')),
        'kpop_char_2.png': page(os.path.join(RIG, 'kpop_char_2.png')),
    }
    with open(os.path.join(OUT, 'rig.js'), 'w', encoding='utf-8') as o:
        o.write('// generated by tools/make_idol_stage_rig.py - do not edit\n')
        o.write('const TL_IDOL_RAW = ' + json.dumps(bundle) + ';\n')

    kinds = {}
    for it in items:
        kinds[it['kind']] = kinds.get(it['kind'], 0) + 1
    print('items', len(items), kinds, 'makeup', {k: len(v) for k, v in makeup.items() if k != 'mouth'})
    for f in ('rig.js', 'closet-art.js'):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, 'KB')


main()
