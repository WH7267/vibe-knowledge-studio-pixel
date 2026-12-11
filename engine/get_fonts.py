# -*- coding: utf-8 -*-
"""Optional SIL OFL Google Fonts downloader into engine/fonts/.
By default, engine/vk.js uses Windows/macOS/Linux system CJK/Latin fallbacks if these are absent.
Run `python engine/get_fonts.py` to download the exact Noto Serif SC / Noto Sans SC / Cormorant / Lora / JetBrains Mono fonts.
"""
import sys
import urllib.request
from pathlib import Path

BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FONTS = {
    "NotoSerifSC-VF.ttf": "notoserifsc/NotoSerifSC%5Bwght%5D.ttf",
    "NotoSansSC-VF.ttf": "notosanssc/NotoSansSC%5Bwght%5D.ttf",
    "CormorantGaramond.ttf": "cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf",
    "CormorantGaramond-Italic.ttf": "cormorantgaramond/CormorantGaramond-Italic%5Bwght%5D.ttf",
    "Lora.ttf": "lora/Lora%5Bwght%5D.ttf",
    "Lora-Italic.ttf": "lora/Lora-Italic%5Bwght%5D.ttf",
    "JetBrainsMono.ttf": "jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf",
    "CourierPrime-Regular.ttf": "courierprime/CourierPrime-Regular.ttf",
}
PIXEL_FONT_ZIP = "https://github.com/TakWolf/fusion-pixel-font/releases/download/2026.11.10/fusion-pixel-font-12px-proportional-ttf.woff2-v2026.11.10.zip"
PIXEL_FONT_ENTRY = "fusion-pixel-12px-proportional-zh_hans.ttf.woff2"
PIXEL_FONT_DEST = "FusionPixel12-zh_hans.woff2"

if __name__ == "__main__":
    import io
    import zipfile

    d = Path(__file__).resolve().parent / "fonts"
    d.mkdir(exist_ok=True)
    missing = [k for k in FONTS if not (d / k).exists() or (d / k).stat().st_size < 1000]
    pix_path = d / PIXEL_FONT_DEST
    pix_missing = not pix_path.exists() or pix_path.stat().st_size < 1000
    if "--check" in sys.argv:
        all_missing = missing + ([PIXEL_FONT_DEST] if pix_missing else [])
        print("All OFL fonts present" if not all_missing else "Missing (using system fallbacks): " + ", ".join(all_missing))
        sys.exit(0)
    if "--pixel-only" not in sys.argv:
        for k in missing:
            print("Downloading", k, "...", flush=True)
            try:
                with urllib.request.urlopen(BASE + FONTS[k], timeout=120) as r:
                    (d / k).write_bytes(r.read())
            except Exception as e:
                print("  Failed:", e)
    if pix_missing:
        print("Downloading", PIXEL_FONT_DEST, "...", flush=True)
        try:
            with urllib.request.urlopen(PIXEL_FONT_ZIP, timeout=120) as r:
                raw_zip = r.read()
            with zipfile.ZipFile(io.BytesIO(raw_zip)) as zf:
                pix_path.write_bytes(zf.read(PIXEL_FONT_ENTRY))
        except Exception as e:
            print("  Failed:", e)
    print("Done.")
