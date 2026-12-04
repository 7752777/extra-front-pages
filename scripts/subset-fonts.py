"""Rebuild self-hosted fonts after adding copy: pip install fonttools brotli."""
from pathlib import Path
import hashlib
import json
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path.home() / '.cache' / 'extra-fonts'
CACHE.mkdir(parents=True, exist_ok=True)
files = [p for p in (ROOT / 'src').rglob('*') if p.suffix in {'.js', '.jsx', '.css'}]
text = ''.join(p.read_text() for p in files) + (ROOT / 'index.html').read_text()
manifest = {}
for weight, output in [('Regular', 'editorial-regular.woff2'), ('Bold', 'editorial-bold.woff2')]:
    source = CACHE / f'NotoSerifCJKsc-{weight}.otf'
    if not source.exists():
        url = f'https://raw.githubusercontent.com/notofonts/noto-cjk/main/Serif/OTF/SimplifiedChinese/NotoSerifCJKsc-{weight}.otf'
        source.write_bytes(urllib.request.urlopen(url, timeout=60).read())
    font = TTFont(source)
    options = subset.Options()
    options.flavor = 'woff2'
    worker = subset.Subsetter(options=options)
    worker.populate(text=text)
    worker.subset(font)
    font.flavor = 'woff2'
    target = ROOT / 'public' / output
    font.save(target)
    manifest[output] = {'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'codepoints': sorted(font.getBestCmap())}
    print(output, target.stat().st_size, 'bytes', len(manifest[output]['codepoints']), 'glyphs')
(ROOT / 'public' / 'font-manifest.json').write_text(json.dumps(manifest, separators=(',', ':')) + '\n')
