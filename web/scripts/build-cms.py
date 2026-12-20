"""Build src/content/cms/*.json from the archived Framer CMS collections.

Input:  ../media-archive/cms/<collectionId>.json   (decoded by
        website-analysis/scripts/decode_framercms.py)
        ../website-analysis/raw/html/<category>.html (for the live listing order)
Output: src/content/cms/projects.json, blogs.json, culture.json

Field ids come from the Framer collection modules (title/type in the schema).
This is a one-off migration step; the CMS will become the source of truth later.
Run from web/:  python -I scripts/build-cms.py
"""
import json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CMS = os.path.join(ROOT, "media-archive", "cms")
HTML = os.path.join(ROOT, "website-analysis", "raw", "html")
OUT = os.path.join(ROOT, "web", "src", "content", "cms")

def load(cid):
    with open(os.path.join(CMS, cid + ".json"), encoding="utf-8") as f:
        return json.load(f)

def img(v):
    if not isinstance(v, dict) or not v.get("src"):
        return None
    out = {"src": v["src"].split("?")[0]}
    if v.get("alt"):
        out["alt"] = v["alt"]
    m = re.search(r"width=(\d+)&height=(\d+)", v["src"])
    if m:
        out["width"], out["height"] = int(m.group(1)), int(m.group(2))
    return out

def link(v):
    if isinstance(v, str):
        v = v.strip().strip('"')
    return v or None

def slug_of(rec, known):
    for k, v in rec.items():
        if isinstance(v, str) and v in known:
            return v
    return None

# collection id, route section, field map, enum ids -> titles
PROJECTS = [
    ("qwK7rU1m9", "branding", dict(hero="xMQTdyQCU", filter="dPVeoYDj1", title="audu3V5Fl",
        category="e3Th84CIP", industry="DFxKyWCvU", year="N0ygnNr4L", link="UMrBN4C0L",
        overview="bq_q4CUFG", goals="rZohApVic", challenges="qt95_apfz",
        mobile="aDIrtWaRw", logo="D48bZta4y",
        gallery=["ItgogIEu0", "r_fhBWSTO", "UJ5A6EQnp", "ePPeqHRwr", "mFMOvssiC", "I7nZsJfH5", "gcomvcXQY", "geC3N7_NM"]),
        {"szTVjgBdS": "Hospitality", "tjk3IynvH": "Education", "xobA6NR8Z": "Fashion", "BuDH_AMKx": "Food & Beverages",
         "NKBWK0ut5": "Jewellery", "TjlQubb37": "Real Estate", "ICMl5i5j0": "Pharma", "yVVtL9Qv2": "Home Services"}),
    ("FaHzd0lMV", "digital-marketing", dict(hero="zIFhh03Eb", filter="hnoPEaCH_", title="DHS0vxkpF",
        category="RhHcteLwm", industry="v_co240D7", year="v2Qn0WmAO", link="l2rnsy1XM",
        overview="b6oSQJhvg", goals="GXTF8OZKe", challenges="xPLLCkUai",
        designSystem="PYg33DN17", typography="Nl7hzZtDK", logo="igSQ5CaO7",
        gallery=["yq1NREZ_N", "Y8GUb0Sm6", "xjChrhpwy", "b45RlpkbZ"]), None),
    ("K1bwMoHIN", "media-production", dict(hero="zStHRttFH", filter="i_SGpATDJ", title="gsTkRSheQ",
        category="zZKJhgNG9", industry="tBSUAoY7Q", year="urml60kH8", link="DvyOL6kcb",
        overview="dYXZ4y5li", goals="GeCyyzF_w", challenges="qUIC1oYYu", mobile="SqoihxRZt",
        videos=["TQqHqzEFh", "AoCDNI9Vf", "F20IiPgEP", "VmM1N5dmr", "OMps_asKK", "YQufNGMfe"],
        gallery=["gGmgS0h0y", "DCvPxfTo1", "oFGy5B_Rs", "p3CSLtRX0", "c0VN99R_Y", "yvrLR9dqI", "kj7DRydWS", "F55UKAUXx", "waefWajjW", "KCrWqRF3c"]), None),
    ("UY7qv2XfH", "website-development", dict(hero="yyoKfKaGE", filter="xzwn0IsuX", title="RinjUPgX0",
        category="j7FhB2uZ4", industry="LgDlGT1qJ", year="SfOf5MxxN", link="dGq9QmI2b",
        overview="h5jOg0CTX", goals="VRMLh_t1h", challenges="H10uRByHQ",
        designSystem="LMdZHm4vP", typography="jqN00hX3L", logo="XKTCXQQf8"),
        {"QfpnhGIy8": "Real Estate", "oRLuFpHdh": "FMCG", "BxfJ09ayF": "Interior Design", "g54USzJKU": "Pharmaceutical", "DbkZLhZon": "Packaged Food"}),
]

