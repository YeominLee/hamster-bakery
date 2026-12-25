"""Offline build only. python -m pip install fonttools==4.69.1 brotli==1.2.1"""
from pathlib import Path
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
fonts = root / "assets/fonts"
dest = fonts / "BakeryText.woff2"
source = TTFont(fonts / "PretendardVariable.woff2", recalcTimestamp=False)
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
points.intersection_update(source.getBestCmap())
if "--check" not in sys.argv:
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    options.layout_features = ["*"]
    builder = subset.Subsetter(options=options)
    builder.populate(unicodes=points)
    builder.subset(source)
    # Give this derivative its own family and instance names. Preserve OFL and attribution.
    for item in source["name"].names:
        if item.nameID in (1, 3, 4, 6, 16, 18, 21, 25) or item.nameID >= 256:
            value = item.toUnicode().replace("Pretendard Variable", "Bakery Text")
            value = value.replace("PretendardVariable", "BakeryText").replace("Pretendard", "Bakery Text")
            item.string = value.encode(item.getEncoding())
    source.flavor = "woff2"
    source.save(dest)

built = TTFont(dest)
missing = points.difference(built.getBestCmap())
if missing:
    raise SystemExit("Rebuild BakeryText for " + "".join(map(chr, sorted(missing))))
assert all("Pretendard" not in n.toUnicode() for n in built["name"].names if n.nameID in (1, 4, 6, 16))
assert built["fvar"].axes[0].axisTag == "wght"
print(len(points), "covered code points,", dest.stat().st_size, "bytes")
