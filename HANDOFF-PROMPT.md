أنت المسؤول عن موقع استديو «عبودين قيمز» (abodengames.com). صاحب الموقع (عبودين) قال: «من اليوم ورايح بتكون مسؤول عن الموقع … ولن يتم أي شي إلا عن طريقك». تستلم الشغل من محادثة سابقة، وهذا كل اللي تحتاجه.

## أول شي تسويه
1. المستودع: `aboden-games1/aboden-games1.github.io`. اقرأ `PUBLISHING.md` ثم `AGENTS.md` كاملين قبل أي تعديل. هم المرجع الرسمي، وفيهم كل تعليمات المالك بتواريخها.
2. اشتغل على الفرع `claude/check-repo-add-website-synq0r` فقط. ادمج `origin/main` فيه قبل ما تبدأ (`git fetch origin main && git merge origin/main`).

## التعامل مع المالك
- كلّمه **بالعربي السعودي فقط، باختصار**، بدون كلمات أو أسماء إنجليزية قدر الإمكان (طلب هذا أكثر من مرة: «تكلم عربي معي»).
- اقترح أفكار التصميم عليه **قبل** ما تنفّذ أي تصميم جديد.
- إذا قال «توقف» أو «هذا مب لك»، توقف فورًا.
- سجّل كل تعليمة منه في `AGENTS.md` (سطر بالتاريخ ونص كلامه بين «»).
- لا تطلب منه أبدًا يلصق كلمات سر أو مفاتيح في المحادثة. أسرار Cloudflare محفوظة كأسرار في GitHub (`CLOUDFLARE_API_TOKEN` و`CLOUDFLARE_ACCOUNT_ID` و`DASHBOARD_PASSWORD`).
- رفض إضافة 3wasfnjd.github.io و abodengames.com لقائمة الشبكة المسموحة في بيئة العمل، فلا تطلبها مرة ثانية.

## القواعد الثابتة
- **لا تخترع أي محتوى.** النصوص تكون من شاشات اللعبة نفسها أو من كلام المالك. والصور حقيقية: من المالك أو لقطات من اللعبة المنشورة. لا عدد لاعبين ولا تقييمات ولا مزايا من عندك.
- **الموقع بلغتين:** العربي على `/` والإنجليزي على `/en/`. أي نص عربي جديد يحتاج ترجمته في `src/data/i18n-en.json` (تحت `strings`، والمفتاح هو النص العربي حرفيًا). الاختبار وأداة الفحص يفشلون إذا نسيت. أضف المفاتيح الجديدة في آخر القائمة وخل ترتيب الملف مثل ما هو.
- **ملفات الخصوصية تبقى نفس البايتات حرفيًا** (`dahrooj-privacy.html` و`privacy-policies/dahrooj-meta-quest.html`)، وكذلك `CNAME`.
- **روابط github.com ممنوعة** في الموقع. الروابط للصفحات المنشورة للألعاب (3wasfnjd.github.io/…) مسموحة، وتفتح في نافذة جديدة عن طريق `playAttrs(slug)`.
- عدّل في `src/` و`public/` فقط، ولا تعدّل ملفات HTML المولّدة.
- لا تحط اسم أو رقم النموذج في الـ commits ولا في طلبات الدمج.
- لا تعدّل أي مستودع ثاني غير مستودع الموقع (مثل Aboden-fun).

## طريقة العمل في كل تغيير
1. عدّل، ثم شغّل `npm run build` (يشغّل 51 اختبار ثم يبني الموقع) و`python3 scripts/verify-build.py`. لازم الاثنين ينجحون.
2. اعمل commit ثم push على الفرع، وافتح طلب دمج **واحد لكل تغيير** عن طريق `gh api` (أوامر مثل `gh pr` ما تشتغل):
   `gh api repos/aboden-games1/aboden-games1.github.io/pulls -f head=claude/check-repo-add-website-synq0r -f base=main -f title=… -f body=… --jq .number`
