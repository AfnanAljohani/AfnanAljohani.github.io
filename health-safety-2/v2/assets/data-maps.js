/* MIND MAPS — center topic + branches, each branch has short child points. [en, ar] */
window.MAPS = [
  { p:"mid", c:["Key Concepts","المفاهيم الأساسية"], b:[
    { t:["Hazard","الخطر"], k:[["Potential to cause harm","قدرة على التسبب بضرر"],["The SOURCE","هو المصدر"],["e.g. wet floor, damaged cable","مثل أرضية مبللة، كيبل تالف"]] },
    { t:["Risk","المخاطرة"], k:[["Likelihood + severity of harm","احتمال الضرر + شدته"],["Score = S × L","الدرجة = ش × ح"],["e.g. slipping & injury","مثل الانزلاق والإصابة"]] },
    { t:["Incident","الحادثة"], k:[["Unplanned event","حدث غير مخطط"],["Accident (harm happened)","حادث فعلي (صار ضرر)"],["Near miss (could have)","حادث وشيك (كان ممكن)"]] },
    { t:["ALARP","ALARP"], k:[["As Low As Reasonably Practicable","أقل ما يمكن عمليًا بشكل معقول"],["Criteria for reducing risk","معيار تقليل المخاطر"]] },
    { t:["Risk Assessment","تقييم المخاطر"], k:[["Evaluate the risk","تقييم المخاطرة"],["Consider existing controls","مراعاة الضوابط الموجودة"],["Acceptable or not?","مقبولة أو لا؟"]] },
    { t:["Hazard ID → Evaluation → Control","تحديد ← تقييم ← تحكم"], k:[["ID: find hazardous conditions","التحديد: اكتشاف الظروف الخطرة"],["Evaluation: find weaknesses","التقييم: نقاط الضعف"],["Control: recommendations","التحكم: توصيات للتعديل"]] }
  ]},
  { p:"mid", c:["Top 10 Workplace Hazards","أهم 10 مخاطر في العمل"], b:[
    { t:["Chemical & Respiratory","كيميائية وتنفسية"], k:[["H₂SO₄, Cl₂, NH₃","حمض الكبريتيك، الكلور، الأمونيا"],["Dust, mists, fumes, gases","غبار، رذاذ، أدخنة، غازات"],["Oxygen-deficient air","هواء ناقص الأكسجين"]] },
    { t:["Electrical","الكهرباء"], k:[["Shock & burns","صدمة وحروق"],["Arc flash","قوس كهربائي"],["Fire (overload)","حريق (حمل زايد)"],["Explosion (sparks + vapors)","انفجار (شرارة + أبخرة)"]] },
    { t:["Working at height","العمل على ارتفاع"], k:[["Ladders: leaning, top step","السلالم: الميلان، آخر درجة"],["Scaffolding: falls, tip-overs","السقالات: سقوط، انقلاب"],["Falling objects: bruises, fractures","أجسام ساقطة: كدمات، كسور"]] },
    { t:["Floors & Housekeeping","الأرضيات والترتيب"], k:[["Wet tile/marble → slips","بلاط/رخام مبلل ← انزلاق"],["Tools on floor → trips","عدد على الأرض ← تعثر"],["Oil & grease","زيت وشحم"]] },
    { t:["Machinery","الآلات"], k:[["Moving parts","أجزاء متحركة"],["Entanglement, crushing","تشابك، سحق"],["Cutting, drawing-in","قطع، سحب وانحشار"]] },
    { t:["Vehicles","المركبات"], k:[["Road hazards","مخاطر الطريق"],["Gravel, ice, water, debris","حصى، جليد، مياه، مخلفات"]] }
  ]},
  { p:"mid", c:["Hazard Inspection","تفتيش المخاطر"], b:[
    { t:["What to look for","وش ندور عليه"], k:[["All work + non-routine (maintenance, cleaning)","كل العمل + غير الروتيني (صيانة، تنظيف)"],["Environment, equipment, materials","البيئة، المعدات، المواد"],["How tasks are done","طريقة أداء المهام"],["Injury & incident records","سجلات الإصابات والحوادث"]] },
    { t:["5 inspection steps","5 خطوات للتفتيش"], k:[["1 Preparation","1 التحضير"],["2 Training","2 التدريب"],["3 Inspection","3 التفتيش"],["4 Documentation","4 التوثيق"],["5 Closing the loop","5 إغلاق الحلقة"]] },
    { t:["Documenting (4)","التوثيق (4)"], k:[["Identify hazards","تحديد المخاطر"],["Find causes","إيجاد الأسباب"],["Recommend actions","التوصية بإجراءات"],["Follow up","المتابعة"]] },
    { t:["OSHA evaluation","تقييم OSHA"], k:[["Collect info","جمع المعلومات"],["Inspect","التفتيش"],["Health hazards","المخاطر الصحية"],["Investigate incidents","التحقيق في الحوادث"],["Emergency hazards","مخاطر الطوارئ"]] },
    { t:["Supervisor (5)","المشرف (5)"], k:[["Training","التدريب"],["Resources","الموارد"],["Enforcement","فرض السلامة"],["Supervision","الإشراف"],["Leadership","القيادة"]] },
    { t:["Team","الفريق"], k:[["Experienced: common hazards","أصحاب الخبرة: المخاطر الشائعة"],["New workers: missed hazards","الجدد: مخاطر غير ملحوظة"]] }
  ]},
  { p:"mid", c:["HIRA","HIRA"], b:[
    { t:["4 steps","4 خطوات"], k:[["1 Hazard Identification","1 تحديد المخاطر"],["2 Risk Assessment","2 تقدير المخاطرة"],["3 Risk Evaluation","3 تقييم المخاطرة"],["4 Risk Control","4 التحكم"]] },
    { t:["Severity 1→5","الشدة 1←5"], k:[["1 No impact","1 لا تأثير"],["3 Minor permanent","3 بسيط دائم"],["5 Major + health/legal","5 كبير + صحي/قانوني"],["Based on CONSEQUENCE","حسب العاقبة"]] },
    { t:["Likelihood 1→5","الاحتمالية 1←5"], k:[["1 Rare","1 نادر"],["2 Unlikely","2 غير مرجح"],["3 Probable","3 محتمل"],["4 Very likely","4 محتمل جدًا"],["5 Certain","5 مؤكد"]] },
    { t:["Risk Score","درجة المخاطرة"], k:[["Severity × Likelihood","الشدة × الاحتمالية"],["Low 1–7","منخفضة 1–7"],["Medium 8–15","متوسطة 8–15"],["High 16–25","عالية 16–25"]] },
    { t:["AI lab example","مثال معمل الذكاء الاصطناعي"], k:[["Overloaded socket 5×3=15","مقبس محمّل 5×3=15"],["Damaged cable 4×3=12","كيبل تالف 4×3=12"],["Bad posture 3×4=12","وضعية سيئة 3×4=12"]] },
    { t:["JHA","تحليل مخاطر الوظيفة"], k:[["Identify hazards","تحديد المخاطر"],["Break job into steps","تقسيم الوظيفة"],["Easy for employees","سهل للموظفين"]] }
  ]},
  { p:"final", c:["Hazard Identification (HAZID)","تحديد المخاطر (HAZID)"], b:[
    { t:["Formula","المعادلة"], k:[["Hazard + Exposure + Failure of controls","خطر + تعرض + فشل الضوابط"],["= Potential incident","= حادثة محتملة"],["Exposure: in contact / in zone","التعرض: ملامسة / داخل المنطقة"]] },
    { t:["What is HAZID?","وش هي HAZID؟"], k:[["Structured process","عملية منظمة"],["Before harm happens","قبل وقوع الضرر"],["Early design & planning","التصميم والتخطيط المبكر"],["Ongoing","مستمرة"]] },
    { t:["When?","متى؟"], k:[["New activity / equipment","نشاط / معدات جديدة"],["Changing procedures","تغيير الإجراءات"],["Abnormal operations","تشغيل غير طبيعي"],["After incident / near miss","بعد حادثة / حادث وشيك"],["Employees report","بلاغ الموظفين"]] },
    { t:["Requirements","المتطلبات"], k:[["Team-based","قائمة على فريق"],["Systematic","منهجية"],["Proactive","استباقية"],["Review controls","مراجعة الضوابط"]] },
    { t:["Past · Present · Future","الماضي · الحاضر · المستقبل"], k:[["Past: previous accidents","الماضي: حوادث سابقة"],["Present: unguarded machinery","الحاضر: آلات بدون واقي"],["Future: new equipment","المستقبل: معدات جديدة"]] },
    { t:["Principles","المبادئ"], k:[["Don't ignore: 'never happened'","لا تتجاهل: ما صار قبل"],["Consider unlikely but severe","المستبعد لكن الخطير"],["Consider emergencies","حالات الطوارئ"]] }
  ]},
  { p:"final", c:["HAZID Techniques","أساليب تحديد المخاطر"], b:[
    { t:["Checklists","قوائم التحقق"], k:[["+ Easy, systematic","+ سهلة ومنهجية"],["− May miss new hazards","− تفوّت الجديد"],["− Limit creativity","− تحد من الإبداع"]] },
    { t:["Brainstorming","العصف الذهني"], k:[["Collect group ideas","جمع أفكار المجموعة"],["+ Participation","+ مشاركة"],["− May miss hazards","− يفوّت مخاطر"],["− Depends on experience","− يعتمد على الخبرة"]] },
    { t:["Walkthrough","الجولة"], k:[["Observe actual work area","مراقبة منطقة العمل الفعلية"]] },
    { t:["What-If","ماذا لو"], k:[["Hypothetical questions","أسئلة افتراضية"],["Damaged cable → shock/fire","كيبل تالف ← صدمة/حريق"],["Power fails → shutdown","انقطاع ← إطفاء"]] },
    { t:["HAZOP","HAZOP"], k:[["Process deviations","انحرافات العملية"],["No / More / Less / Wrong","لا / أكثر / أقل / خطأ"],["No flow, reverse flow","لا تدفق، تدفق عكسي"]] },
    { t:["JSA (5 steps)","JSA (5 خطوات)"], k:[["Select the job","اختيار الوظيفة"],["Break into steps","التقسيم لخطوات"],["Hazards → consequences","المخاطر ← العواقب"],["Select controls","اختيار الضوابط"]] },
    { t:["FTA","شجرة الأعطال"], k:[["Combinations of failures","تركيبات الأعطال"],["Top Event = unwanted incident","الحدث الرئيسي = حادثة غير مرغوبة"],["OR = any one cause","OR = أي سبب واحد"],["AND = all causes","AND = كل الأسباب"]] }
  ]},
  { p:"final", c:["Safety Inspections","تفتيش السلامة"], b:[
    { t:["Purpose","الغرض"], k:[["Correct hazards before incident","تصحيح قبل الحادثة"],["Prevent injuries","منع الإصابات"],["Raise awareness","رفع الوعي"],["Communicate standards","إيصال المعايير"]] },
    { t:["Inspector should","المفتش لازم"], k:[["Understand activities","يفهم الأنشطة"],["Recognize hazards","يعرف المخاطر"],["Know the procedure","يعرف الإجراء"],["Use PPE · record findings","يلبس الوقاية · يسجل"]] },
    { t:["Process (5)","العملية (5)"], k:[["Prepare","التحضير"],["Inspect","التفتيش"],["Record","التسجيل"],["Evaluate","التقييم"],["Follow up","المتابعة"]] },
    { t:["What to check","وش نفحص"], k:[["Equipment: unguarded","المعدات: بدون واقي"],["Electrical: exposed wires","الكهرباء: أسلاك مكشوفة"],["Chemicals: storage","الكيماويات: التخزين"],["PPE · housekeeping · unsafe acts","الوقاية · الترتيب · تصرفات غير آمنة"]] },
    { t:["Documentation","التوثيق"], k:[["Checklists, reports, emails","قوائم، تقارير، إيميلات"],["Date · Location · Hazard","التاريخ · الموقع · الخطر"],["Risk · Action · Responsible","المخاطرة · الإجراء · المسؤول"]] },
    { t:["Before inspection","قبل التفتيش"], k:[["Review layout & activities","مراجعة المخطط والأنشطة"],["Previous incidents","الحوادث السابقة"],["Employee concerns","ملاحظات الموظفين"]] }
  ]},
  { p:"final", c:["Types of Hazards & Exposure","أنواع المخاطر والتعرض"], b:[
    { t:["Physical","فيزيائية"], k:[["Noise","ضوضاء"],["Radiation (UV)","إشعاع"],["Temperature","حرارة"],["Pressure","ضغط"],["Vibration","اهتزاز"]] },
    { t:["Chemical","كيميائية"], k:[["Explosive, flammable","متفجرة، قابلة للاشتعال"],["Corrosive, toxic","أكّالة، سامة"],["Carcinogenic","مسرطنة"]] },
    { t:["Biological","بيولوجية"], k:[["Bacteria, viruses","بكتيريا، فيروسات"],["Mold, pollen, dust mites","عفن، لقاح، عث"]] },
    { t:["Ergonomic","إرغونومية"], k:[["Fit job to human","العمل يناسب الإنسان"],["Posture, force, repetition","الوضعية، القوة، التكرار"]] },
    { t:["Routes of exposure","طرق التعرض"], k:[["Inhalation = breathing","الاستنشاق = تنفس"],["Skin / eye contact","ملامسة الجلد/العين"],["Ingestion = swallowing","الابتلاع = بلع"]] },
    { t:["Bird Triangle","مثلث بيرد"], k:[["1 serious / death","1 خطيرة / وفاة"],["10 minor injuries","10 إصابات بسيطة"],["30 property damage","30 تلف ممتلكات"],["600 near misses","600 حادث وشيك"]] }
  ]},
  { p:"final", c:["Controlling Risk","التحكم في المخاطر"], b:[
    { t:["1 Elimination","1 الإزالة"], k:[["Best — remove hazard","الأفضل — إزالة الخطر"],["Remove noise source","إزالة مصدر الضوضاء"]] },
    { t:["2 Substitution","2 الاستبدال"], k:[["Less hazardous substance","مادة أقل خطورة"]] },
    { t:["3 Engineering","3 الهندسية"], k:[["Guards, barriers, enclosures","واقيات، حواجز، أغلفة"],["Ventilation, LOTO","تهوية، القفل والوسم"],["Auto shut-off","إطفاء تلقائي"]] },
    { t:["4 Administrative","4 الإدارية"], k:[["Procedures, training","إجراءات، تدريب"],["Signs, job rotation","لافتات، تدوير وظائف"],["Limit time, restrict access","تقليل الوقت، تقييد الدخول"]] },
    { t:["5 PPE (last)","5 الوقاية (الأخيرة)"], k:[["Doesn't remove hazard","ما تزيل الخطر"],["Fit & correct use","المقاس والاستخدام الصحيح"],["Needs maintenance","تحتاج صيانة"]] },
    { t:["Priority","الأولوية"], k:[["High → immediate","عالية ← فوري"],["Medium → planned","متوسطة ← مخطط"],["Low → monitor","منخفضة ← مراقبة"]] }
  ]}
];
