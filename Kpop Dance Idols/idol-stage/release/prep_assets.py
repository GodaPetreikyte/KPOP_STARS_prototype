"""prep_assets.py: Idol Stage's trimmed copies of the generated asset scripts, for the TutoBits export
(make_config.py points the page's <script src> and <link> tags at them). Writes idol-stage/release/build/ (not in git):

  idol-bundle.js  the rig with its skeleton trimmed to the animations the game names (trim_skel.mjs, keep list
                  built from every clip name in the page's scripts, plus the loop dances isLoopClip builds and the
                  sliders' setup animations; every skin is kept: linked meshes cross skins). The atlas page is kept
                  whole: the wardrobe can put any piece on any girl
  fonts.css       the two fonts cut to the characters the page draws (fontTools)
  music-bundle.js BAL_MUSIC with quoted keys, for the exporter's audio rule (make_config.py re-encodes the songs)

    python prep_assets.py

Needs Node 22+, fontTools (pip install fonttools) and the html-games skill's trim_skel.mjs (SKILL_SCRIPTS below, or
the env var of that name). The output depends only on the inputs, so a rebuild writes the same bytes.
"""
import base64
import io
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent            # Kpop Dance Idols/: the page root
OUT = HERE / 'build'
SKILL_SCRIPTS = Path(os.environ.get('SKILL_SCRIPTS', Path.home() / '.claude/plugins/synced/6bd65383-bc28-40fe-8dfe-8087bbb03e4b_36effb72-8411-4011-837f-9b53fc44c395/html-games/skills/single-file-game-release/scripts'))
RUNTIME = ROOT / 'ribbon-dance/vendor/spine-webcomponents-4.3.13.min.js'
# The spine web components build defines custom elements at load: enough of a DOM for it to load in Node.
DOM_STUB = ('var HTMLElement=class{};var customElements={define(){},get(){}};'
            'var document={createElement(){return {style:{},getContext(){return null},appendChild(){}}},'
            'addEventListener(){},head:{appendChild(){}},body:{appendChild(){}}};'
            'var window=globalThis;window.addEventListener=function(){};var requestAnimationFrame=function(){};')
# Clip names the code builds rather than names (isLoopClip in consts.js: `0${n} pose ${pose} dance`), and the
# slider constraints' animations
KEEP_PATTERNS = ['/^kpop dance moves loop\\/0[1-4] pose [1-4] dance$/', '/^sliders\\//']

NAMES_JS = """import { readFileSync } from "node:fs"; import vm from "node:vm";
const [skel, atlas, rt] = process.argv.slice(2);
const ctx = { console, window: {}, self: {}, navigator: { userAgent: "" } }; ctx.globalThis = ctx; vm.createContext(ctx);
vm.runInContext(readFileSync(rt, "utf8") + ";globalThis.spine=spine;", ctx);
const s = ctx.spine; const bin = new s.SkeletonBinary(new s.AtlasAttachmentLoader(new s.TextureAtlas(readFileSync(atlas, "utf8"))));
const d = bin.readSkeletonData(new Uint8Array(readFileSync(skel)));
console.log(JSON.stringify({ anims: d.animations.map(a => a.name), skins: d.skins.map(k => k.name) }));
"""


def read_table(path):
    """A generated `const NAME = {...};` script: (prefix text, the object, suffix text)."""
    text = path.read_text(encoding='utf-8')
    i = text.index('=') + 1
    start = i + len(text[i:]) - len(text[i:].lstrip())
    obj, end = json.JSONDecoder().raw_decode(text, start)
    return text[:start], obj, text[end:]


def write_table(path, prefix, obj, suffix):
    path.write_text(prefix + json.dumps(obj, separators=(',', ':'), ensure_ascii=False) + suffix, encoding='utf-8', newline='\n')


def page_code():
    html = (ROOT / 'idol-stage.html').read_text(encoding='utf-8')
    srcs = re.findall(r'<script src="([^"]+)"', html)
    return ''.join((ROOT / s).read_text(encoding='utf-8') for s in srcs if not re.search(r'bundle|looks|vendor|assets/', s))


