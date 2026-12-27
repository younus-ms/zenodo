# مستودع زينودو — Zenodo

![لقطة من البرنامج / Screenshot](shots/overview-ar.png)

**أسئلة يجيبها:** أي مجال يهيمن على الإيداع؟ وهل المادة المفتوحة هي الغالب؟
**Questions it answers:** Which field dominates deposits, and is open material really the majority?

### تطبيق تحليل ومحاكاة من بيانات مستودع زينودو البحثي (CERN) — ملف HTML واحد يعمل بدون إنترنت

---

## بالعربي

### إيه ده؟
تطبيق واحد، ملف HTML واحد، بيفتح بالدبل كليك من غير إنترنت ومن غير تثبيت. جواه لقطة بيانات من **مستودع زينودو** (Zenodo) التابع لـ CERN: **8 دول** (مصر، السعودية، المغرب، الأردن، تركيا، جنوب أفريقيا، الإمارات، تونس)، **7 مقاييس**، من 2005 لآخر سنة في اللقطة، مع عيّنتين من 100 سجل لكل دولة.

**الملف:** `Zenodo-OpenData.html` (حوالي 350 كيلوبايت، البيانات مخزّنة جواه).

### الشاشات
| الشاشة | فيها إيه |
|---|---|
| نظرة عامة | آخر رقم لمصر في 6 مقاييس، 5 جمل محسوبة من الأرقام، رسم السجلات سنة بسنة، تكوين المادة، وجدول تغطية البيانات (أول سنة، آخر سنة، مجموع السجلات، سنوات بصفر) |
| السلاسل الزمنية | مقياس تختاره، دول تختارها، سنة بسنة، رسم + جدول + قائمة السنوات اللي فيها صفر |
| مقارنة الدول | نفس المقياس في الثماني دول بآخر سنة لكل دولة، أعمدة أفقية + جدول بالفرق عن الأعلى والأقل ونصيب كل دولة |
| محاكاة | **5 محاكيات**: النمو العام، اللحاق بالسعودية، نصيب الوصول المفتوح، التحميلات، والحصة من الثماني. كل واحدة بمعادلة ظاهرة، وعمود «مقاس» منفصل عن عمود «إسقاط»، وحساب عكسي حيث يكون للهدف معنى |
| التحليلات | **104 تحليلات مرقّمة** في 12 قسماً، كل واحد بأرقامه ومعادلته وافتراضه وخلاصته |
| المصادر والمنهج | المصدر، الترخيص بالحرف، نص كل استعلام، طريقة عد الدولة، الحدود، وتنزيل كل البيانات CSV |

### اللي مطلوب وموجود
- **ملف واحد يفتح بالدبل كليك ويعمل أوفلاين** — البيانات كلها مخزّنة جوه الملف، مفيش أي طلب شبكة وقت التشغيل.
- **عربي وإنجليزي** بزر تبديل، **مع لغة افتراضية قابلة للتحديد** بتتحفظ في المتصفح، واتجاه RTL كامل للعربي.
- **شرح مبسط** (مطوي، يفتح بكليك) على **كل شاشة وكل رسم وكل جدول وكل مقياس وكل تحليل**: بيقيس إيه، مثال من الحياة، من أين تأتي الأرقام، وليه يهم. الإنجليزي مكتوب كامل مش مختصر.
- **كل رقم بيسمّي مقياسه وسنته**، ومكتوب تحته اسم المقياس والسنة والناشر.
- **الصفر صفر حقيقي والناقص ناقص**: الاستعلام اللي بيرجّع صفر نتائج بيتسجل صفر، والخلية اللي مش موجودة أصلًا بتتسجل ناقصة — والبرنامج بيفرّق بينهم في صفحة المصادر وفي التحليل 51.
- **الإسقاطات مكتوب عليها «إسقاط»** والمعادلة ظاهرة، ومفيش أي رقم إسقاط منسوب لزينودو.
- **تصدير CSV** من كل شاشة.
- **مفيش ادعاء سببي** من تحرك رقمين مع بعض: التحليلات بتوصف وبتفرّق صريح بين الارتباط والسبب.

