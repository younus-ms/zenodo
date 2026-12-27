/* ============================================================================
   Part 2: plain explanations (every screen, chart, table, control, method)
   ========================================================================== */
var EX = {
 "screen:overview": {
  what: ["الصفحة دي بتعرض آخر رقم منشور في زينودو لكل مقياس من مقاييس المشروع، لمصر، في كروت واضحة، وتحتها جدول بيقول كل مقياس بيغطي أي سنين وكام سنة فيها صفر حقيقي.",
         "This screen shows the latest Zenodo figure for each of the project's measures for Egypt, in clear cards, followed by a table saying which years each measure covers and how many years hold a real zero."],
  ana: ["زي لوحة عدادات في مستودع: كل عداد له اسم ووحدة، وتحت كل عداد ورقة بتقول الرقم ده اتسحب منين وامتى. مش رقم مبهم في نص الصفحة.",
        "Like the gauge panel of a warehouse: every gauge has a name and a unit, and under each one a label saying where the reading came from and when. Not a mysterious number in the middle of the page."],
  where: ["كل الأرقام من واجهة زينودو البرمجية، ومكتوب تحت كل كارت اسم المقياس والسنة وطريقة العد. تاريخ سحب اللقطة مكتوب في صفحة المصادر.",
          "Every number comes from Zenodo's API, and each card names the measure, the year and the counting rule. The download date is on the sources screen."],
  why: ["عشان تاخد صورة سريعة عن حضور مصر في مستودع أبحاث عالمي في نص دقيقة، وتقدر تتأكد من أي رقم بنفسك من صفحة المصادر.",
        "So you get a quick picture of Egypt's presence in a global research repository in half a minute, and can still check any number yourself from the sources screen."]
 },
 "screen:series": {
  what: ["الصفحة دي بتعرض المقياس اللي تختاره سنة بسنة، لأي مجموعة من الدول تحددها. الرسم بيوضح الشكل، والجدول بيعرض كل سنة برقمها.",
         "This screen shows the measure you pick year by year, for any set of countries you choose. The chart shows the shape; the table shows every year with its number."],
  ana: ["زي كشف حساب: الرسم بيوريك الاتجاه، والجدول بيوريك كل حركة بتاريخها. الاتنين من نفس البيانات.",
        "Like a bank statement: the chart shows the trend, the table shows every entry with its date. Both come from the same data."],
  where: ["من واجهة زينودو مباشرة بلا أي تعديل. السنة اللي فيها صفر مكتوبة صفر لأنها عدد سجلات فعلاً صفر، مش لأن الرقم ناقص.",
          "Straight from Zenodo's API with no adjustment. A year showing zero really has zero matching records; it is not a missing number."],
  why: ["الاتجاه أهم من رقم سنة واحدة. الرسم بيوريك هل الحضور بيكبر بسرعة ولا واقف، والجدول بيديك الرقم اللي تنقله أو تحسب بيه.",
        "The trend matters more than a single year. The chart shows whether the presence is growing fast or flat, and the table gives the number to quote or compute with."]
 },
 "screen:compare": {
  what: ["نفس المقياس في الدول جانب بعض، بآخر سنة متاحة لكل دولة. الرسم أفقى عشان الأسماء تتقرأ، والجدول تحته فيه الرقم وسنته.",
         "The same measure for all countries side by side, using each country's latest available year. The chart is horizontal so the names are readable; the table below gives the value and its year."],
  ana: ["زي ما تحط عربيات على ميزان واحد، كل واحدة بآخر قراءة عندها، وتكتب جنب كل قراءة تاريخ القياس.",
        "Like putting several cars on one scale, each with its most recent reading, and writing the date next to each reading."],
  where: ["من زينودو، مقياس واحد لكل الدول. سنة كل دولة مكتوبة جنب رقمها لأن السنوات مش واحدة دايماً.",
          "Zenodo, one measure for all countries. Each country's year is written next to its value because the years are not always the same."],
  why: ["عشان تعرف موقع مصر الحقيقي بالنسبة لدول شبهها، بدل ما تشوف رقمها لوحده من غير مرجع.",
        "So you can see where Egypt really stands next to comparable countries, instead of reading its number with no reference point."]
 },
 "screen:simulate": {
  what: ["القسم ده بياخد آخر رقم مقاس ويطبّق عليه معدل تغيير تختاره أنت، لسنين جاية. مش بيانات: ده حساب ظاهر بالمعادلة، ومكتوب عليه «إسقاط» في كل مكان.",
         "This section takes the latest measured value and applies a rate of change you choose, forward in time. It is not data: it is arithmetic with the formula shown, and it is labelled a projection everywhere."],
  ana: ["زي ما تحسب ميعاد وصولك لو مشيت بنفس السرعة الحالية: الرقم مفيد للتخطيط، لكنه مش وعد — لو السرعة اتغيرت، الوصول يتغير.",
        "Like working out your arrival time if you keep your current speed: useful for planning, but not a promise. If the speed changes, the arrival time changes."],
  where: ["نقطة البداية رقم حقيقي من زينودو (مقياس وسنة مكتوبين). باقي الأرقام حساب البرنامج من المعدل اللي اخترته، ومفيش أي رقم منها منشور من زينودو.",
          "The starting point is a real Zenodo number (measure and year named). Every later number is this app's arithmetic from the rate you chose; none of them is published by Zenodo."],
  why: ["عشان تشوف أثر معدل معين: لو النمو استمر بنفس السرعة، فين نكون بعد عشر سنين؟ ولو ابطأ، إيه الفرق؟",
        "So you can see what a given rate does: if growth continues at the same speed, where do we land in ten years, and what changes if it slows?"]
 },
 "screen:analyses": {
  what: ["الصفحة دي فيها التحليلات المرقّمة: كل واحد بيحسب أرقامه من البيانات المخزّنة، ويكتب المعادلة والافتراض والخلاصة بالكلام العادي.",
         "This screen holds the numbered analyses: each one computes its figures from the stored data and writes the formula, the assumption and a plain-language conclusion."],
  ana: ["زي تقرير طبيب: قياس، ثم شرح إزاي اتقاس، ثم جملة واحدة معناها إيه. مش جدول أرقام من غير تفسير.",
        "Like a doctor's note: a measurement, then how it was measured, then one sentence on what it means. Not a table of numbers with no reading."],
  where: ["من نفس اللقطة المخزّنة من زينودو. كل تحليل بيسمّي المقياس والسنة جوه أرقامه.",
          "From the same stored Zenodo snapshot. Every analysis names the measure and the year inside its own figures."],
  why: ["عشان تعرف مش بس الرقم، لكن إيه اللي بيقوله وإيه اللي مايقولهوش. التحليل بيقف عند الوصف، ومابيدّعيش سبب.",
        "So you get not just the number but what it does and does not say. The analyses stop at description and do not claim causes."]
 },
 "screen:sources": {
  what: ["الصفحة دي بتقول المصدر بالظبط: مين نشر البيانات، بأي ترخيص، إزاي البرنامج سحبها، وإيه حدودها.",
         "This screen states the source exactly: who published the data, under which licence, how the app downloaded it, and what its limits are."],
  ana: ["زي الملصق على علبة دواء: المادة، الجرعة، والتحذيرات. لو مش عارف المصدر، مش تقدر تعتمد على الرقم.",
        "Like the label on a medicine box: the ingredient, the dose, and the warnings. Without the source, you cannot rely on the number."],
  where: ["فيها نص كل استعلام كما اتبعت للواجهة البرمجية، والرابط، وتاريخ السحب.",
          "It shows the text of every query as sent to the API, the link, and the download date."],
  why: ["عشان أي حد يقدر يعيد نفس الأرقام بنفسه، ويعرف إيه اللي البرنامج ماعندهوش إجابة عليه.",
        "So anyone can reproduce the same numbers, and know what this app does not answer."]
 },
 "chart:overview-trend": {
  what: ["خط واحد لمصر: عدد السجلات المنشورة في كل سنة، من 2005 لآخر سنة في اللقطة.",
         "One line for Egypt: the number of records published in each year, from 2005 to the last year in the snapshot."],
  ana: ["زي ما ترسم عدد الطلبات اللي وصلت المخزن كل شهر: النقطة بتاعة كل سنة، والخط بينهم بيوضح إذا كان النمو سريع ولا واقف.",
        "Like plotting how many orders arrived at a warehouse each month: one point per year, and the line shows whether growth is fast or flat."],
  where: ["عدد السجلات اللي فيها مؤلف واحد على الأقل بانتماء مؤسسي فيه كلمة «Egypt»، سنة بسنة، من واجهة زينودو.",
          "The number of records with at least one creator whose affiliation mentions “Egypt”, year by year, from Zenodo's API."],
  why: ["أقصر مؤشر يلخص حضور البلد في المستودع، ومقارنته بالسنة اللي قبلها بتقول هل النمو مستمر ولا اتوقف.",
        "The shortest summary of a country's presence in the repository; comparing each year to the one before says whether growth continues or has stalled."]
 },
 "chart:series": {
  what: ["خط لكل دولة مختارة، سنة بسنة.",
         "One line per selected country, year by year."],
  ana: ["زي صورة لكل عربية على حدة على نفس المحور: بتشوف مين سبق ومين لسه في النص.",
        "Like plotting each car on the same axis: you see who is ahead and who is still in the middle."],
  where: ["البيانات المخزّنة من زينودو. الصفر معناه «مفيش سجل مطابق في السنة دي»، مش معناه «الرقم مش معروف».",
          "The stored Zenodo data. A zero means “no matching record that year”, not “the number is unknown”."],
  why: ["عشان تشوف الفرق في الحجم والسرعة بين الدول في نظرة واحدة، بدل ما تقرا أرقام متفرقة.",
        "So you see the difference in size and speed between countries at a glance, instead of reading scattered numbers."]
 },
 "chart:compare": {
  what: ["أعمدة أفقية: طول العمود هو قيمة المقياس، وكل عمود مكتوب جنبه الرقم وسنته.",
         "Horizontal bars: the bar length is the measure's value, and each bar is labelled with its number and year."],
  ana: ["زي ما تصفّ مساطر جنب بعض على حيطة واحدة، كل واحدة بعلامة عند آخر قياس ليها.",
        "Like lining several rulers up on one wall, each with a mark at its most recent measurement."],
  where: ["زينودو، آخر سنة متاحة لكل دولة على حدة.",
          "Zenodo, each country's own latest available year."],
  why: ["المقارنة البصرية أسرع من جدول، بشرط إنك تفضل شايف سنة كل عمود.",
        "Visual comparison is faster than a table, provided you keep seeing each bar's year."]
 },
 "chart:sim": {
  what: ["الجزء المتصل هو التاريخ المقاس، والجزء المتقطع هو الإسقاط المحسوب من المعدل اللي اخترته.",
         "The solid part is measured history; the dashed part is the projection computed from the rate you chose."],
  ana: ["زي خط الرسم على الأرض: الجزء اللي اتخط فعلاً بلون، والجزء اللي متوقع تكملة بخط متقطع — لو المشية اتغيرت، التكملة تتغير.",
        "Like a line drawn on the floor: the part already walked is solid, the expected continuation is dashed. If the pace changes, the continuation changes."],
  where: ["نقطة البداية رقم منشور من زينودو؛ كل ما بعدها حساب البرنامج.",
          "The starting point is a published Zenodo number; everything after it is this app's arithmetic."],
  why: ["عشان تفرّق بالعين بين اللي اتقاس واللي اتوقع، من غير ما تحتاج تقرا الأرقام.",
        "So your eye separates what was measured from what was projected without reading the numbers."]
 },
 "chart:types": {
  what: ["أعمدة لكل نوع مادة: مجموعات بيانات، برمجيات، منشورات، وأنواع أخرى، في سنة واحدة تختارها.",
         "One bar per material type: datasets, software, publications and other types, in a single year you choose."],
  ana: ["زي ما تفصل محتويات المخزن على رفوف: الرفوف بتقول إيه نوع الشغل اللي بيتخزن، مش كام واحد بس.",
        "Like sorting a warehouse onto shelves: the shelves say what kind of work is stored, not only how much."],
  where: ["زينودو، فلتر نوع المادة في نفس السنة، لنفس مجموعة السجلات.",
          "Zenodo, the resource-type filter in the same year, over the same set of records."],
  why: ["النوع بيفرق: مجموعة بيانات أو برنامج حاجة يستخدمها غيرك، والورقة البحثية حاجة تتقرا. الخلط بينهم بيخفي الفرق.",
        "The type matters: a dataset or a program is something others reuse, a paper is something they read. Mixing them hides the difference."]
 },
 "table:coverage": {
  what: ["جدول بيقول لكل مقياس: أول سنة، آخر سنة، عدد السنوات اللي فيها رقم، وعدد السنوات اللي فيها صفر.",
         "A table that says, for each measure: the first year, the last year, how many years carry a number, and how many years are a real zero."],
  ana: ["زي كشف حضور: مش بس درجات، لكن كام حصة اتسجلت وكام حصة فاضية.",
        "Like an attendance sheet: not only the marks, but how many sessions were recorded and how many are blank."],
  where: ["محسوب من اللقطة المخزّنة نفسها، مقياس بمقياس، لمصر.",
          "Computed from the stored snapshot itself, measure by measure, for Egypt."],
  why: ["عشان تعرف قبل ما تبني على مقياس: بياناته كاملة ولا فيها سنين صفر؟",
        "So you know before relying on a measure whether its data is complete or has zero years."]
 },
 "table:series": {
  what: ["كل صف سنة، وكل عمود دولة، والخلية فيها الرقم أو «—» لو السنة خارج مدى المقياس.",
         "Each row is a year, each column a country, and each cell holds the number or a dash when the year is outside the measure's range."],
  ana: ["زي جدول مباريات: التقاطع بين الفريق والسنة بيقول النتيجة.",
        "Like a fixture table: the crossing of team and year gives the result."],
  where: ["اللقطة المخزّنة من زينودو بلا تعديل.",
          "The stored Zenodo snapshot, unmodified."],
  why: ["عشان تنقل رقم محدد بدقته، وتعرف إذا كانت السنة اللي بتتكلم عنها موجودة أصلاً.",
        "So you can quote a specific number precisely, and know whether the year you are talking about exists at all."]
 },
 "table:compare": {
  what: ["لكل دولة: القيمة، السنة، والفرق عن أعلى دولة وعن أقل دولة في نفس المقياس.",
         "For each country: the value, the year, and the gap to the highest and lowest country on the same measure."],
  ana: ["زي ترتيب في مسابقة مع توضيح إن كل متسابق جرى في يوم مختلف.",
        "Like a race ranking that notes each runner ran on a different day."],
  where: ["زينودو، وكل رقم بسنتنه.",
          "Zenodo, and every number with its year."],
  why: ["عشان المقارنة تبقى عادلة وواضحة: مين أعلى، بكم، وسنة كام.",
        "So the comparison is fair and clear: who is higher, by how much, and in which year."]
 },
 "table:inst": {
  what: ["جدول بأكبر المؤسسات في كل دولة، وعدد السجلات اللي فيها انتماء لهذه المؤسسة بالاسم.",
         "A table of the largest institutions in each country, with the number of records carrying an affiliation to that institution by name."],
  ana: ["زي ما تعد الأوراق اللي عليها ختم كل جامعة: الرقم بيقول مين بيودع أكتر، مش مين بيعمل بحث أحسن.",
        "Like counting papers stamped by each university: the number says who deposits most, not who does better research."],
  where: ["استعلام بالاسم الرسمي للمؤسسة في خانة الانتماء، لكل مؤسسة على حدة.",
          "One query per institution using its official name in the affiliation field."],
  why: ["عشان تعرف مين الحاضر الفعلي في المستودع: مؤسسة واحدة ممكن تكون نص الحضور، وده بيفرق في أي قراءة للرقم الكلي.",
        "So you know who is actually present: one institution can be half the total, which changes how you read the country figure."]
 },
 "table:samples": {
  what: ["جداول مبنية على عيّنة محددة: أعلى 100 سجل تحميلاً، وأحدث 100 سجل، لكل دولة. مش كل السجلات.",
         "Tables built on a defined sample: the 100 most-downloaded records and the 100 most recent records for each country. Not all records."],
  ana: ["زي ما تاخد أول صف في الطابور وتقول عنه إنه الأسرع: صح لو قلت «أول الصف»، غلط لو قلت «كل الطابور».",
        "Like taking the front of a queue and calling it the fastest: true if you say “the front of the queue”, wrong if you say “the whole queue”."],
  where: ["زينودو بترتيب «الأكثر تحميلاً» و«الأحدث»، أول 100 سجل في كل ترتيب.",
          "Zenodo sorted by most-downloaded and most-recent, first 100 records in each order."],
  why: ["بعض الحاجات مالهاش إحصاء كلي في الواجهة البرمجية (زي الترخيص وحجم الملف)، فبتتقاس على عيّنة، ولازم تتقرا كعيّنة.",
        "Some things have no total in the API (such as licence and file size), so they are measured on a sample and must be read as one."]
 },
 "ctl:lang": {
  what: ["زرار بيغيّر لغة العرض بين العربي والإنجليزي، والقائمة اللي جنبه بتحدد اللغة اللي البرنامج يفتح بيها في المرة الجاية.",
         "A button that switches the display language between Arabic and English, and the list beside it sets the language the app opens with next time."],
  ana: ["زي ما تختار لغة القائمة في التلفزيون: التغيير فوري، والاختيار بيفضل محفوظ.",
        "Like choosing the menu language on a TV: the change is instant and the choice is remembered."],
  where: ["إعداد محلي على جهازك، محفوظ في المتصفح، ومش بيتبعت لأي مكان.",
          "A local setting on your device, stored by the browser, not sent anywhere."],
  why: ["عشان تفتح البرنامج باللغة اللي تريحك، وتغيّرها في أي لحظة من غير ما تفقد مكانك.",
        "So you can open the app in the language you prefer and switch at any moment without losing your place."]
 },
 "ctl:measure": {
  what: ["قائمة فيها المقاييس المتاحة: كل السجلات، المفتوح، المغلق، مجموعات البيانات، البرمجيات، المنشورات، وأنواع أخرى.",
         "A list of the available measures: all records, open, closed, datasets, software, publications and other types."],
  ana: ["زي اختيار القناة: كل قناة محتوى مختلف، لكن نفس الشاشة.",
        "Like changing the channel: different content, same screen."],
  where: ["أسماء المقاييس من البرنامج، وكل مقياس مربوط بفلتر استعلام مكتوب في صفحة المصادر.",
          "The measure names come from this app, and each one is tied to a query filter written on the sources screen."],
  why: ["عشان تتنقل بين المقاييس بسرعة وتقارن بينهم على نفس الشكل.",
        "So you can move between measures quickly and compare them in the same layout."]
 },
 "ctl:countries": {
  what: ["أزرار بتضيف أو تشيل دولة من الرسم والجدول. مصر موجودة دايماً كمرجع.",
         "Buttons that add or remove a country from the chart and table. Egypt is always included as the reference."],
  ana: ["زي ما تختار مين يقف في الصورة: كل ما قللت الناس، الصورة بقت أوضح.",
        "Like choosing who stands in the photo: the fewer people, the clearer the picture."],
  where: ["قائمة الدول جزء من البرنامج؛ البيانات لكل دولة من زينودو.",
          "The country list is part of the app; each country's data comes from Zenodo."],
  why: ["عشان ماتزحمش الرسم بخطوط كتير لما تكون مهتم بدولتين.",
        "So you are not crowding the chart with many lines when you care about two."]
 },
 "ctl:export": {
  what: ["زرار بيحمّل البيانات اللي على الشاشة كملف CSV يفتح في Excel، بكل رقم وسنته.",
         "A button that downloads the data on screen as a CSV file that opens in Excel, with every number and its year."],
  ana: ["زي ما تصوّر الصفحة، لكن بدل صورة بتاخد الجدول نفسه قابل للتعديل.",
        "Like taking a photo of the page, except you get the table itself, editable."],
  where: ["من نفس اللقطة المخزّنة، بدون أي تعديل. الملف بيتنزل على جهازك.",
          "From the same stored snapshot, unadjusted. The file downloads to your device."],
  why: ["عشان تكمل شغلك في Excel أو تبعت الأرقام لحد يتحقق منها.",
        "So you can continue in Excel or send the numbers to someone to check."]
 },
 "method:source": {
  what: ["المصدر هو مستودع زينودو، وواجهته البرمجية العامة المفتوحة (Zenodo REST API).",
         "The source is the Zenodo repository and its open public REST API."],
  ana: ["زي ما تاخد الماء من الحنفية الرئيسية بدل ما تشتريه في زجاجات: نفس الماء، وأقرب للمصدر.",
        "Like taking water from the mains instead of buying bottles: same water, closer to the source."],
  where: ["الرابط الكامل لكل طلب مكتوب في صفحة المصادر، وتاريخ السحب محفوظ داخل الملف.",
          "The full link for every request is written on the sources screen, and the download date is stored inside the file."],
  why: ["عشان أي حد يعيد نفس الأرقام بنفسه في أي وقت.",
        "So anyone can reproduce the same numbers at any time."]
 },
 "method:licence": {
  what: ["ترخيص كل سجل على زينودو بيحدده اللي أودع السجل: فيه رخص مفتوحة زي CC BY و CC0، ورخص بتمنع الاستخدام التجاري، وسجلات مقفولة مش متاحة للتحميل أصلاً.",
         "Each record's licence on Zenodo is set by the depositor: open licences such as CC BY and CC0, licences that forbid commercial use, and closed records that cannot be downloaded at all."],
  ana: ["زي ما تاخد كتاب من مكتبة: بعضه مسموح تصوره وتستخدمه، وبعضه للقراءة في القاعة بس، وده مكتوب على الكتاب نفسه.",
        "Like borrowing a book from a library: some you may copy and use, some are for reading in the room only, and that is written on the book itself."],
  where: ["خانة الترخيص في بيانات كل سجل كما يسجلها المودِع، مش قاعدة عامة من زينودو.",
          "The licence field in each record's own metadata as the depositor set it, not a general rule from Zenodo."],
  why: ["عشان ماتفترضش إن «مفتوح» معناه «استخدمه في أي حاجة». السجل ممكن يكون متاح للقراءة وممنوع تجارياً في نفس الوقت.",
        "So you do not assume “open” means “use it for anything”. A record can be readable and non-commercial at the same time."]
 },
 "method:query": {
  what: ["كل رقم في البرنامج جه من استعلام واحد على واجهة زينودو، ونص الاستعلام مكتوب في صفحة المصادر زي ما اتبعت بالحرف.",
         "Every number in the app came from a single query to Zenodo's API, and the query text is written on the sources screen exactly as sent."],
  ana: ["زي فاتورة مفصّلة: كل بند مكتوب، تقدر ترجع له وتشوف منين جالك.",
        "Like an itemised invoice: every line is written, and you can go back and see where it came from."],
  where: ["الاستعلامات كلها من نوع «اقرأ فقط»: مفيش أي كتابة أو تعديل في زينودو.",
          "All queries are read-only: nothing is written or changed on Zenodo."],
  why: ["عشان الرقم يبقى قابل لإعادة الإنتاج: نفس الاستعلام بيرجّع نفس النتيجة (أو أحدث منها).",
        "So the number is reproducible: the same query returns the same result, or a newer one."]
 },
 "method:affiliation": {
  what: ["الدولة بتتحدد من خانة الانتماء المؤسسي للمؤلفين، يعني النص اللي المودِع كتبه بنفسه جنب اسمه.",
         "A country is determined from the creators' affiliation field, meaning the text the depositor wrote next to their name."],
  ana: ["زي ما تعرف بلد واحد في فندق من العنوان اللي كتبه في الدفتر: مش دقيق 100%، لكنه أفضل شي متاح من غير ما تسأله.",
        "Like telling where a guest is from by the address they wrote in the hotel register: not 100% exact, but the best available without asking them."],
  where: ["مطابقة نصية: أي انتماء فيه كلمة الدولة أو اسمها الصفي، زي «Egypt» و«Egyptian».",
          "Text matching: any affiliation containing the country's name or its adjectival form, such as “Egypt” and “Egyptian”."],
  why: ["لازم تعرف طريقة العد عشان تعرف حدودها: سجل من غير انتماء مكتوب مش بيتعد، ومؤسسة مكتوبة باسم مختلف ممكن تتوه.",
        "You need the counting rule to know its limits: a record with no written affiliation is not counted, and an institution written differently can be missed."]
 },
 "method:limits": {
  what: ["حدود الاستخدام: العد بالانتماء المكتوب، والسجلات المقفولة بياناتها الوصفية بس، والعيّنات محدودة بـ100 سجل.",
         "The limits: counting is by written affiliation, closed records expose metadata only, and samples are capped at 100 records."],
  ana: ["زي خريطة الطريق: بتوصلك، لكنها مش صورة فضائية لكل حجر.",
        "Like a road map: it gets you there, but it is not a satellite photo of every stone."],
  where: ["كل مقياس مكتوب جنبه فلتره، وكل عيّنة مكتوب جنبها حجمها وترتيبها.",
          "Each measure is listed with its filter, and each sample with its size and sort order."],
  why: ["عشان ماتبنيش قرار كبير على رقم عيّنة كأنه إحصاء كامل، وتعرف الفرق بين «اتقاس على الكل» و«اتقاس على عيّنة».",
        "So you do not build a big decision on a sample figure as if it were a complete count, and you know the difference between measured on everything and measured on a sample."]
 },
 "method:formula": {
  what: ["كل معادلة مستخدمة مكتوبة نصاً تحت التحليل اللي بيستخدمها، بنفس الرموز.",
         "Every formula used is written out under the analysis that uses it, with the same symbols."],
  ana: ["زي وصفة طبخ مكتوبة: تقدر تعيدها بنفسك وتشوف النتيجة.",
        "Like a written recipe: you can repeat it yourself and see the result."],
  where: ["المعادلات مكتوبة في البرنامج، وبتشتغل على الأرقام المخزّنة فقط.",
          "The formulas live in the app and operate only on the stored numbers."],
  why: ["عشان ماتكونش مضطر تثق في رقم من غير ما تعرف إزاي اتولد.",
        "So you never have to trust a number without knowing how it was produced."]
 }
};

