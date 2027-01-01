# موقع «حراير الورد»، النسخة ٣ التجريبية

HTML وCSS وJavaScript بدون مكتبات. الخادم (الدفع والإيجنت) في المجلد المجاور `harayer-server`.

| الملف | وش فيه |
|---|---|
| `config.js` | الواتساب، إظهار وإخفاء الأقسام، اسم وصورة المساعدة، تشغيل الدفع والإيجنت |
| `data/catalog.js` | الباقات والأسعار والإضافات. الخادم يحسب المبلغ من نفس الملف |
| `data/knowledge.js` | الأسئلة الشائعة والأحياء |
| `js/app.js` `js/pay.js` `js/bot.js` | الصفحات والسلة، الدفع، المحادثة |

- `price: null` يعني «اطلبي السعر»، و`priceFrom: true` يعني «من». الاثنين ما يندفعون أونلاين.
- بعد نشر الخادم: `PAYMENTS.API: "/api"` و`AGENT_API: "/api/agent"`.
- عند الافتتاح: `TRIAL_MODE: false` وحذف سطر `noindex` من `index.html`.
- المفاتيح السرية في إعدادات Cloudflare فقط، وما تنكتب في أي ملف هنا.
- `PAYMENTS.MODE` في `config.js`: `whatsapp` أو `salla` أو `server`. وقت التجربة: `?pay=1` و`?pay=2`.
- الأحياء المفتوحة: `delivery.active` في `data/knowledge.js`.
- أي باقة بدون صورة تختفي من نفسها.
- الشعارات في `assets/pay` من الملفات الرسمية لـ Apple وTabby وTamara، بدون تعديل غير المقاس.
- المساعدة (RAG): المعلومات في `data/harayer-files.js`، والبحث في `data/rag.js`. الملفين عامين، فلا ينكتب فيهم شي داخلي.