### التحليلات (104)
1. **الحجم والنمو (1–9):** من كام لكم، أكبر سنة وأضعف سنة، إجمالي اللقطة، الترتيب بين الثماني، مين كسب أكتر من 2013، وقت التضاعف، حصة مصر من كل زينودو، استقرار النمو، وسنة النص.
2. **نوع المادة (10–18):** تكوين المادة، نصيب المنشورات، نصيب مجموعات البيانات، نصيب البرمجيات، المواد القابلة لإعادة الاستخدام، تغير التكوين من 2013، أسرع نوع نمواً، مصر مقابل الوسيط، وسنين اللحاق.
3. **الوصول المفتوح (19–27):** كام سجل مفتوح، هل الانفتاح اتغير، الترتيب في الانفتاح، السجلات غير المفتوحة، مين بينمو أسرع، حركة كل الدول، لو مصر وصلت نسبة أعلى دولة، مصر مقابل كل زينودو، والحجم والانفتاح.
4. **المؤسسات (28–33):** أكبر المؤسسات المصرية، تركيز الحضور، أكبر مؤسسة في كل دولة، الست مؤسسات مقابل باقي البلد، مؤسسة مقابل مؤسسة، ونمو المؤسسات.
5. **الصدارة والوصول (34–42):** أعلى 10 سجلات تحميلاً، مجموع ومتوسط ووسيط التحميلات، الوصول بين الدول، تركيز التحميلات، التحميلات حسب النوع، عمر السجل والتحميلات، التراخيص، حجم الملفات، وأحدث 100 سجل، ومين بيودع.
6. **عبر المقاييس وإلى الأمام (43–54):** ملف مصر في كل مقياس، مصفوفة الحجم والنوع، إسقاط 2030، ثلاث سيناريوهات، سنين اللحاق بأكبر دولة، آخر 3 سنين، البيانات مقابل الورق، المفتوح بالأعداد، تدقيق السنين الصفرية، اللي البيانات مش بتقوله، وعشرة أرقام تلخص مصر.
7. **الفترات والانقطاعات (55–62):** عصرين متساويين في الطول، أكبر طفرة وأكبر هبوط بالنسبة، تقلّب النمو، الزخم (آخر 3 سنين مقابل اللي قبلهم)، الرجوع بعد الهبوط، أطول صعود متواصل، تفكيك قفزة آخر سنة على الأنواع، وأسرع 3 سنين.
8. **التركّز بين الثماني (63–70):** مؤشر هيرفندال وعدد الدول الفعلي، نصيب أكبر دولتين، معامل جيني بين الدول، نصيب مصر من المجموع، أكبر دولة مقابل أصغرها عبر السنين، الفجوة عن الوسيط، وأنصبة الثماني في ثلاث سنوات.
9. **الذيل الطويل في التحميلات (71–78):** جيني التحميلات، كام سجل بياخد نصها، أعلى سجل ونصيبه، تحميل لكل ملف، تحميل لكل ميجابايت، المتوسط مقابل الوسيط، عمر السجلات الأعلى تحميلاً، والتقاطع بين أحدث 100 وأعلى 100.
10. **شكل الإيداع (79–86):** ملفات لكل سجل، حجم السجل ونصيب الضخم، المساهمون في السجل، تراخيص العينة، دخول البرمجيات، الإيداع المتأخر (سجلات جديدة بتاريخ قديم)، نوع المادة في العينتين، والجديد مقابل القديم في التحميلات.
11. **تدقيق اللقطة (87–94):** الإجمالي مقابل مجموع السنوات، المفتوح مقابل الكل، الأنواع مقابل الإجمالي، الانقطاع العالمي 2019، النمو مع 2019 وبدونها، آخر سنة جزئية (كام يوم اتغطى)، الفراغات جوه السلاسل، وتغطية العينة.
12. **قراءات متقاطعة (95–104):** مصر مقابل السعودية، مصر مقابل المغرب، ترتيب البرمجيات، مجموعات البيانات مقابل المنشورات، الحجم مقابل الوصول، الانفتاح مقابل الوصول، أقوى مقياس لمصر، ثبات الترتيب بين المقاييس، مجموع الثماني، ومصر في عشر سنين.

### البيانات والمنهج
- **المصدر:** مستودع زينودو (CERN)، الواجهة البرمجية العامة `https://zenodo.org/api/records`.
- **ترخيص البيانات الوصفية:** CC0 — «Unless specified otherwise, Zenodo metadata may be freely reused under the CC0 waiver» (بند 7 في شروط الاستخدام v1.3، DOI 10.5281/zenodo.20446636).
- **ترخيص المحتوى:** كل سجل بترخيصه اللي اختاره المودِع، وفيه رخص بتمنع الاستخدام التجاري (زي CC BY-NC).
- **شرط الاستخدام:** الوصول لكل زينودو متاح للجميع **لأغراض غير عسكرية فقط**، والخدمة مقدمة «كما هي» بلا ضمان.
- **طريقة العد:** الدولة بتتحدد من نص الانتماء المؤسسي المكتوب، بفلتر واحد لكل دولة مكتوب بالحرف في صفحة المصادر.
- **الفراغات:** الصفر معناه «مفيش سجل مطابق»، والناقص معناه «مش موجود». مفيش أي ملء أو استيفاء.
- **حد الصفحة:** أقصى حجم صفحة في الواجهة البرمجية 25 سجلاً، فكل عيّنة من 100 سجل اتبنت من 4 صفحات بنفس الترتيب.
- **حد السرعة:** واجهة زينودو بتسمح بحوالي 30 طلباً في الدقيقة؛ اللقطة اتسحبت على دفعات بفاصل زمني، وكل الاستعلامات رجّعت 200 بدون أخطاء.

