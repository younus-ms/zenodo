import json, datetime
RAW = json.load(open('/tmp/h/res.json'))
CTY = [("EGY","مصر","Egypt",'creators.affiliation:"Egypt"'),
       ("SAU","السعودية","Saudi Arabia",'creators.affiliation:"Saudi Arabia"'),
       ("MAR","المغرب","Morocco",'creators.affiliation:"Morocco"'),
       ("JOR","الأردن","Jordan",'creators.affiliation:"Jordan"'),
       ("TUR","تركيا","Türkiye",'(creators.affiliation:"Turkey" OR creators.affiliation:"Türkiye")'),
       ("ZAF","جنوب أفريقيا","South Africa",'creators.affiliation:"South Africa"'),
       ("ARE","الإمارات","United Arab Emirates",'(creators.affiliation:"United Arab Emirates" OR creators.affiliation:"UAE")'),
       ("TUN","تونس","Tunisia",'creators.affiliation:"Tunisia"')]
SERM = ["ALL","OPEN","DATASET","SOFTWARE","PUBLICATION"]
series = {m: {} for m in SERM}
glob = {"ALL": {}, "OPEN": {}}
totals = {}
inst = {}
samples = {}
bad = []
for k, v in RAW.items():
    p = k.split("|")
    m, c, y = p[0], p[1], p[2]
    if m in SERM:
        if not isinstance(v, int):
            bad.append(k); continue
        series[m].setdefault(c, {})[y] = v
    elif m == "GLOBAL":
        if isinstance(v, int): glob["ALL"][y] = v
        else: bad.append(k)
    elif m == "GLOBALOPEN":
        if isinstance(v, int): glob["OPEN"][y] = v
        else: bad.append(k)
    elif m in ("TOTAL", "TOTALOPEN", "IMAGE"):
        if isinstance(v, int):
            totals.setdefault(c, {})[{"TOTAL":"ALL","TOTALOPEN":"OPEN","IMAGE":"IMAGE"}[m]] = v
        else: bad.append(k)
    elif m == "INST":
        if isinstance(v, int): inst.setdefault(c, []).append({"q": y, "n": v})
        else: bad.append(k)
    elif m in ("SAMPLE_DL", "SAMPLE_NEW"):
        if isinstance(v, dict) and "list" in v:
            samples.setdefault(c, {})["dl" if m == "SAMPLE_DL" else "new"] = {"total": v["total"], "list": v["list"]}
        else: bad.append(k)
for m in series:
    for c in series[m]:
        series[m][c] = {str(y): n for y, n in sorted(series[m][c].items(), key=lambda kv: int(kv[0]))}
for c in inst:
    inst[c].sort(key=lambda x: -x["n"])
measures = [
 {"code":"ALL","ar":"كل السجلات","en":"All records","unit_ar":"سجل","unit_en":"records","dec":0,"filter":"",
  "query_ar":"انتماء المؤلف فيه اسم الدولة، أي سنة نشر.","query_en":"Creator affiliation contains the country name, any publication year."},
 {"code":"OPEN","ar":"سجلات مفتوحة الوصول","en":"Open-access records","unit_ar":"سجل","unit_en":"records","dec":0,"filter":" AND access_right:open",
  "query_ar":"نفس الفلتر + access_right:open.","query_en":"Same filter + access_right:open."},
 {"code":"CLOSED","ar":"سجلات غير مفتوحة","en":"Records not open","unit_ar":"سجل","unit_en":"records","dec":0,"filter":"derived: ALL − OPEN",
  "query_ar":"محسوب بالطرح: كل السجلات ناقص المفتوحة.","query_en":"Derived by subtraction: all records minus open."},
 {"code":"DATASET","ar":"مجموعات بيانات","en":"Datasets","unit_ar":"سجل","unit_en":"records","dec":0,"filter":" AND resource_type.type:dataset",
  "query_ar":"نفس الفلتر + resource_type.type:dataset، من 2013.","query_en":"Same filter + resource_type.type:dataset, from 2013."},
 {"code":"SOFTWARE","ar":"برمجيات","en":"Software","unit_ar":"سجل","unit_en":"records","dec":0,"filter":" AND resource_type.type:software",
  "query_ar":"نفس الفلتر + resource_type.type:software، من 2013.","query_en":"Same filter + resource_type.type:software, from 2013."},
 {"code":"PUBLICATION","ar":"منشورات","en":"Publications","unit_ar":"سجل","unit_en":"records","dec":0,"filter":" AND resource_type.type:publication",
  "query_ar":"نفس الفلتر + resource_type.type:publication، من 2013.","query_en":"Same filter + resource_type.type:publication, from 2013."},
 {"code":"OTHER","ar":"أنواع أخرى","en":"Other types","unit_ar":"سجل","unit_en":"records","dec":0,"filter":"derived: ALL − DATASET − SOFTWARE − PUBLICATION",
  "query_ar":"محسوب بالطرح من نفس السنة (صور، ملصقات، عروض، أنواع أخرى)، من 2013.","query_en":"Derived by subtraction for the same year (images, posters, presentations, other), from 2013."},
]
meta = {
 "app_ar":"مستودع زينودو","app_en":"Zenodo",
 "publisher_ar":"زينودو — مستودع البيانات والبرمجيات البحثية (CERN)","publisher_en":"Zenodo — research data and software repository (CERN)",
 "api":"https://zenodo.org/api/records","portal":"https://zenodo.org/",
 "licence_meta_ar":"CC0 — البيانات الوصفية قابلة لإعادة الاستخدام تحت تنازل CC0 (بند 7 في شروط الاستخدام).",
 "licence_meta_en":"CC0 — metadata may be freely reused under the CC0 waiver (clause 7 of the Terms of Use).",
 "licence_content_ar":"محتوى كل سجل بترخيصه اللي اختاره المودِع، وفيه رخص تمنع الاستخدام التجاري.",
 "licence_content_en":"Each record's content carries the licence its depositor chose; some licences forbid commercial use.",
 "terms_ar":"الوصول لكل المحتوى متاح للجميع لأغراض غير عسكرية فقط، والخدمة مقدمة «كما هي» بلا ضمان.",
 "terms_en":"Access to all content is open to all for non-military purposes only; the service is provided as-is with no warranty.",
 "terms_ref":"Zenodo Terms of Use v1.3, DOI 10.5281/zenodo.20446636 (read 2026-12-26)",
 "retrieved_utc": datetime.datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%SZ"),
 "span":[2005,2026],
 "n_queries": len(RAW),
 "example_q":'creators.affiliation:"Egypt" AND publication_date:[2024-01-01 TO 2024-12-31]',
 "example_sample_q":'creators.affiliation:"Egypt"',
 "countries":[{"code":c,"ar":a,"en":e,"query":q} for c,a,e,q in CTY],
 "measures": measures
}
snap = {"meta":meta,"series":series,"glob":glob,"totals":totals,"inst":inst,"samples":samples}
json.dump(snap, open('/tmp/h/snapshot.json','w'), ensure_ascii=False)
print("keys", len(RAW), "bad", len(bad), bad[:5])
print("EGY ALL years", len(series["ALL"]["EGY"]), "sum", sum(series["ALL"]["EGY"].values()))
print("samples", {c: list(samples[c].keys()) for c in samples})
print("size", len(json.dumps(snap, ensure_ascii=False)))
