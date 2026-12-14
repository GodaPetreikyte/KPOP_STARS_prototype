"""post_pack.py: the last step of Idol Stage's TutoBits build, on the exporter's single file (export_single.py):

  1. strips comments and indentation from the game's own inline scripts and <style> blocks (a scanner that knows
     strings, template literals and regular expressions; every line break is kept, so automatic semicolons and line
     numbers in errors stay as they were). Scripts over STRIP_MAX characters (the minified Spine runtime and the
     generated data bundles) are left as they are.
  2. stores every large base64 data URI written as a JS string literal ("data:<mime>;base64,...") in a denser text
     form, 7 bits per character instead of base64's 6, and puts a call in its place: __u("<mime>", <bytes>, "<packed>").
     __u (defined in a script before every other) unpacks it to the same data URI string when that script runs, so the
     game code is unchanged. The page is UTF-8, so a character is one byte, or two for the six that may not appear
     raw in a JS string inside <script> (NUL, LF, CR, ", \\, <): those carry two 7-bit chunks in one two-byte character,
     so 8 bits of data cost 8/7 bytes against base64's 4/3 (about 14 % smaller).

    python post_pack.py <in.html> <out.html>      (in and out may be the same file)

Exits 1 when the result is over CAP (the file is still written, to inspect). The output depends only on the input.
"""
import base64
import re
import sys

CAP = 5_000_000
STRIP_MAX = 200_000          # characters: larger scripts are vendor or data
PACK_MIN = 1_500             # base64 characters: smaller data URIs are not worth a call
ILLEGAL = [0, 10, 13, 34, 92, 60]   # NUL LF CR " \\ <  (index -> 7-bit value)

DECODER = """<script>/* TutoBits export (post_pack.py): unpacks a data URI stored 7 bits per character */
function __u(m, n, s) {
  var I = [0, 10, 13, 34, 92, 60], o = new Uint8Array(n), a = 0, b = 0, k = 0, i, c;
  function p(v) { a = (a << 7) | v; b += 7; if (b >= 8) { b -= 8; if (k < n) o[k++] = (a >> b) & 255; } a &= (1 << b) - 1; }
  for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); if (c < 128) p(c); else { c -= 256; p(I[c >> 7]); p(c & 127); } }
  var t = ''; for (i = 0; i < n; i += 32768) t += String.fromCharCode.apply(null, o.subarray(i, i + 32768));
  return 'data:' + m + ';base64,' + btoa(t);
}
</script>
"""


# ---- 1. comments and indentation
TOKEN = re.compile(r"""
    (?P<ws>[ \t]+)
  | (?P<nl>\r?\n)
  | (?P<line>//[^\n]*)
  | (?P<block>/\*.*?\*/)
  | (?P<str>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')
  | (?P<tick>`)
  | (?P<slash>/)
  | (?P<open>[{])
  | (?P<close>[}])
  | (?P<word>[A-Za-z0-9_$]+)
  | (?P<other>.)
""", re.S | re.X)
REGEX_BODY = re.compile(r"/(?:[^/\\\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*")
TEMPLATE_CHUNK = re.compile(r"(?:[^`\\$]|\\.|\$(?!\{))*")
# after these a / starts a regular expression, not a division
REGEX_AFTER_PUNCT = set('(,=:[!&|?{};+-*%<>~^')
REGEX_AFTER_WORD = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof'}


def strip_js(src, keep=False, pack=None):
    """src without comments and indentation (keep: as it is); pack(text) replaces each JS string token (not a
    template literal's text, where a packed string could hold ` or ${)."""
    out = []
    i = 0
    n = len(src)
    last = ''          # the last significant token (for the regex-or-division decision)
    line_start = True  # only whitespace so far on this output line
    stack = []         # brace depth of each open template's ${ ... }
    depth = 0

    def emit(text, significant=True):
        nonlocal line_start, last
        out.append(text)
        line_start = False
        if significant:
            last = text

    while i < n:
        if stack and src[i] == '}' and depth == stack[-1]:
            stack.pop()            # the end of a ${ ... }: back inside the template literal
            out.append('}')
            i += 1
            i = template(src, i, out, stack)
            if stack and stack[-1] == -1:   # template() opened a new ${: record its depth
                stack[-1] = depth
            last = '`'
            line_start = False
            continue
        m = TOKEN.match(src, i)
        kind = m.lastgroup
        text = m.group(0)
        if keep and kind in ('ws', 'nl', 'line', 'block'):
            out.append(text)
            if kind == 'nl' or (kind == 'block' and '\n' in text):
                line_start = True
        elif kind == 'ws':
            if not line_start:
                out.append(' ')
        elif kind == 'nl':
            # one newline; blank lines dropped
            while out and out[-1] == ' ':
                out.pop()
            if out and out[-1] != '\n':
                out.append('\n')
            line_start = True
        elif kind == 'line':
            pass
        elif kind == 'block':
            if '\n' in text:
                out.append('\n')
                line_start = True
            elif not line_start:
                out.append(' ')
        elif kind == 'str':
            emit(pack(text) if pack else text)
        elif kind == 'tick':
            out.append('`')
            i = template(src, m.end(), out, stack)
            if stack and stack[-1] == -1:
                stack[-1] = depth
            last = '`'
            line_start = False
            continue
        elif kind == 'slash':
            if last == '' or last in REGEX_AFTER_PUNCT or last in REGEX_AFTER_WORD:
                r = REGEX_BODY.match(src, i)
                if not r:
                    raise ValueError(f'unreadable regular expression at {src[i:i + 60]!r}')
                emit(r.group(0))
                i = r.end()
                continue
            emit('/')
        elif kind == 'open':
            depth += 1
            emit('{')
        elif kind == 'close':
            depth -= 1
            emit('}')
        else:
            emit(text)
        i = m.end()
    return ''.join(out)