### التحقق
التحقق على مرحلتين:
1. **سكربت مستقل** (`verify.py`) بيعيد حساب **46 رقماً** من الملف الخام (`data/raw_counts.json`) بكود مشتركش مع التطبيق، وبعدين يقرا اللي الصفحة بتطبعه فعلاً في متصفح حقيقي (headless Chrome) ويقارن. النتيجة في `data/verification.json` — 46/46 مطابق، منها 16 رقماً من التحليلات الجديدة (55–104).
2. **اختبار ذاتي مدمج** (`?selftest=1`) بيلف على الشاشات الست في اللغتين، يفتح كل شرح، ويجرّب كل كنترول، ويبلّغ عن أي خطأ JavaScript. النتيجة: صفر أخطاء.

### الملفات
```
Zenodo-OpenData.html      التطبيق (افتحه بالدبل كليك)
screenshots/              12 صورة حقيقية من التطبيق (6 شاشات × عربي/إنجليزي)
build/shell.html          الهيكل والتنسيق
build/part1.js            المحرك (بيانات، لغة، رسوم)
build/part2.js            الشروح المبسطة وشرح المقاييس
build/part3.js            الهيكل والشاشات الأربع الأولى
build/ana1..ana6.js       التحليلات الأصلية (6 ملفات، 54 تحليلاً)
build/ana7..ana9.js       التحليلات المضافة (3 ملفات، 50 تحليلاً، 55–104)
build/sims.js             المحاكيات الأربع الإضافية وشروحها
build/part6.js            عرض التحليلات، المصادر، CSV، الاختبار الذاتي
build/build.py            تجميع الملف الواحد
build_snapshot.py         بناء اللقطة من المخرجات الخام
harvest.js                سكربت السحب من الواجهة البرمجية (748 استعلاماً)
data/raw_counts.json      المخرجات الخام من الواجهة البرمجية
data/snapshot.json        اللقطة المخزّنة (نفسها المدمجة في الملف)
data/verification.json    نتيجة التحقق المستقل
verify.py                 سكربت التحقق
shots.py                  سكربت الصور
README.md                 هذا الملف
LOG.md                    سجل المشروع
CODE-GUIDE.md             دليل الكود
```

### ملاحظات تشغيل
- يفتح في Chrome أو Edge أو Firefox حديث. مفيش أي تثبيت.
- الأرقام كلها إنجليزية (1234.5) في الاتنين عربي وإنجليزي عشان النقل لـExcel مايتلغبطش.
- زر «تنزيل CSV» بينزّل ملف بترميز UTF-8 بعلامة BOM عشان يفتح عربي صح في Excel.

---

## English

### What this is
One HTML file that opens with a double click, works fully offline, and holds a snapshot of **Zenodo**, CERN's research data and software repository: **8 countries** (Egypt, Saudi Arabia, Morocco, Jordan, Türkiye, South Africa, the UAE and Tunisia), **7 measures**, from 2005 to the last year in the snapshot, plus two 100-record samples per country.

**File:** `Zenodo-OpenData.html` (~350 KB, data embedded).

### Screens
| Screen | What it holds |
|---|---|
| Overview | Egypt's latest value on 6 measures, five sentences computed from the numbers, a year-by-year records chart, the material mix, and a coverage table (first year, last year, total records, zero years) |
| Series | Pick a measure and countries; every year with its number, chart + table + a named list of zero years |
| Country comparison | The same measure for the eight countries at each country's latest year; horizontal bars and a table with the gap to the top and bottom and each country's share |
| Simulation | Latest measured value + a growth rate you choose = a projection with the formula shown, plus the reverse: what rate reaches a target |
| Analyses | **54 numbered analyses** in six sections, each with its figures, formula, assumption and plain-language conclusion |
| Sources & method | Source, the licence verbatim, the text of every query, how a country is counted, the limits, and a full CSV export |

### What was asked for, and is here
- **One file, double-click, offline** — the data are stored inside the file; no network request at run time.
- **Arabic and English** with a switch, **a configurable default language** remembered by the browser, and full RTL for Arabic.
- **A collapsed “Plain explanation” block** on every screen, chart, table, measure and analysis: what it measures, an everyday analogy, where the numbers come from, why it matters. The English is written in full.
- **Every figure names its measure and year**; the measure, year and publisher sit under each number.
- **A zero is a real zero and a missing year is missing**: a query that returns no hits is recorded as zero, and a cell that does not exist is recorded as absent — the app separates the two on the sources screen and in analysis 51.
- **Projections are labelled as projections**, with the formula visible; no projected number is attributed to Zenodo.
- **CSV export** from every screen.
- **No causal claims** from co-movement: the analyses describe and separate correlation from cause explicitly.

