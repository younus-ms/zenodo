#!/usr/bin/env python3
"""Assemble the single-file app: shell + embedded snapshot + engine + analyses.

Run from the build directory:  python3 build.py
Inputs : shell.html, part1.js, part2.js, part3.js, ana*.js, part6.js,
         ../data/snapshot.json
Output : ../Zenodo-OpenData.html
"""
import json, glob, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

def read(p):
    with open(p, encoding="utf-8") as f:
        return f.read()

head = read(os.path.join(HERE, "shell.html"))
snap = read(os.path.join(ROOT, "data", "snapshot.json"))
snap_obj = json.loads(snap)

parts = ["part1.js", "part2.js", "part3.js", "sims.js"]
parts += sorted(os.path.basename(p) for p in glob.glob(os.path.join(HERE, "ana*.js")))
parts += ["part6.js"]

body = []
body.append('<script id="zen-data" type="application/json">' + snap + "</script>\n")
for p in parts:
    body.append(read(os.path.join(HERE, p)) + "\n")

out = head + "".join(body)
dest = os.path.join(ROOT, "Zenodo-OpenData.html")
with open(dest, "w", encoding="utf-8") as f:
    f.write(out)

print("wrote", dest, len(out), "bytes")
print("snapshot:", len(snap), "bytes;", len(snap_obj["series"]["ALL"]), "countries;",
      len(snap_obj["meta"]["measures"]), "measures")