def node(*args):
    r = subprocess.run(['node', *map(str, args)], capture_output=True, text=True, encoding='utf-8')
    if r.returncode:
        sys.exit(f'node {args[0]} failed:\n{r.stderr[-2000:]}')
    return r.stdout


def rig():
    prefix, raw, suffix = read_table(ROOT / 'idol-stage/assets/rig.js')   # the artists' rig (tools/make_idol_stage_rig.py)
    tmp = OUT / 'tmp'
    tmp.mkdir(parents=True, exist_ok=True)
    for key in ('idol.skel', 'idol.atlas'):
        (tmp / key).write_bytes(base64.b64decode(raw[key].split(',', 1)[1]))
    (tmp / 'runtime.js').write_text(DOM_STUB + RUNTIME.read_text(encoding='utf-8'), encoding='utf-8')
    (tmp / 'names.mjs').write_text(NAMES_JS, encoding='utf-8')
    names = json.loads(node(tmp / 'names.mjs', tmp / 'idol.skel', tmp / 'idol.atlas', tmp / 'runtime.js'))
    code = page_code()
    keep = {'skins': names['skins'], 'animations': [a for a in names['anims'] if a in code] + KEEP_PATTERNS}
    (tmp / 'keep.json').write_text(json.dumps(keep, indent=1), encoding='utf-8')
    out = node(SKILL_SCRIPTS / 'trim_skel.mjs', tmp / 'idol.skel', tmp / 'idol.atlas', tmp / 'idol.trim.skel', tmp / 'keep.json', tmp / 'runtime.js')
    print(out.split(';')[0])
    raw['idol.skel'] = 'data:application/octet-stream;base64,' + base64.b64encode((tmp / 'idol.trim.skel').read_bytes()).decode()
    write_table(OUT / 'idol-bundle.js', prefix, raw, suffix)


def music():
    """BAL_MUSIC with its keys quoted, so the exporter's audio rule finds the clips ("key": "data:audio/...")."""
    text = (ROOT / 'tour-loop/assets/music-bundle.js').read_text(encoding='utf-8')
    text, n = re.subn(r"^(\s*)(\w+): '(data:audio/[^']*)'", r'\1"\2": "\3"', text, flags=re.M)
    (OUT / 'music-bundle.js').write_text(text, encoding='utf-8', newline='\n')
    print(f'music-bundle.js: {n} clips')


def fonts():
    """fonts.css with each font cut to the characters the page can draw (a glyph outside falls back to the system
    font): Latin-1, punctuation, arrows, shapes and the symbols the HUD uses (♪ ★ ✈ ...). The weight axis is kept;
    Fredoka's width axis (75-125 %, which the page never changes) is pinned at 100 %, which halves the font."""
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    css = (ROOT / 'idol-stage/fonts.css').read_text(encoding='utf-8')
    unicodes = [*range(0x20, 0x7F), *range(0xA0, 0x100), *range(0x2000, 0x2070), *range(0x2190, 0x2200),
                *range(0x25A0, 0x2600), *range(0x2600, 0x27C0), 0x2B50]
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True

    def cut(m):
        font = TTFont(io.BytesIO(base64.b64decode(m.group(1))), recalcTimestamp=False)
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=unicodes)
        sub.subset(font)
        if 'fvar' in font and any(a.axisTag == 'wdth' for a in font['fvar'].axes):
            font = instancer.instantiateVariableFont(font, {'wdth': 100})
        buf = io.BytesIO()
        font.save(buf)
        return 'data:font/ttf;base64,' + base64.b64encode(buf.getvalue()).decode()
    before = len(css)
    css = re.sub(r'data:font/ttf;base64,([A-Za-z0-9+/=]+)', cut, css)
    css = css.replace(' font-stretch: 75% 125%;', '')   # the width axis is pinned
    (OUT / 'fonts.css').write_text(css, encoding='utf-8', newline='\n')
    print(f'fonts.css: {before:,} -> {len(css):,} bytes')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / '.gitignore').write_text('*\n', encoding='utf-8')
    rig()
    music()
    fonts()


if __name__ == '__main__':
    main()