def enum_titles(cid):
    """Read option ids -> titles for the collection's Filter enum from its module."""
    js = os.path.join(ROOT, "website-analysis", "raw", "js")
    for fn in os.listdir(js):
        if cid in fn:
            s = open(os.path.join(js, fn), encoding="utf-8").read()
            m = re.search(r"options:\[([^\]]*)\],optionTitles:\[([^\]]*)\],title:`Filters?`", s)
            if m:
                ids = re.findall(r"`([^`]*)`", m.group(1))
                titles = [t.strip() for t in re.findall(r"`([^`]*)`", m.group(2))]
                return dict(zip(ids, titles))
    return {}

def listing_order(section):
    """Slugs in the order the live listing shows them (first occurrence)."""
    s = open(os.path.join(HTML, section + ".html"), encoding="utf-8").read()
    seen = []
    for slug in re.findall(r'href="\./%s/([^"#?]+)"' % re.escape(section), s):
        if slug not in seen:
            seen.append(slug)
    return seen

projects = []
for cid, section, f, enums in PROJECTS:
    enums = enums or enum_titles(cid)
    order = listing_order(section)
    recs = load(cid)
    rows = []
    for r in recs:
        slug = slug_of(r, set(order))
        if slug is None:
            raise SystemExit(f"{section}: no slug for {r.get('id')}")
        row = {
            "id": r["id"], "section": section, "slug": slug,
            "title": (r.get(f["title"]) or "").strip(),
            "category": (r.get(f["category"]) or "").strip(),
            "industry": (r.get(f["industry"]) or "").strip(),
            "filter": enums.get(r.get(f["filter"]), None),
            "year": r.get(f["year"]),
            "link": link(r.get(f["link"])),
            "heroImage": img(r.get(f["hero"])),
            "mobileImage": img(r.get(f.get("mobile", ""))),
            "logo": img(r.get(f.get("logo", ""))),
            "designSystem": img(r.get(f.get("designSystem", ""))),
            "typography": img(r.get(f.get("typography", ""))),
            "gallery": [x for x in (img(r.get(k)) for k in f.get("gallery", [])) if x],
            "videos": [v for v in (r.get(k) for k in f.get("videos", [])) if v],
            "overview": r.get(f["overview"]),
            "goals": r.get(f["goals"]),
            "challenges": r.get(f["challenges"]),
            "nextId": r.get("nextItemId"),
        }
        rows.append(row)
    rows.sort(key=lambda x: order.index(x["slug"]))
    missing = [s for s in order if s not in {x["slug"] for x in rows}]
    if missing:
        raise SystemExit(f"{section}: listed but not in CMS: {missing}")
    projects += rows
    print(f"{section}: {len(rows)} projects, filters {sorted({x['filter'] or '-' for x in rows})}")

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "projects.json"), "w", encoding="utf-8") as fh:
    json.dump(projects, fh, ensure_ascii=False, indent=1)

# Blogs and company culture: kept raw-but-named for their own pages later.
def named(cid, fields):
    out = []
    for r in load(cid):
        row = {"id": r["id"], "createdAt": r.get("createdAt"), "updatedAt": r.get("updatedAt")}
        for name, key in fields.items():
            v = r.get(key)
            row[name] = img(v) if isinstance(v, dict) and "src" in v else v
        row["_other"] = {k: v for k, v in r.items() if k not in set(fields.values()) | {"id", "createdAt", "updatedAt", "nextItemId", "previousItemId"}}
        out.append(row)
    return out

blogs = named("QWn9N0uVs", dict(title="HAcyv1wb8", image="ltk_g4AL7", author="XUHmrmJie", date="Dnft9Kov0",
                                 description="ZeGG3xLvN", content="GY7u7gKbc", content2="AiPKG29sE", filter="yFgaxIMXZ"))
culture = named("xeO_BH06R", dict(name="qAuSROlSW", content="P4JiwoiN_", titleImage="p0AmGoQRk", image1="o57focHKT",
                                   image2="aCK8V94kE", image3="qqqrWYrJV", image4="Rsu8RCeqx", image5="GlzkPymot"))
for name, data in (("blogs", blogs), ("culture", culture)):
    with open(os.path.join(OUT, name + ".json"), "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)
    print(f"{name}: {len(data)}")

# Media check: every referenced framerusercontent file should be in the archive.
have = set()
for sub in ("images", "videos", "data"):
    p = os.path.join(ROOT, "media-archive", sub)
    if os.path.isdir(p):
        have |= set(os.listdir(p))
blob = json.dumps([projects, blogs, culture])
refs = set(re.findall(r"https://framerusercontent\.com/(?:images|assets)/([A-Za-z0-9_-]+\.[a-z0-9]+)", blob))
missing = sorted(r for r in refs if r not in have)
print(f"media referenced: {len(refs)}, missing from archive: {len(missing)}")
for m in missing:
    print("  MISSING", m)