def template(src, i, out, stack):
    """Copies a template literal's text from i (just after ` or }) up to its closing ` or its next ${; returns the
    index after it. On ${ it pushes -1 on stack (the caller records the brace depth)."""
    m = TEMPLATE_CHUNK.match(src, i)
    out.append(m.group(0))
    j = m.end()
    if src.startswith('${', j):
        out.append('${')
        stack.append(-1)
        return j + 2
    if src.startswith('`', j):
        out.append('`')
        return j + 1
    raise ValueError(f'unterminated template literal near {src[i:i + 60]!r}')


def strip_css(css):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    lines = [ln.strip() for ln in css.split('\n')]
    return '\n'.join(ln for ln in lines if ln)


SCRIPT = re.compile(r'(<script(?:\s[^>]*)?>)(.*?)(</script>)', re.S)
STYLE = re.compile(r'(<style(?:\s[^>]*)?>)(.*?)(</style>)', re.S)


# ---- 2. packing
def pack_bytes(data):
    bits = 0
    nbits = 0
    chunks = []
    for byte in data:
        bits = (bits << 8) | byte
        nbits += 8
        while nbits >= 7:
            nbits -= 7
            chunks.append((bits >> nbits) & 127)
        bits &= (1 << nbits) - 1
    if nbits:
        chunks.append((bits << (7 - nbits)) & 127)
    out = []
    k = 0
    while k < len(chunks):
        v = chunks[k]
        if v in ILLEGAL:
            w = chunks[k + 1] if k + 1 < len(chunks) else 0
            out.append(chr(256 + ILLEGAL.index(v) * 128 + w))
            k += 2
        else:
            out.append(chr(v))
            k += 1
    return ''.join(out)


DATA_LITERAL = re.compile(r'(["\'])data:([a-z]+/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)\1')


def packer(stats):
    def rep(text):
        m = DATA_LITERAL.fullmatch(text)
        if not m or len(m.group(3)) < PACK_MIN:
            return text
        b64 = m.group(3)
        data = base64.b64decode(b64)
        packed = pack_bytes(data)
        stats['n'] += 1
        stats['before'] += len(m.group(0))
        call = f'__u("{m.group(2)}",{len(data)},"{packed}")'
        stats['after'] += len(call.encode('utf-8'))
        return call
    return rep


def main():
    src, dst = sys.argv[1], sys.argv[2]
    html = open(src, encoding='utf-8').read()
    before = len(html.encode('utf-8'))
    s = {'js': 0, 'css': 0}

    stats = {'n': 0, 'before': 0, 'after': 0}
    pack = packer(stats)

    def do_script(m):
        head, body, tail = m.groups()
        if 'type=' in head:
            return m.group(0)
        big = len(body) > STRIP_MAX
        if big and 'data:' not in body:
            return m.group(0)            # the vendor runtime: as it is
        new = strip_js(body, keep=big, pack=pack)
        if not big:
            s['js'] += len(body) - len(new)
        return head + new + tail
    html = SCRIPT.sub(do_script, html)

    def do_style(m):
        head, body, tail = m.groups()
        new = strip_css(body)
        s['css'] += len(body) - len(new)
        return head + new + tail
    html = STYLE.sub(do_style, html)

    if stats['n']:
        first = html.index('<script')
        html = html[:first] + DECODER + html[first:]
    data = html.encode('utf-8')
    if '</script' in ''.join(m.group(2) for m in SCRIPT.finditer(html)).lower():
        sys.exit('a script holds </script')
    with open(dst, 'wb') as f:
        f.write(data)
    print(f'post_pack: comments and indentation -{s["js"]:,} chars of script, -{s["css"]:,} of CSS')
    print(f'post_pack: {stats["n"]} data URIs packed, {stats["before"]:,} -> {stats["after"]:,} bytes')
    print(f'{dst}: {before:,} -> {len(data):,} bytes ({len(data) / 1e6:.2f} MB of a {CAP / 1e6:.2f} MB cap)'
          + (' OVER' if len(data) >= CAP else ''))
    if len(data) >= CAP:
        sys.exit(1)


if __name__ == '__main__':
    main()