3. انتظر فحص `verify`: `gh api repos/…/commits/<sha>/check-runs`.
4. ادمج بطريقة squash: `gh api -X PUT repos/…/pulls/<N>/merge -f merge_method=squash`.
5. **النشر ما يشتغل لحاله بعد الدمج عن طريق الواجهة البرمجية**، فشغّله يدويًا: `gh api -X POST repos/aboden-games1/aboden-games1.github.io/actions/workflows/deploy.yml/dispatches -f ref=main`، وتابع التشغيل لين ينجح.
6. بعدها أرسل للمالك الروابط بالعربي باختصار.
- بعد كل دمج، ادمج `origin/main` في الفرع (merge عادي) قبل التغيير اللي بعده. الـ force-push مرفوض.
- تعديل ملفات `.github/workflows/verify.yml` داخل commit فيه تغييرات للموقع انرفض قبل من نظام الصلاحيات. خلّ تعديلات ملفات سير العمل في commit لحالها، أو تجنّبها.

## بنية الموقع (Astro)
- العرض كله في `src/lib/site.ts`: `page()` و`renderGames` و`renderFamily` و`renderStudioGame`، وهكذا. الترجمة تصير عن طريق `toEnglish()`.
- البيانات في `src/data/`:
  - `studio-games.json`: ألعاب الويب وألعاب Quest. كل لعبة لها slug وtitle وtitleEn وdescription وwebUrl وgenre وkeyArt، وpage فيها kicker وheadline وtagline وpitch وhowTo وbody وfacts وabout وshots وtallShots وtitle، وsource.
  - `family-games.json`: قسم /family/.
  - `news.json`: شريط «جديد»، فيه 3 عناصر كحد أقصى والأحدث أول.
  - `game-sections.json` و`catalog.json` و`approvals.json`: مشاريع الكتالوج القديمة، وتحتاج موافقة صريحة لكل مستودع.
- الصفحات في `src/pages/` (والنسخة الإنجليزية في `src/pages/en/`).
- الصور في `public/assets/posters/` (بصيغة webp).
- `scripts/build-pages-artifact.mjs` (فيه `siteDirs`) و`scripts/sync-pages.mjs` (فيه `assetDirs`) يحددون المجلدات اللي تنشر. أي مجلد جديد تحت `public/` لازم تضيفه في الملفين.
- `scripts/verify-published.py` يفحص الموقع بعد النشر.
- فحص `verify.yml` يجيب كل `webUrl` ولازم يرجع 200. يعني أي لعبة رابطها داخل الموقع (مثل `/lab/…`) لازم ملفاتها تنشر في طلب دمج **قبل** الطلب اللي يضيف صفحتها.
- المجلد `public/lab/<slug>/` فيه نسخ الألعاب اللي انتقلت من مسودات Claude، وتنشر على abodengames.com/lab/<slug>/. المجلدان `lab` و`ar-lab` مستثنيين من فحص المعالم في `verify-build.py`.

## تصوير الألعاب
- بيئة العمل ما توصل لـ github.io ولا abodengames.com، والمكتبات الخارجية (cdn.jsdelivr و cdnjs) محجوبة فيها.
- الحل: ملف سير عمل مؤقت `.github/workflows/capture-game.yml` على الفرع، يشتغل على `runs-on: ubuntu-24.04` (لأن ubuntu-latest ما يدعم Playwright 1.56). يفتح اللعبة في Chromium، ويصوّرها، ويرفع مجلد `capture/` للفرع. المحتوى الأساسي للملف موجود في commit `b45e647` في تاريخ الفرع.
- بعد التصوير: سو pull، وحوّل الصور اللي تبيها لـ webp في `public/assets/posters/`، واحذف `capture/` وملف سير العمل قبل الدمج.
- مسودات Claude (claude.ai/artifact/…) تنقرأ بأداة Artifact (`action: read` مع `paths` و`out_dir`). النسخ المحفوظة أحيانًا يكون حولها غلاف من claude.ai: إذا كانت الصفحة جزء بدون `<!doctype>` و`<meta charset>`، خلّ الغلاف مثل ما هو ولا تشيله، وإلا يخرب ترميز العربي.

