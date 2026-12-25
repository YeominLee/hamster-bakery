"""Offline build only. python -m pip install fonttools==4.69.1 brotli==1.2.1"""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/fonts"
original = fonts / "PretendardVariable.woff2"
supported = set(TTFont(original).getBestCmap())
# Keep Latin, Cyrillic and Hangul jamo together for player names and composing text.
points = set(range(0x250)) | set(range(0x400, 0x530))
points.update(range(0x1100, 0x1200))
points.update(range(0x3130, 0x3190))
files = [root / "index.html", root / "manifest.webmanifest"]
for directory in (root, root / "cozy"):
    for ext in ("js", "css"):
        files.extend(directory.glob("*." + ext))
for file in files:
    points.update(map(ord, file.read_text(encoding="utf-8")))
points.intersection_update(supported)


def build(suffix, chars):
    dest = fonts / ("Bakery" + suffix + ".woff2")
    if "--check" not in sys.argv:
        source = TTFont(original, recalcTimestamp=False)
        options = subset.Options()
        options.name_IDs = ["*"]
        options.name_languages = ["*"]
        options.layout_features = ["*"]
        builder = subset.Subsetter(options=options)
        builder.populate(unicodes=chars)
        builder.subset(source)
        # Rename both OFL derivatives and preserve attribution.
        for item in source["name"].names:
            if item.nameID in (1, 3, 4, 6, 16, 18, 21, 25) or item.nameID >= 256:
                value = item.toUnicode().replace("Pretendard Variable", "Bakery " + suffix)
                value = value.replace("PretendardVariable", "Bakery" + suffix).replace("Pretendard", "Bakery " + suffix)
                item.string = value.encode(item.getEncoding())
        source.flavor = "woff2"
        source.save(dest)
    built = TTFont(dest)
    cmap = set(built.getBestCmap())
    missing = chars - cmap
    if missing:
        raise SystemExit("Rebuild " + dest.name + " for " + "".join(map(chr, sorted(missing))))
    assert all("Pretendard" not in n.toUnicode() for n in built["name"].names if n.nameID in (1, 4, 6, 16))
    assert built["fvar"].axes[0].axisTag == "wght"
    print(dest.name, len(cmap), "code points,", dest.stat().st_size, "bytes")
    return cmap


ui = build("Text", points)
# Keep the entire former CSS unicode-range, including all 11,172 modern Hangul
# syllables. No second copy of UI glyphs in the on-demand nickname font.
ranges = set(range(0x2000)) | set(range(0x3130, 0x3190)) | set(range(0xAC00, 0xD7A4))
names = build("Names", (supported & ranges) - ui)
assert (supported & ranges) <= ui | names
assert set(range(0xAC00, 0xD7A4)) <= ui | names
