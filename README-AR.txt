Tell Professor AI - ملفات المشروع
=================================

مهم:
هذه ملفات المشروع المصدرية الجاهزة للبناء، وليست ملفات EXE أو APK النهائية.
لا يمكن ضمان عمل Gemini قبل اختبار اتصال Google Apps Script. إذا ظهر CORS أو Failed to fetch، يلزم إعداد وسيط API مستضاف. لا تضع مفتاح Gemini داخل www/app.js أو أي ملف يوزع على الأجهزة.

تشغيل سريع على الكمبيوتر:
1) فك ضغط المجلد.
2) افتح CMD داخل المجلد.
3) نفّذ: npm install
4) نفّذ: npm start

إنشاء نسخة ويندوز المحمولة:
1) نفّذ: npm run win:portable
2) بعد نجاح البناء ستجد ملف EXE داخل مجلد release.
3) انسخ ملف EXE إلى الفلاشة. قد يحتاج Windows إلى السماح بتشغيل تطبيق غير موقّع.

إنشاء نسخة Android (يتطلب كمبيوتر Windows أو Mac مع Android Studio وAndroid SDK):
1) فك ضغط المشروع وافتح مجلده الرئيسي.
2) افتح Terminal/CMD داخل المجلد ونفّذ: npm install
3) نفّذ: npx cap add android (مرة واحدة فقط).
4) نفّذ: npx cap sync android
5) نفّذ: npx cap open android
6) في Android Studio اختر Build > Build Bundle(s) / APK(s) > Build APK(s).
7) ملف APK التجريبي يظهر عادة داخل android/app/build/outputs/apk/debug/.
ملاحظة: هذا ZIP مشروع جاهز للبناء وليس APK نهائيًا. يلزم Android Studio وAndroid SDK لبناء APK.

ملاحظات:
- الكمبيوتر المستهدف Windows 10 64-bit.
- Android APK يحتاج تثبيتًا على كل جهاز، مع السماح بتثبيت التطبيقات من مصدر موثوق.
- الاتصال بالإنترنت مطلوب لميزات Gemini.
- أدوات Vision وVoice وغيرها ظاهرة في الواجهة، لكن هذه النسخة الأولية لا تنفذ تحليل الصور أو الصوت بعد.
- لا تشارك رابط Apps Script أو أي مفاتيح خاصة في العلن إذا أضفت أسرارًا مستقبلًا.


بناء APK مجانًا عبر GitHub Actions (بدون تثبيت Android Studio على جهازك):
1) ارفع محتويات هذا المجلد إلى مستودع GitHub خاص أو عام تملكه.
2) افتح تبويب Actions في المستودع.
3) اختر Build Tell Professor AI APK ثم اضغط Run workflow.
4) بعد نجاح البناء افتح نتيجة التشغيل، ومن Artifacts نزّل TellProfessorAI-APK.
5) فك ضغط الملف الناتج؛ ستجد app-debug.apk ويمكن نقله إلى هاتف Android.
ملاحظة: هذا APK تجريبي للتثبيت والاختبار، وليس حزمة إصدار متجر Google Play (AAB) أو نسخة موقّعة للنشر.