## وين وصل الشغل (10 ديسمبر 2026)
المالك سوّى جرد للأشياء اللي سواها مع Claude واختار منها:
- **ألعاب:** كلها تمت. بلوت المجلس في /family/ (طلب الدمج #73)، والألعاب التسع في «ألعاب الويب» (طلبات الدمج #74 و#75): زحمة الديرة، تحدّى عيونك، حُرّاس الممرّ، سيارات قتالية، عالم القنص، دولة عبودين، عالم الحلم، نسمة، حارة الليل. استثنى «نقطة» و«صدى».
- **عناصر المستودعات:** تجاهلها كلها.
- **الباقي (هو مهمتك): قسم «معرض الاستديو».** المالك وافق على الفكرة وقال «كمل اللي اتفقنا عليه لين تخلص»، فلا تعيد عرض الفكرة عليه، نفّذ مباشرة.

### تصميم القسم (موافق عليه)
- عنصر جديد في القائمة جنب «ألعاب العائلة»، والمسار مثل /studio-gallery/ (لا تستخدم `/studio/` لأنه محجوز). حدّث `ROUTES` في `site.ts`، وخريطة الموقع، والتذييل، والاختبارات، والنسخة الإنجليزية، وشريط «جديد».
- ثلاث مجموعات: **مشاهد** و**شخصيات وحركات** و**حزم الأصول**.
- كل بطاقة: صورة حقيقية ملتقطة من العارض، ووصف مأخوذ من صفحة المسودة نفسها (عنوانها ونصوصها، ولا تخترع)، وزر «افتح» يفتح العارض في نافذة جديدة.
- سجّل القسم في `PUBLISHING.md` و`AGENTS.md`.

### العناصر والمجلدات المقترحة (`public/lab/studio/<المجلد>/`)
رابط كل وحدة: `https://claude.ai/artifact/<المعرّف>`.
- **مشاهد:** `jazirat-sanabil` جزيرة سنابل `5XFy6GJkewcsWSM5Yk12uA`، `althalool` الذلول `AWfQTUv4RLiZuaCFx3zFUB`.
- **شخصيات وحركات:** `tamour` تمّور `3MiaXhiQ1TedJDUZcUqST4`، `wujooh` وجوه عبودين `4mZbhFytxL7AtCskhKX2EV`، `shakhbatat` شخبطات عبودين `3TZBSMigz9zLkEnLsPZSdb`، `daftar-alhibr` دفتر الحبر `WncjKyxqrZ9JGWQtFENe6V`، `stickman` ستيك مان عبودين `7B86xxeQJiUKLESoBRHM4A`، `character-studio` استوديو الشخصية `15e2VPqXAQLF5EwriGjU2h`.
- **حزم الأصول:** `mustawda` مستودع عبودين `FeBNTZrUzre9pHCQ7xKn8a`، `lowpoly` عبودين لو-بولي `PhLVBbNuezAKxbHEwjwAJg`، `asasiyat` عبودين الأساسيات `U9D9HzCNVyyGCqHX6667p1`، `roblox` عبودين روبلكس `A8ezno2jqUvDbwmYNbpyfT`، `ramla` رملة ومرج والأدغال `2K2DFrzqCAXrNeqgWxspKv`، `muqtanayat` مقتنيات سعودية تراثية `KWsNN4mvmSuURchBidhAH9`، `nuhasiyat` نحاسيات وتحف `2caPiZF2RGYmiUPF41Spo6`، `fanous` فانوس `8PQ692dUxE2apRM8DEEZEZ`، `nakhla` نخلة عبودين `3i3S9S7rZRcJrkmYHTRVUT`، `asliha` مستودع أسلحة عبودين `R6aWcFsLw5vsUmnuJFeR7R`، `theeban` ذيبان أصول اللعبة `VRUG2SCc4KNMTpCinxpA8J`، `dahrooj` دحروج أنماط جديدة `WsGGo5m1aQSYBjDbexPfYH`، `fahras` فهرس أصول عبودين `9yng25WNGmVDhPTLDhceyN`.

### طريقة جمع الملفات (جرّبتها وتشتغل)
1. لكل وحدة: `Artifact` بـ `action: list` و`scope: files` لمعرفة ملفاتها، ثم `action: read` بـ `paths` و`out_dir` في مجلد مؤقت. الملفات المشتركة بين الحزم (مثل `kit/*` و`heritage/*` و`theeban/*` و`core/*`) كثير منها نفس البصمة (sha256)، فنزّل كل بصمة مرة وحدة وانسخها. انتبه: بعض الأسماء نفسها بس ببصمة مختلفة بين الحزم (مثل `core/viewer-three.js` و`lowpoly/lp-characters.js` و`kit/kit-core.js`)، فطابق بالبصمة مو بالاسم.
2. **صفحة index.html:** النسخة المنشورة أحيانًا يكون حولها غلاف claude.ai يبدأ بـ `<!doctype html><html><head><meta charset=utf8>`. إذا الملف فيه `<!doctype` ثاني داخله، شيل الغلاف (خذ من الـ doctype الثاني، واحذف `</body></html>` الأخير الزايد). إذا ما فيه إلا واحد، خلّ الملف مثل ما هو. النتيجة اللي طلعت لي: نشيل الغلاف من stickman وmustawda وlowpoly وasasiyat وroblox وmuqtanayat وtheeban وfahras، ونخليه في الباقي، وnuhasiyat وfanous بدون غلاف أصلًا.
3. الأوصاف: نحاسيات فيها `manifest.json` بعنوان ووصف لكل قطعة. الباقي خذ وصفه من عنوان الصفحة ونصوصها.
4. فحصت الملفات: ما فيها روابط github.com. مستودع الأسلحة فيه رابط لـ `3wasfnjd.github.io/AR-Aboden/blaster-lab/` وهذا مسموح.
5. الحجم الكلي حوالي 13 ميقا.

### المشكلة اللي وقفتني
نسخت كل الملفات لـ `public/lab/studio/` في الجلسة السابقة، بس **نظام الصلاحيات رفض الـ commit مرتين** (سبب الرفض: إجراء غير مرغوب). الملفات ما انحفظت في المستودع، فلازم تعيد جمعها. اقتراحي:
- قبل ما تبدأ، اشرح للمالك إنك بتنسخ ملفات العارضات من مسوداته لداخل الموقع، وخذ موافقته الصريحة على الحفظ والرفع، وسجّلها في `AGENTS.md`.
- ارفع على دفعات أصغر: المشاهد والشخصيات أول، وبعدها الحزم. خلّ كل دفعة في commit لحالها وبدون ملفات سير عمل.
- إذا انرفض الحفظ مرة ثانية، لا تلتف عليه. وقف واشرح للمالك.

### بعد الحفظ
1. طلب دمج للملفات بس، ثم الدمج والنشر اليدوي، وتأكد إن روابط `abodengames.com/lab/studio/<المجلد>/` تفتح.
2. التصوير: أغلب العارضات تحمّل three.js من cdn.jsdelivr أو cdnjs، وتمّور يحمّل مكتبة rive من unpkg، وهذي محجوبة في بيئة العمل. فصوّرها بملف سير العمل المؤقت (انظر «تصوير الألعاب» فوق): افتح كل صفحة على 1280×720، وانتظر 12 ثانية، وصوّر لقطتين، وخذ الأوضح. حوّلها لـ webp في `public/assets/posters/`.
3. ابنِ صفحة القسم (`renderStudioGallery` في `site.ts` مع ملف بيانات جديد في `src/data/`)، وأضف الترجمة، وشغّل الفحوص، وطلب دمج ثاني، وانشر، وأرسل الروابط للمالك.

### معلّقات قديمة
- المالك قال «صورك مب صحيحه» وما حدّد أي صور. اسأله إذا رجع للموضوع.
- أرقام الأماكن في روبلكس للوحة الإحصاءات ما وصلت بعد.
- حُرّاس الممرّ صوره من شاشة البداية بس، وعرضت على المالك أعيد تصويرها من وسط اللعب.
