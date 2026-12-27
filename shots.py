#!/usr/bin/env python3
"""Capture real screenshots of the app in a headless browser.

12 images: six screens in Arabic and in English, saved to screenshots/.
Run: python3 shots.py
"""
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "Zenodo-OpenData.html")
OUT = os.path.join(HERE, "screenshots")
os.makedirs(OUT, exist_ok=True)

SCREENS = ["overview", "series", "compare", "simulate", "analyses", "sources"]
LANGS = [("ar", "ar"), ("en", "en")]

HEIGHTS = {"simulate": 7400, "analyses": 4200, "overview": 1700, "series": 1700, "compare": 1500, "sources": 2200}

def shot(lang, screen, height=None):
    height = height or HEIGHTS.get(screen, 1500)
    name = "%s-%s.png" % (screen, lang)
    dest = os.path.join(OUT, name)
    url = "file://%s?lang=%s#%s" % (os.path.abspath(APP), lang, screen)
    cmd = ["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
           "--hide-scrollbars", "--virtual-time-budget=6000",
           "--window-size=1440,%d" % height, "--screenshot=" + dest, url]
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
    ok = os.path.exists(dest) and os.path.getsize(dest) > 20000
    print(("ok  " if ok else "FAIL") , name, os.path.getsize(dest) if os.path.exists(dest) else 0)
    return ok

def main():
    good = 0
    for lang, _ in LANGS:
        for s in SCREENS:
            if shot(lang, s):
                good += 1
    print("%d/12 screenshots written to %s" % (good, OUT))
    return 0 if good == 12 else 1

if __name__ == "__main__":
    sys.exit(main())