### Analyses (54)
1. **Size and growth (1–9):** start to latest, strongest and weakest year, the snapshot total, rank among the eight, who gained most since 2013, doubling time, Egypt's share of all Zenodo, growth volatility, and the half-way year.
2. **What kind of material (10–18):** the mix, publication share, dataset share, software share, reusable material, how the mix moved since 2013, the fastest-growing type, Egypt against the median, and the years to close the gap.
3. **Open access (19–27):** how many records are open, whether openness moved, rank on openness, the non-open records, which grows faster, every country's move, matching the most open country, Egypt against all of Zenodo, and size against openness.
4. **Institutions (28–33):** Egypt's largest institutions, concentration, the largest institution per country, the six against the rest, institution against institution, and institutional growth.
5. **Reach and the top of the pile (34–42):** the ten most-downloaded records, total/mean/median downloads, reach across countries, concentration of downloads, downloads by type, age against downloads, licences, file sizes, the newest 100 records, and who deposits.
6. **Across measures and forward (43–54):** Egypt's profile, the size-versus-kind grid, a 2030 projection, three scenarios, years to catch the largest country, the last three years, data against paper, open in counts, the zero audit, what the data do not say, and ten numbers that summarise Egypt.

### Data and method
- **Source:** Zenodo (CERN), public REST API `https://zenodo.org/api/records`.
- **Metadata licence:** CC0 — “Unless specified otherwise, Zenodo metadata may be freely reused under the CC0 waiver” (clause 7 of Terms of Use v1.3, DOI 10.5281/zenodo.20446636).
- **Content licence:** each record carries the licence its depositor chose, and some licences forbid commercial use (CC BY-NC, for example).
- **Access condition:** access to all of Zenodo is open to all **for non-military purposes only**, and the service is provided “as-is” with no warranty.
- **Counting rule:** a country is determined from the written affiliation text, with one filter per country written verbatim on the sources screen.
- **Gaps:** a zero means “no matching record”, an absent cell means “not available”. Nothing is filled or imputed.
- **Page size:** the API caps a page at 25 records, so each 100-record sample was built from four pages in the same sort order.
- **Rate limit:** Zenodo's API allows about 30 requests a minute; the snapshot was harvested in paced batches and every query returned 200 with no errors.

### Verification
1. **An independent script** (`verify.py`) recomputes **30 figures** from the raw harvest file (`data/raw_counts.json`) with code that shares nothing with the app, then reads what the page actually prints in a real browser (headless Chrome) and compares. The result is in `data/verification.json` — 30 of 30 match.
2. **A built-in self-test** (`?selftest=1`) walks all six screens in both languages, opens every explanation, exercises every control, and reports any JavaScript error. Result: zero errors.

### Files
```
Zenodo-OpenData.html      the app (double-click to open)
screenshots/              12 real screenshots (6 screens × Arabic/English)
build/shell.html          shell and styles
build/part1.js            engine (data, language, charts)
build/part2.js            plain explanations and the measure explanations
build/part3.js            shell and the first four screens
build/ana1..ana6.js       the analyses (six files, 54 analyses)
build/part6.js            analysis rendering, sources, CSV, self-test
build/build.py            single-file build
build_snapshot.py         snapshot builder from the raw harvest
harvest.js                the API harvest script (748 queries)
data/raw_counts.json      the raw API output
data/snapshot.json        stored snapshot (the same one embedded in the app)
data/verification.json    independent verification result
verify.py                 verification script
shots.py                  screenshot script
README.md                 this file
LOG.md                    project log
CODE-GUIDE.md             code guide
```

### Running notes
- Opens in a current Chrome, Edge or Firefox. No installation.
- Numbers use Latin digits (1234.5) in both languages so they paste into Excel cleanly.
- “Download CSV” writes UTF-8 with a BOM so Arabic opens correctly in Excel.

## لينكس / Linux

```bash
bash run.sh
# ثم افتح http://localhost:8000/Zenodo-OpenData.html في المتصفح
```

نفس الخطوات من شِل: السكربت يبدأ سيرفر محلي على المنفذ 8000 (غيّره بـ `PORT=9000 bash run.sh`).

```bash
bash run.sh
# then open http://localhost:8000/Zenodo-OpenData.html in the browser
```

The same steps from a shell: the script starts a local server on port 8000 (change it with `PORT=9000 bash run.sh`).
