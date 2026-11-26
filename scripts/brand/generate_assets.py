"""Generate the website's brand assets from the official SPOT sources.

Sources (never modified):
  assets/branding/source/spot-logo.png          official wordmark (transparent, 500x500)
  assets/branding/source/spot-icon-512.png      official app icon from the live SPOT web app
  assets/branding/source/spot-apple-touch-180.png
  assets/branding/fonts/*.ttf                   Inter / Inter Display as used by the SPOT app (SIL OFL)

Outputs:
  src/app/fonts/*.woff2      latin subset of the SPOT typefaces
  src/app/favicon.ico        16/32/48 px
  src/app/icon.png           512 px, rounded corners
  src/app/apple-icon.png     180 px, official apple-touch icon (copied unchanged)
  public/brand/spot-logo.png wordmark cropped to its bounding box
  public/og/spot-og.png      1200x630 Open Graph image

Usage (needs Pillow, fonttools and brotli):
  python3 scripts/brand/generate_assets.py
"""

from __future__ import annotations

import shutil
from pathlib import Path

from fontTools import subset
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "assets" / "branding"
APP = ROOT / "src" / "app"
PUBLIC = ROOT / "public"

INK = (27, 34, 48)
SLATE = (78, 90, 114)
BACKGROUND = (246, 247, 249)
LINE = (222, 226, 233)

# Basic Latin, Latin-1 supplement and the typographic punctuation used in Dutch copy.
UNICODES = "U+0020-007E,U+00A0-00FF,U+0131,U+0152-0153,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2032-2033,U+2192,U+2190,U+20AC,U+2122"


def fonts() -> None:
    out = APP / "fonts"
    out.mkdir(parents=True, exist_ok=True)
    for name in ("Inter-Regular", "Inter-Medium", "InterDisplay-SemiBold"):
        options = subset.Options()
        options.flavor = "woff2"
        options.layout_features = ["kern", "liga", "calt", "ss01", "cv11", "tnum", "case"]
        options.name_IDs = ["*"]
        options.notdef_outline = True
        font = subset.load_font(str(SRC / "fonts" / f"{name}.ttf"), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
        subsetter.subset(font)
        target = out / f"{name}.woff2"
        subset.save_font(font, str(target), options)
        print("font", target.relative_to(ROOT), target.stat().st_size, "bytes")


def rounded(image: Image.Image, radius_ratio: float) -> Image.Image:
    """Clip a square image to a rounded square (4x supersampled mask)."""
    size = image.width
    scale = 4
    mask = Image.new("L", (size * scale, size * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size * scale - 1, size * scale - 1), radius=int(size * scale * radius_ratio), fill=255
    )
    mask = mask.resize((size, size), Image.Resampling.LANCZOS)
    result = image.convert("RGBA")
    result.putalpha(mask)
    return result


def icons() -> None:
    icon = Image.open(SRC / "source" / "spot-icon-512.png").convert("RGB")
    rounded(icon, 0.22).save(APP / "icon.png", optimize=True)
    favicon = rounded(icon, 0.18)
    favicon.save(APP / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    shutil.copyfile(SRC / "source" / "spot-apple-touch-180.png", APP / "apple-icon.png")
    print("icons", "icon.png favicon.ico apple-icon.png")


def wordmark() -> Image.Image:
    logo = Image.open(SRC / "source" / "spot-logo.png").convert("RGBA")
    cropped = logo.crop(logo.getbbox())
    out = PUBLIC / "brand"
    out.mkdir(parents=True, exist_ok=True)
    cropped.save(out / "spot-logo.png", optimize=True)
    print("wordmark", cropped.size)
    return cropped


def og_image(logo: Image.Image) -> None:
    width, height = 1200, 630
    canvas = Image.new("RGB", (width, height), BACKGROUND)
    draw = ImageDraw.Draw(canvas)
    margin = 96

    mark = logo.resize((int(logo.width * 0.62), int(logo.height * 0.62)), Image.Resampling.LANCZOS)
    canvas.paste(mark, (margin - 6, 84), mark)

    display = ImageFont.truetype(str(SRC / "fonts" / "InterDisplay-SemiBold.ttf"), 76)
    body = ImageFont.truetype(str(SRC / "fonts" / "Inter-Regular.ttf"), 34)
    draw.text((margin, 300), "Een betere buurt", font=display, fill=INK)
    draw.text((margin, 384), "begint bij jou.", font=display, fill=INK)
    draw.text((margin, 500), "Meld eenvoudig problemen in jouw omgeving.", font=body, fill=SLATE)
    draw.line((margin, 560, width - margin, 560), fill=LINE, width=2)

    out = PUBLIC / "og"
    out.mkdir(parents=True, exist_ok=True)
    canvas.save(out / "spot-og.png", optimize=True)
    print("og image", (width, height))


if __name__ == "__main__":
    fonts()
    icons()
    og_image(wordmark())