/* ---------- per-measure explanations ---------- */
var INDEX = {};

INDEX.ALL = {
 what: ["عدد السجلات اللي على زينودو وفيها مؤلف واحد على الأقل انتماؤه المؤسسي مكتوب فيه اسم البلد. السجل ممكن يكون مجموعة بيانات أو برنامج أو ورقة أو صورة أو ملصق.",
        "The number of Zenodo records with at least one creator whose written affiliation names the country. A record can be a dataset, a program, a paper, an image or a poster."],
 ana: ["زي ما تعد الكراتين اللي على رف المخزن اللي مكتوب عليها اسم بلد: بتعد الحضور، مش الوزن ولا القيمة.",
       "Like counting the boxes on a warehouse shelf labelled with a country: you count presence, not weight or value."],
 where: ["واجهة زينودو، استعلام على خانة الانتماء، سنة بسنة من 2005 لآخر سنة في اللقطة. السجل بيتعد مرة واحدة في سنة نشره.",
         "Zenodo's API, a query on the affiliation field, year by year from 2005 to the last year in the snapshot. Each record counts once, in its publication year."],
 why: ["ده الرقم الأساسي اللي كل المقاييس التانية بتتقاس عليه. لو مش عارف حجم الحضور، أي نسبة بعده مش هتفيدك.",
       "This is the base figure every other measure is read against. Without knowing the size of the presence, any share after it is unhelpful."]
};
INDEX.OPEN = {
 what: ["عدد السجلات اللي المودِع خلاها متاحة للتحميل للجميع (access_right = open).",
        "The number of records the depositor made downloadable to everyone (access_right = open)."],
 ana: ["زي باب محل مفتوح: تقدر تدخل وتاخد اللي محتاجه من غير ما تسأل حد.",
       "Like an open shop door: you can walk in and take what you need without asking anyone."],
 where: ["خانة حالة الوصول في بيانات كل سجل كما يسجلها المودِع، لا أكثر.",
         "The access field in each record's metadata as the depositor set it, nothing more."],
 why: ["الوصول المفتوح هو الفرق بين بحث يتقرا وبحث يتخزن. النسبة بتقول كام من الحضور فعلاً متاح لغيره.",
       "Open access is the difference between research that is read and research that is stored. The share says how much of the presence others can actually use."]
};
INDEX.CLOSED = {
 what: ["عدد السجلات اللي مش مفتوحة، محسوب بالطرح: كل السجلات ناقص المفتوحة. بيشمل المقفول والمقيّد.",
        "The number of records that are not open, computed by subtraction: all records minus open ones. It covers closed and restricted records."],
 ana: ["زي الأدراج المقفولة في نفس المكتبة: موجودة، لكن محتاج إذن أو مفتاح.",
       "Like the locked drawers in the same library: they exist, but you need permission or a key."],
 where: ["حساب من رقمين منشورين من نفس المصدر، ومفيش أي تقدير.",
         "Arithmetic from two published figures from the same source, with no estimation."],
 why: ["عشان تعرف كام من الحضور موجود بالاسم بس من غير ما حد يقدر يستخدم المحتوى.",
       "So you know how much of the presence exists in name only, with nobody able to use the content."]
};
INDEX.DATASET = {
 what: ["عدد السجلات المصنفة «مجموعة بيانات» — جداول وقياسات وملفات خام يستخدمها غير المؤلف.",
        "The number of records classified as a dataset — tables, measurements and raw files that others can reuse."],
 ana: ["زي ما تفرّق بين وصفة مطبوخة وطبق جاهز: مجموعة البيانات هي المكوّنات اللي حد تاني يطبخ بيها.",
       "Like the difference between a printed recipe and a ready meal: a dataset is the ingredients someone else can cook with."],
 where: ["فلتر نوع المادة في واجهة زينودو، لنفس مجموعة السجلات، من 2013 (سنة تشغيل زينودو) لآخر سنة.",
         "The resource-type filter in Zenodo's API over the same set of records, from 2013 (when Zenodo started) to the last year."],
 why: ["مجموعات البيانات هي الجزء اللي بيتبني عليه شغل تاني. لو نصيبها صغير، معناها إن الحضور أقرب للنشر منه لإعادة الاستخدام.",
       "Datasets are the part other work is built on. A small share means the presence is closer to publishing than to reuse."]
};
INDEX.SOFTWARE = {
 what: ["عدد السجلات المصنفة «برمجيات» — كود وأدوات بإصدار ورقم نسخة.",
        "The number of records classified as software — code and tools with a version and a release."],
 ana: ["زي ما تعد العددات في ورشة: مش المنتج النهائي، لكن من غيرها مفيش حاجة بتتعمل.",
       "Like counting the tools in a workshop: not the finished product, but nothing gets made without them."],
 where: ["فلتر نوع المادة = software في واجهة زينودو، من 2013 لآخر سنة.",
         "The resource-type filter = software in Zenodo's API, from 2013 to the last year."],
 why: ["البرمجيات هي اللي بتحول البحث لاستخدام متكرر. نسبتها الصغيرة بتقول إن الحضور لسه ورق أكتر منه أدوات.",
       "Software is what turns research into repeated use. A small share says the presence is still paper more than tools."]
};
INDEX.PUBLICATION = {
 what: ["عدد السجلات المصنفة «منشور» — مقالات وبريبرنتات وتقارير.",
        "The number of records classified as a publication — articles, preprints and reports."],
 ana: ["زي ما تعد الأوراق في ملف: كل ورقة شغل مكتوب، وبتتقرا أكتر بكتير من إنها تتستخدم.",
       "Like counting the papers in a file: each one is written work, and it gets read far more than it gets used."],
 where: ["فلتر نوع المادة = publication في واجهة زينودو، من 2013 لآخر سنة.",
         "The resource-type filter = publication in Zenodo's API, from 2013 to the last year."],
 why: ["النسبة العالية للمنشورات بتقول إن المستودع بيتستخدم كأرشيف ورق، وده مش عيب — لكنه بيغيّر معنى كلمة «مفتوح».",
       "A high publication share says the repository is being used as a paper archive. That is not a fault, but it changes what “open” means here."]
};
INDEX.OTHER = {
 what: ["كل الأنواع التانية، محسوبة بالطرح: كل السجلات ناقص مجموعات البيانات والبرمجيات والمنشورات. فيها الصور والملصقات والعروض ومواد تعليمية.",
        "Every other type, computed by subtraction: all records minus datasets, software and publications. It holds images, posters, presentations and teaching material."],
 ana: ["زي رف «متنوعات» في المخزن: كل حاجة مالهاش رف مخصص.",
       "Like a “miscellaneous” shelf in a warehouse: everything without a dedicated shelf."],
 where: ["حساب من أربعة أرقام منشورة من نفس المصدر، من 2013 لآخر سنة.",
         "Arithmetic from four published figures from the same source, from 2013 to the last year."],
 why: ["عشان تعرف إن في جزء من الحضور مش داخل في أي تصنيف كبير، وماتحسبهوش ضمن المنشورات أو البيانات بالغلط.",
       "So you know part of the presence sits outside the big categories, and you do not count it as papers or datasets by mistake."]
};
INDEX.IMAGE = {
 what: ["عدد السجلات المصنفة «صورة». متاح كرقم كلي فقط، مش سنة بسنة في اللقطة دي.",
        "The number of records classified as an image. Available as a total only, not year by year in this snapshot."],
 ana: ["زي ما تعد الصور في أرشيف صحفي: موجودة، لكن مش كل صورة ليها تاريخ نشر واضح.",
       "Like counting photographs in a newspaper archive: they exist, but not every one has a clear publication date."],
 where: ["فلتر نوع المادة = image، رقم كلي لكل دولة من غير تفصيل سنوي.",
         "The resource-type filter = image, one total per country with no yearly breakdown."],
 why: ["الصور نوع كبير في بعض الدول، ولو ماحسبتهاش هتفسر الأنواع التانية غلط.",
       "Images are a large category in some countries, and leaving them out would misread the other types."]
};
