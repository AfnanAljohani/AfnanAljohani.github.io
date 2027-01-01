// ملفات البيانات مكتوبة للمتصفح (window.CATALOG = ...). هذا يجهّز window مؤقتًا داخل الخادم.
globalThis.__hadWindow = typeof globalThis.window !== 'undefined';
globalThis.window ??= {};
