// The interface in other languages. The screens are written in Hebrew, and what they show is translated
// here on its way to the page, so no screen has to know about languages. What has no line below, such as
// the names of courses, is looked for in what SAP itself has in English (tongue.js), and otherwise stays as it came.
// A line is: Hebrew | English | Arabic | Russian | French. {0} is any text, and is translated by itself.
globalThis.CrackPieWords = (() => {
  const LANGS = { he: ['עברית', 'he-IL'], en: ['English', 'en-GB'], ar: ['العربية', 'ar-u-hc-h23-nu-latn'], ru: ['Русский', 'ru-RU'], fr: ['Français', 'fr-FR'] };
  const WORDS = `
שפה|Language|اللغة|Язык|Langue
היכרות עם CrackPie|Getting to know CrackPie|تعرّف على CrackPie|Знакомство с CrackPie|Découvrir CrackPie
דילוג|Skip|تخطٍّ|Пропустить|Passer
הבא|Next|التالي|Далее|Suivant
הקודם|Previous|السابق|Назад|Précédent
לקורסים שלי|To my courses|إلى مساقاتي|К моим курсам|Vers mes cours
שלב {0} מתוך {1}|Step {0} of {1}|الخطوة {0} من {1}|Шаг {0} из {1}|Étape {0} sur {1}
ברוכים הבאים ל-CrackPie|Welcome to CrackPie|أهلًا بك في CrackPie|Добро пожаловать в CrackPie|Bienvenue dans CrackPie
כל מה שיש ל-SAP להציע לסטודנט, במקום אחד. באיזו שפה נוח לך?|Everything SAP has for students, in one place. Which language suits you?|كل ما يقدّمه SAP للطلاب في مكان واحد. أي لغة تناسبك؟|Всё, что есть в SAP для студентов, в одном месте. Какой язык вам удобен?|Tout ce que SAP offre aux étudiants, au même endroit. Quelle langue vous convient ?
כל המסכים כאן|All the screens are here|كل الشاشات هنا|Все экраны здесь|Tous les écrans sont ici
הסרגל נגלל לצדדים, ובסופו "הגדרות". שם גם משנים מה מופיע בו.|The bar scrolls sideways, and "Settings" is at its end. You can also change what it shows there.|يمكن تمرير الشريط جانبيًا، وفي آخره "الإعدادات". من هناك يمكن أيضًا تغيير ما يظهر فيه.|Панель прокручивается вбок, а в конце находятся «Настройки». Там же можно изменить её состав.|La barre défile sur le côté et se termine par « Réglages ». C’est aussi là que l’on change son contenu.
מה שלא מופיע בסרגל נמצא תחת "עוד". הסדר נתון לבחירתך, בכפתור "להתאמה אישית" למעלה.|What is not in the bar is under "More". You choose the order, with the "Personalise" button at the top.|ما لا يظهر في الشريط موجود تحت "المزيد". يمكنك اختيار الترتيب من زر "للتخصيص" في الأعلى.|Чего нет на панели, то находится в «Ещё». Порядок можно выбрать кнопкой «Настроить» вверху.|Ce qui n’est pas dans la barre se trouve sous « Plus ». Vous choisissez l’ordre avec le bouton « Personnaliser » en haut.
חיפוש אחד לכול|One search for everything|بحث واحد لكل شيء|Один поиск для всего|Une seule recherche pour tout
כותבים שם של קורס, מבחן, בקשה או מסך, ומגיעים ישר אליו.|Type the name of a course, an exam, a request or a screen, and go straight to it.|اكتب اسم مساق أو امتحان أو طلب أو شاشة، وانتقل إليها مباشرة.|Введите название курса, экзамена, заявления или экрана и сразу перейдите к нему.|Tapez le nom d’un cours, d’un examen, d’une demande ou d’un écran pour y aller directement.
כמה נשאר לתואר|What is left for the degree|ما تبقّى للقب|Сколько осталось до диплома|Ce qu’il reste pour le diplôme
הנק"ז שהושלם מול מה שנדרש, לפי סיווג. לחיצה פותחת את הפירוט.|The credits you completed and the credits you need, by category. Press to see the details.|النقاط التي أتممتها مقابل المطلوب، حسب التصنيف. اضغط لعرض التفاصيل.|Набранные и требуемые кредиты по категориям. Нажмите, чтобы увидеть подробности.|Les crédits obtenus et les crédits exigés, par catégorie. Appuyez pour voir le détail.
הנק"ז שהושלם מול מה שנדרש, לפי סיווג, תמיד במרחק לחיצה בסרגל.|The credits you completed and the credits you need, by category, always one press away in the bar.|النقاط التي أتممتها مقابل المطلوب، حسب التصنيف، على بُعد ضغطة واحدة في الشريط.|Набранные и требуемые кредиты по категориям — всегда в одном нажатии на панели.|Les crédits obtenus et exigés, par catégorie, toujours à portée de main dans la barre.
שום דבר לא נשלח בלי אישור|Nothing is sent without your approval|لا يُرسل شيء دون موافقتك|Ничего не отправляется без подтверждения|Rien n’est envoyé sans votre accord
לפני רישום, ביטול או בקשה מופיע סיכום, והם נשלחים ל-SAP רק אחרי אישור. בחירת קבוצה במערכת היא תכנון בלבד.|Before a registration, a cancellation or a request you see a summary, and it goes to SAP only after you approve it. Choosing a group in the timetable is only a plan.|قبل التسجيل أو الإلغاء أو تقديم طلب يظهر ملخّص، ولا يُرسل إلى SAP إلا بعد الموافقة. اختيار مجموعة في الجدول هو تخطيط فقط.|Перед записью, отменой или заявлением появляется сводка, и в SAP всё уходит только после подтверждения. Выбор группы в расписании — это лишь план.|Avant une inscription, une annulation ou une demande, un résumé s’affiche, et l’envoi à SAP n’a lieu qu’après votre accord. Choisir un groupe dans l’emploi du temps reste un simple projet.
הקורסים שלי|My courses|مساقاتي|Мои курсы|Mes cours
רישום|Registration|التسجيل|Запись|Inscription
הנעוצים שלי|Pinned courses|المثبّتة لديّ|Закреплённые|Cours épinglés
קטלוג קורסים|Course catalogue|دليل المساقات|Каталог курсов|Catalogue des cours
הבקשות שלי|My requests|طلباتي|Мои заявления|Mes demandes
הזמנת אורח|Invite a guest|دعوة ضيف|Пригласить гостя|Inviter un visiteur
חדרי בחינה|Exam rooms|قاعات الامتحانات|Аудитории экзаменов|Salles d’examen
מערכת השעות שלי|My timetable|جدولي الدراسي|Моё расписание|Mon emploi du temps
הנק"ז שלי|My credits|نقاطي|Мои зачётные единицы|Mes crédits
כמה הושלם וכמה נדרש, לפי סיווג|Completed and required credits, by category|كم أُنجز وكم مطلوب، حسب التصنيف|Сколько набрано и сколько нужно, по категориям|Crédits acquis et requis, par catégorie
בית|Home|الرئيسية|Главная|Accueil
צ'יזפורק|CheeseFork|CheeseFork|CheeseFork|CheeseFork
הציונים שלי|My grades|علاماتي|Мои оценки|Mes notes
הפעולה נכשלה בגלל תקלה ב-CrackPie. רענון הדף אמור לפתור אותה.|The action failed because of a fault in CrackPie. Refreshing the page should fix it.|فشلت العملية بسبب خلل في CrackPie. تحديث الصفحة يُفترض أن يحلّه.|Действие не выполнено из-за сбоя CrackPie. Обновление страницы должно помочь.|L’action a échoué à cause d’un problème dans CrackPie. Actualiser la page devrait le régler.
התוסף עודכן, והדף הזה עדיין מריץ את הגרסה הקודמת. צריך לרענן אותו.|The extension was updated, and this page still runs the previous version. Please refresh it.|تم تحديث الإضافة، وهذه الصفحة ما زالت تعمل بالنسخة السابقة. يجب تحديثها.|Расширение обновлено, а эта страница работает на прежней версии. Обновите её.|L’extension a été mise à jour, mais cette page utilise encore l’ancienne version. Il faut l’actualiser.
אחרי הרענון מפעילים שוב את הסימנייה.|After refreshing, run the bookmark again.|بعد التحديث شغّلوا الإشارة المرجعية من جديد.|После обновления снова запустите закладку.|Après l’actualisation, relancez le favori.
רענון הדף|Refresh the page|تحديث الصفحة|Обновить страницу|Actualiser la page
{0}, חדר {1}|{0}, room {1}|{0}، غرفة {1}|{0}, ауд. {1}|{0}, salle {1}
{0} (בתכנון)|{0} (planned)|{0} (في التخطيط)|{0} (в плане)|{0} (prévu)
השעות של {0} לא ידועות, ולכן לא נבדקה חפיפה איתו.|The hours of {0} are not known, so an overlap with it was not checked.|ساعات {0} غير معروفة، لذلك لم يُفحص التداخل معه.|Часы курса {0} неизвестны, поэтому пересечение с ним не проверено.|Les horaires de {0} ne sont pas connus : le chevauchement n’a pas été vérifié.
יום {0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}|{0} {1}-{2}
{0} חופף בשעות עם {1}: {2}.|{0} overlaps with {1}: {2}.|{0} يتداخل في الساعات مع {1}: {2}.|{0} пересекается по времени с {1}: {2}.|{0} chevauche {1} : {2}.
המבחנים של {0} לא נטענו, ולכן לא נבדקה התנגשות במבחנים.|The exams of {0} did not load, so exam clashes were not checked.|لم تُحمَّل امتحانات {0}، لذلك لم يُفحص تعارض الامتحانات.|Экзамены курса {0} не загрузились, поэтому совпадения не проверены.|Les examens de {0} n’ont pas été chargés : les conflits d’examens n’ont pas été vérifiés.
המבחנים של {0} לא נטענו, ולכן לא נבדקה התנגשות איתם.|The exams of {0} did not load, so a clash with them was not checked.|لم تُحمَّل امتحانات {0}، لذلك لم يُفحص التعارض معها.|Экзамены курса {0} не загрузились, поэтому совпадение с ними не проверено.|Les examens de {0} n’ont pas été chargés : le conflit avec eux n’a pas été vérifié.
{0} מול {1}|{0} against {1}|{0} مقابل {1}|{0} и {1}|{0} contre {1}
{0} באותן שעות ({1})|{0} at the same hours ({1})|{0} في الساعات نفسها ({1})|{0} в те же часы ({1})|{0} aux mêmes heures ({1})
{0} באותו יום ({1})|{0} on the same day ({1})|{0} في اليوم نفسه ({1})|{0} в тот же день ({1})|{0} le même jour ({1})
מבחנים של {0} ושל {1}: {2}.|Exams of {0} and {1}: {2}.|امتحانات {0} و{1}: {2}.|Экзамены курсов {0} и {1}: {2}.|Examens de {0} et de {1} : {2}.
חזרה|Back|رجوع|Назад|Retour
סגירה|Close|إغلاق|Закрыть|Fermer
בודק מול SAP...|Checking with SAP...|يتم الفحص مع SAP...|Проверяю в SAP...|Vérification auprès de SAP...
שולח...|Sending...|يتم الإرسال...|Отправляю...|Envoi...
פותח את המסמך...|Opening the document...|يتم فتح المستند...|Открываю документ...|Ouverture du document...
הורדה|Download|تنزيل|Скачать|Télécharger
אי אפשר להציג כאן קובץ מהסוג הזה, אבל אפשר להוריד אותו.|A file of this kind cannot be shown here, but it can be downloaded.|لا يمكن عرض ملف من هذا النوع هنا، لكن يمكن تنزيله.|Файл такого типа нельзя показать здесь, но можно скачать.|Ce type de fichier ne peut pas être affiché ici, mais il peut être téléchargé.
לא הצלחתי לקבל את המסמך מ-SAP. אפשר לסגור ולנסות שוב.|The document could not be loaded from SAP. Close this and try again.|تعذّر الحصول على المستند من SAP. يمكن الإغلاق والمحاولة مجددًا.|Не удалось получить документ из SAP. Закройте и попробуйте ещё раз.|Impossible de récupérer le document depuis SAP. Fermez et réessayez.
הרשמה ל{0}|Register for {0}|التسجيل لـ{0}|Запись на {0}|Inscription à {0}
הרשמה ל-{0} קורסים|Register for {0} courses|التسجيل لـ{0} مساقات|Запись на курсы: {0}|Inscription à {0} cours
הרשמה|Register|تسجيل|Записаться|S’inscrire
, קבוצה {0}|, group {0}|، مجموعة {0}|, группа {0}|, groupe {0}
הבקשה תישלח ל-SAP לסמסטר {0}.|The request will be sent to SAP for {0}.|سيُرسل الطلب إلى SAP لفصل {0}.|Запрос будет отправлен в SAP, семестр: {0}.|La demande sera envoyée à SAP pour le semestre : {0}.
קבוצה {0} לא נמצאה ב-SAP. צריך לבחור קבוצה מחדש.|Group {0} was not found in SAP. Please choose a group again.|لم يُعثر على المجموعة {0} في SAP. يجب اختيار مجموعة من جديد.|Группа {0} не найдена в SAP. Выберите группу заново.|Le groupe {0} est introuvable dans SAP. Il faut en choisir un autre.
{0}: אין כרגע מקום פנוי בקבוצה {1}.|{0}: no free place in group {1} right now.|{0}: لا يوجد مكان شاغر حاليًا في المجموعة {1}.|{0}: в группе {1} сейчас нет мест.|{0} : aucune place libre dans le groupe {1} pour le moment.
{0} לא יישלח: {1}|{0} will not be sent: {1}|لن يُرسل {0}: {1}|{0} не будет отправлен: {1}|{0} ne sera pas envoyé : {1}
נשלחו {0} מתוך {1}.|{0} of {1} were sent.|أُرسل {0} من {1}.|Отправлено {0} из {1}.|{0} envoyés sur {1}.
הבקשה להרשמה ל{0} נשלחה. הסטטוס מתעדכן מ-SAP.|The request to register for {0} was sent. The status is updated from SAP.|أُرسل طلب التسجيل لـ{0}. تُحدَّث الحالة من SAP.|Запрос на запись на {0} отправлен. Статус обновляется из SAP.|La demande d’inscription à {0} a été envoyée. Le statut est mis à jour depuis SAP.
הבקשות להרשמה נשלחו. הסטטוס מתעדכן מ-SAP.|The registration requests were sent. The status is updated from SAP.|أُرسلت طلبات التسجيل. تُحدَّث الحالة من SAP.|Запросы на запись отправлены. Статус обновляется из SAP.|Les demandes d’inscription ont été envoyées. Le statut est mis à jour depuis SAP.
ביטול הרישום ל{0}|Cancel the registration for {0}|إلغاء التسجيل لـ{0}|Отмена записи на {0}|Annuler l’inscription à {0}
ביטול הרישום|Cancel registration|إلغاء التسجيل|Отменить запись|Annuler l’inscription
הרישום ב-SAP לקבוצה {0} יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.|The registration in SAP for group {0} will be cancelled. The place may be taken, and you may not be able to return.|سيُلغى التسجيل في SAP للمجموعة {0}. قد يُشغل المكان، وليس مؤكدًا أن العودة ستكون ممكنة.|Запись в SAP в группу {0} будет отменена. Место могут занять, и вернуться, возможно, не получится.|L’inscription dans SAP au groupe {0} sera annulée. La place peut être prise, et un retour n’est pas garanti.
הרישום ב-SAP יבוטל. המקום בקבוצה עלול להיתפס, ולא בטוח שאפשר יהיה לחזור.|The registration in SAP will be cancelled. The place may be taken, and you may not be able to return.|سيُلغى التسجيل في SAP. قد يُشغل المكان، وليس مؤكدًا أن العودة ستكون ممكنة.|Запись в SAP будет отменена. Место могут занять, и вернуться, возможно, не получится.|L’inscription dans SAP sera annulée. La place peut être prise, et un retour n’est pas garanti.
הביטול של {0} נשלח ל-SAP.|The cancellation of {0} was sent to SAP.|أُرسل إلغاء {0} إلى SAP.|Отмена курса {0} отправлена в SAP.|L’annulation de {0} a été envoyée à SAP.
החלפת קבוצה ב{0}|Change group in {0}|تغيير المجموعة في {0}|Смена группы: {0}|Changer de groupe en {0}
החלפת קבוצה|Change group|تغيير المجموعة|Сменить группу|Changer de groupe
מקבוצה {0} לקבוצה {1}.|From group {0} to group {1}.|من المجموعة {0} إلى المجموعة {1}.|Из группы {0} в группу {1}.|Du groupe {0} au groupe {1}.
מקבוצה {0} לקבוצה {1}|From group {0} to group {1}|من المجموعة {0} إلى المجموعة {1}|Из группы {0} в группу {1}|Du groupe {0} au groupe {1}
אין כרגע מקום פנוי בקבוצה {0}.|No free place in group {0} right now.|لا يوجد مكان شاغر حاليًا في المجموعة {0}.|В группе {0} сейчас нет мест.|Aucune place libre dans le groupe {0} pour le moment.
הבקשה להחלפת קבוצה ב{0} נשלחה ל-SAP.|The request to change group in {0} was sent to SAP.|أُرسل طلب تغيير المجموعة في {0} إلى SAP.|Запрос на смену группы ({0}) отправлен в SAP.|La demande de changement de groupe en {0} a été envoyée à SAP.
הסרת הנעיצה של {0}|Unpin {0}|إزالة تثبيت {0}|Открепить {0}|Désépingler {0}
הסרת הנעיצה|Unpin|إزالة التثبيت|Открепить|Désépingler
הקורס יוסר מרשימת הפריטים שנבחרו ב-SAP. הרישום לא משתנה.|The course will be removed from the selected items in SAP. The registration does not change.|سيُزال المساق من قائمة العناصر المختارة في SAP. التسجيل لا يتغيّر.|Курс будет удалён из списка выбранного в SAP. Запись не изменится.|Le cours sera retiré des éléments sélectionnés dans SAP. L’inscription ne change pas.
הנעיצה הוסרה.|Unpinned.|أُزيل التثبيت.|Откреплено.|Cours désépinglé.
נעיצת {0}|Pin {0}|تثبيت {0}|Закрепить {0}|Épingler {0}
נעיצה|Pin|تثبيت|Закрепить|Épingler
הקורס יישמר ברשימת הפריטים שנבחרו ב-SAP. נעיצה היא לא רישום.|The course will be kept in the selected items in SAP. Pinning is not registration.|سيُحفظ المساق في قائمة العناصر المختارة في SAP. التثبيت ليس تسجيلًا.|Курс сохранится в списке выбранного в SAP. Закрепление — это не запись.|Le cours sera gardé dans les éléments sélectionnés de SAP. Épingler n’est pas s’inscrire.
הקורס ננעץ.|The course was pinned.|ثُبّت المساق.|Курс закреплён.|Le cours a été épinglé.
הרשמה לקבוצה {0}|Register for group {0}|التسجيل للمجموعة {0}|Записаться в группу {0}|S’inscrire au groupe {0}
החלפה לקבוצה {0}|Change to group {0}|التغيير إلى المجموعة {0}|Перейти в группу {0}|Passer au groupe {0}
החלפה|Change|تغيير|Сменить|Changer
נעיצה ב-SAP|Pin in SAP|تثبيت في SAP|Закрепить в SAP|Épingler dans SAP
{0} הוסר מהתכנון.|{0} was removed from the plan.|أُزيل {0} من التخطيط.|Убрано из плана: {0}.|{0} a été retiré du plan.
ביטול ההסרה|Undo|تراجع|Вернуть|Annuler le retrait
ייצוא ליומן|Export to calendar|تصدير إلى التقويم|Экспорт в календарь|Exporter vers l’agenda
ייצוא השיעורים ליומן|Export lessons to a calendar|تصدير الدروس إلى التقويم|Экспорт занятий в календарь|Exporter les cours vers l’agenda
ייצוא המבחנים ליומן|Export exams to a calendar|تصدير الامتحانات إلى التقويم|Экспорт экзаменов в календарь|Exporter les examens vers l’agenda
כל השיעורים שבמערכת של {0}, גם של קורסים בתכנון שעוד לא נרשמת אליהם. כל שיעור חוזר פעם בשבוע.|All the lessons in the timetable for {0}, including planned courses you have not registered for yet. Each lesson repeats weekly.|كل الدروس في جدول {0}، بما فيها المساقات المخطّطة التي لم تسجّل لها بعد. يتكرر كل درس أسبوعيًا.|Все занятия расписания ({0}), включая запланированные курсы без регистрации. Каждое занятие повторяется еженедельно.|Tous les cours de l’emploi du temps ({0}), y compris ceux prévus sans inscription. Chaque séance se répète chaque semaine.
SAP לא מפרסם מתי הלימודים מסתיימים, לכן כדאי לבדוק את התאריכים מול לוח השנה של הטכניון. חגים ושינויים חד-פעמיים לא נכללים, והיומן לא מתעדכן לבד.|SAP does not publish when lessons end, so check the dates against the Technion’s academic calendar. Holidays and one-time changes are not included, and the calendar does not update by itself.|لا ينشر SAP موعد انتهاء الدروس، لذا يُستحسن التحقق من التواريخ في تقويم التخنيون. العطل والتغييرات لمرة واحدة غير مشمولة، والتقويم لا يتحدث تلقائيًا.|SAP не публикует дату окончания занятий, поэтому сверьте даты с календарём Техниона. Праздники и разовые изменения не учтены, календарь сам не обновляется.|SAP ne publie pas la fin des cours : vérifiez les dates dans le calendrier du Technion. Les fêtes et changements ponctuels ne sont pas inclus, et l’agenda ne se met pas à jour seul.
התאריכים, הימים בלי לימודים והימים שלומדים בהם לפי יום אחר הם מלוח השנה של הטכניון. שיעור שהוזז לא נכלל, והיומן לא מתעדכן לבד.|The dates, the days without lessons and the days that follow another day’s timetable are from the Technion’s academic calendar. A lesson that was moved is not included, and the calendar does not update by itself.|التواريخ والأيام بلا دروس والأيام التي تُدرَّس وفق جدول يوم آخر مأخوذة من تقويم التخنيون. الدرس الذي نُقل موعده غير مشمول، والتقويم لا يتحدث تلقائيًا.|Даты, дни без занятий и дни с расписанием другого дня взяты из академического календаря Техниона. Перенесённые занятия не учтены, календарь сам не обновляется.|Les dates, les jours sans cours et ceux qui suivent l’horaire d’un autre jour viennent du calendrier du Technion. Une séance déplacée n’est pas incluse, et l’agenda ne se met pas à jour seul.
קבוצה {0} של {1} כבר לא מופיעה ב-SAP. צריך לבחור קבוצה מחדש.|Group {0} of {1} is no longer in SAP. Choose a group again.|المجموعة {0} في {1} لم تعد تظهر في SAP. يجب اختيار مجموعة من جديد.|Группы {0} курса {1} больше нет в SAP. Выберите группу заново.|Le groupe {0} de {1} n’est plus dans SAP. Il faut choisir un autre groupe.
ייתכן בה שיעור שהוזז|A moved lesson may be held here|قد يُعقد فيها درس نُقل موعده|Возможно перенесённое занятие|Une séance déplacée peut y avoir lieu
השינוי האחרון לא נשמר, כי הדפדפן לא מאפשר לשמור עוד. הוא מופיע כאן רק עד רענון הדף.|The last change was not saved, because the browser does not allow saving more. It is shown here only until the page is refreshed.|لم يُحفظ التغيير الأخير لأن المتصفح لا يسمح بالحفظ أكثر. سيظهر هنا فقط حتى تحديث الصفحة.|Последнее изменение не сохранено: браузер больше не позволяет сохранять. Оно видно здесь только до обновления страницы.|La dernière modification n’a pas été enregistrée, car le navigateur ne le permet plus. Elle reste visible jusqu’à l’actualisation de la page.
SAP לא ענה, ולכן לא נשלח דבר. אפשר לנסות שוב.|SAP did not answer, so nothing was sent. You can try again.|لم يُجب SAP، لذا لم يُرسل شيء. يمكن المحاولة مجددًا.|SAP не ответил, поэтому ничего не отправлено. Можно попробовать ещё раз.|SAP n’a pas répondu, donc rien n’a été envoyé. Vous pouvez réessayer.
הטופס של SAP לא קיבל את האישור שנבחר, ולכן לא הוזמן דבר. אפשר להגיש דרך "בקשה אחרת".|SAP’s form did not accept the chosen certificate, so nothing was ordered. You can file it through “Another request”.|لم يقبل نموذج SAP الشهادة المختارة، لذا لم يُطلب شيء. يمكن التقديم عبر "طلب آخر".|Форма SAP не приняла выбранную справку, поэтому ничего не заказано. Можно подать через «Другой запрос».|Le formulaire de SAP n’a pas accepté l’attestation choisie, donc rien n’a été commandé. Vous pouvez passer par « Autre demande ».
תחילת הלימודים|First day of lessons|أول يوم دراسي|Начало занятий|Premier jour de cours
סוף הלימודים|Last day of lessons|آخر يوم دراسي|Конец занятий|Dernier jour de cours
בוחרים יום התחלה, ויום סיום שאחריו.|Choose a first day, and a last day after it.|اختر يوم البداية ثم يوم نهاية بعده.|Выберите первый день и последний после него.|Choisissez un premier jour, puis un dernier jour après celui-ci.
אין מה לייצא בין התאריכים האלה.|Nothing to export between these dates.|لا يوجد ما يُصدَّر بين هذين التاريخين.|Между этими датами нечего экспортировать.|Rien à exporter entre ces dates.
הורדת הקובץ|Download the file|تنزيل الملف|Скачать файл|Télécharger le fichier
הקובץ ירד למחשב.|The file was downloaded.|تم تنزيل الملف.|Файл скачан.|Le fichier est téléchargé.
ביומן Google: הגדרות, ואז "ייבוא וייצוא", ואז בוחרים את הקובץ. כדאי לייבא ליומן חדש, כדי שיהיה קל למחוק הכול ביחד.|In Google Calendar: Settings, then “Import & export”, then choose the file. Import into a new calendar, so that it is easy to delete everything at once.|في تقويم Google: الإعدادات، ثم «الاستيراد والتصدير»، ثم اختر الملف. يُفضّل الاستيراد إلى تقويم جديد ليسهل حذف الكل معًا.|В Google Календаре: Настройки, затем «Импорт и экспорт», затем выберите файл. Лучше импортировать в новый календарь, чтобы легко удалить всё сразу.|Dans Google Agenda : Paramètres, puis « Importer et exporter », puis choisissez le fichier. Mieux vaut un nouvel agenda, pour tout supprimer facilement.
ב-Outlook וביומן של Apple פותחים את הקובץ.|In Outlook and Apple Calendar, open the file.|في Outlook وتقويم Apple افتح الملف.|В Outlook и Календаре Apple просто откройте файл.|Dans Outlook et Calendrier d’Apple, ouvrez le fichier.
כל המבחנים ובחני האמצע שמופיעים כאן, עם השעה והחדר אם SAP כבר פרסם אותם. מבחן בלי שעה נכנס כאירוע של יום שלם.|All the exams and midterms shown here, with the time and room if SAP has published them. An exam without a time becomes an all-day event.|كل الامتحانات الظاهرة هنا، مع الساعة والقاعة إن نشرها SAP. الامتحان بلا ساعة يُضاف كحدث ليوم كامل.|Все показанные здесь экзамены, со временем и аудиторией, если SAP их опубликовал. Экзамен без времени станет событием на весь день.|Tous les examens affichés ici, avec l’heure et la salle si SAP les a publiées. Un examen sans heure devient un événement d’une journée.
החדר והשעה עוד יכולים להשתנות, והיומן לא מתעדכן לבד. כדאי לבדוק שוב לפני כל מבחן.|The room and time may still change, and the calendar does not update by itself. Check again before every exam.|قد تتغير القاعة والساعة، والتقويم لا يتحدث تلقائيًا. تحقق مجددًا قبل كل امتحان.|Аудитория и время могут измениться, а календарь сам не обновляется. Проверяйте перед каждым экзаменом.|La salle et l’heure peuvent changer, et l’agenda ne se met pas à jour seul. Vérifiez avant chaque examen.
הסרה מהתכנון|Remove from plan|إزالة من التخطيط|Убрать из плана|Retirer du plan
{0} (נוכחי)|{0} (current)|{0} (الحالي)|{0} (текущий)|{0} (en cours)
נקודות זכות|credits|نقاط استحقاق|зачётных единиц|crédits
{0}: {1} נק"ז|{0}: {1} credits|{0}: {1} نقاط|{0}: {1} з. е.|{0} : {1} crédits
מביא את סיווג הנק"ז מ-SAP...|Loading the credit categories from SAP...|يتم جلب تصنيف النقاط من SAP...|Загружаю категории из SAP...|Chargement des catégories depuis SAP...
נקודות זכות לפי סיווג|Credits by category|نقاط الاستحقاق حسب التصنيف|Зачётные единицы по категориям|Crédits par catégorie
לא מסווג ב-SAP|Not categorised in SAP|غير مصنّف في SAP|Без категории в SAP|Sans catégorie dans SAP
תלוי בגרסת התוכנית|Depends on the version of the programme|يتعلق بنسخة البرنامج|Зависит от версии программы|Dépend de la version du programme
חובה|Compulsory|إلزامي|Обязательные|Obligatoire
בחירה פקולטית|Faculty electives|اختياري من الكلية|По выбору факультета|Options de faculté
מל"ג|Enrichment|إثراء|Общеобразоват.|Enrichissement
ספורט|Sport|رياضة|Спорт|Sport
בחירה חופשית|Free electives|اختيار حر|Свободный выбор|Options libres
אנגלית|English|الإنجليزية|Английский|Anglais
לתואר|Degree|للقب|На степень|Diplôme
הנק"ז לא נטען מ-SAP|The credits did not load from SAP|لم تُحمَّل النقاط من SAP|Зачётные единицы не загрузились из SAP|Les crédits n’ont pas été chargés depuis SAP
מביא את הנק"ז שלך...|Loading your credits...|يتم جلب نقاطك...|Загружаю зачётные единицы...|Chargement de vos crédits...
לסיווג|To sort|للتصنيف|Без категории|À classer
לחיצה לסיווג|Press to sort|اضغط للتصنيف|Распределить|Cliquer pour classer
{0} בלימודים|{0} in progress|{0} قيد الدراسة|{0} изучается|{0} en cours
בלימודים|in progress|قيد الدراسة|изучается|en cours
השמירה נכשלה|Saving failed|فشل الحفظ|Не удалось сохранить|Échec de l’enregistrement
נשמר|Saved|حُفظ|Сохранено|Enregistré
סיווג|Category|التصنيف|Категория|Catégorie
{0} (לפי SAP)|{0} (by SAP)|{0} (حسب SAP)|{0} (по SAP)|{0} (selon SAP)
בחירת סיווג|Choose a category|اختيار تصنيف|Выберите категорию|Choisir une catégorie
היתר, {0} נק"ז: {1}|The rest, {0} credits: {1}|الباقي، {0} نقاط: {1}|Остальное, {0} з. е.: {1}|Le reste, {0} crédits : {1}
נק"ז בסיווג הנוסף: {0}|Credits in the other category: {0}|نقاط في التصنيف الإضافي: {0}|З. е. в другой категории: {0}|Crédits dans l’autre catégorie : {0}
צריך להיות בין 0 ל-{0}|Must be between 0 and {0}|يجب أن يكون بين 0 و-{0}|Должно быть от 0 до {0}|Doit être entre 0 et {0}
שמור: {0}|Save: {0}|حفظ: {0}|Сохранить: {0}|Enregistrer : {0}
שמור|Save|حفظ|Сохранить|Enregistrer
ביטול הפיצול: {0}|Undo the split: {0}|إلغاء التقسيم: {0}|Отменить разделение: {0}|Annuler la répartition : {0}
ביטול הפיצול|Undo the split|إلغاء التقسيم|Отменить разделение|Annuler la répartition
מתוכו|Of these|منه|Из них|Dont
נק"ז|credits|نقاط|з. е.|crédits
סיווג נוסף|Another category|تصنيف إضافي|Другая категория|Autre catégorie
פיצול הנק"ז: {0}|Split the credits: {0}|تقسيم النقاط: {0}|Разделить з. е.: {0}|Répartir les crédits : {0}
פיצול הנק"ז|Split the credits|تقسيم النقاط|Разделить з. е.|Répartir les crédits
לא הצלחתי לקבל את הנק"ז מ-SAP.|The credits could not be loaded from SAP.|تعذّر الحصول على النقاط من SAP.|Не удалось получить зачётные единицы из SAP.|Impossible de récupérer les crédits depuis SAP.
ניסיון נוסף|Try again|محاولة أخرى|Повторить|Réessayer
מביא את הנק"ז והסיווג מ-SAP...|Loading credits and categories from SAP...|يتم جلب النقاط والتصنيف من SAP...|Загружаю единицы и категории из SAP...|Chargement des crédits et catégories depuis SAP...
חזרה למספרים של הקטלוג|Back to the catalogue’s numbers|العودة إلى أرقام الدليل|Вернуть числа из каталога|Revenir aux chiffres du catalogue
ועוד {0} בלימודים|and {0} in progress|و{0} أخرى قيد الدراسة|и ещё {0} изучается|et {0} en cours
כמה?|How many?|كم؟|Сколько?|Combien ?
נדרש: {0}|Required: {0}|مطلوب: {0}|Требуется: {0}|Requis : {0}
נדרש|Required|مطلوب|Требуется|Requis
, {0} נק"ז|, {0} credits|، {0} نقاط|, {0} з. е.|, {0} crédits
מה שהושלם מגיע מ-SAP.|What is completed comes from SAP.|ما أُنجز يأتي من SAP.|Набранное берётся из SAP.|Les crédits acquis viennent de SAP.
הנדרש לפי|The requirements are from the|المطلوب حسب|Требования — по|Les exigences viennent du
קטלוג הטכניון {0}|Technion catalogue {0}|دليل التخنيون {0}|каталогу Техниона {0}|catalogue du Technion {0}
, {0}. אפשר לסיים לפי הקטלוג של השנה שבה התחלת או לפי קטלוג מאוחר יותר. אם שלך אחר, מתקנים את המספרים.|, {0}. You may graduate by the catalogue of the year you started or by a later one. If yours is different, correct the numbers.|، {0}. يمكن إنهاء اللقب حسب دليل سنة البداية أو دليل لاحق. إن كان دليلك مختلفًا، صحّحوا الأرقام.|, {0}. Закончить можно по каталогу года поступления или более позднему. Если ваш другой, исправьте числа.|, {0}. On peut terminer selon le catalogue de l’année de début ou un catalogue plus récent. Si le vôtre est différent, corrigez les chiffres.
את הנדרש בתוכנית שלך לא מצאתי בצורה חד משמעית בקטלוג, אז כותבים אותו כאן פעם אחת והוא נשמר.|The requirements of your programme are not stated clearly in the catalogue, so write them here once and they are kept.|لم أجد متطلبات برنامجك بشكل قاطع في الدليل، لذلك تُكتب هنا مرة واحدة وتُحفظ.|Требования вашей программы в каталоге указаны неоднозначно: впишите их здесь один раз, и они сохранятся.|Les exigences de votre programme ne sont pas claires dans le catalogue : écrivez-les ici une fois, elles seront gardées.
לפי איזה קטלוג|Which catalogue|حسب أي دليل|По какому каталогу|Selon quel catalogue
{0} (החדש ביותר)|{0} (newest)|{0} (الأحدث)|{0} (новейший)|{0} (le plus récent)
הושלם|Completed|أُنجز|Набрано|Acquis
בלימודים עכשיו|In progress now|قيد الدراسة الآن|Изучается сейчас|En cours actuellement
מביא את הסיווג מ-SAP...|Loading the categories from SAP...|يتم جلب التصنيف من SAP...|Загружаю категории из SAP...|Chargement des catégories depuis SAP...
קורסים ש-SAP לא מסווג|Courses that SAP does not categorise|مساقات لا يصنّفها SAP|Курсы без категории в SAP|Cours que SAP ne classe pas
בוחרים סיווג ולוחצים "שמור". הוא נשמר בדפדפן שלך ונספר בסרגל.|Choose a category and press “Save”. It is kept in your browser and counted in the bar.|اختاروا تصنيفًا واضغطوا "حفظ". يُحفظ في متصفحك ويُحتسب في الشريط.|Выберите категорию и нажмите «Сохранить». Она хранится в браузере и учитывается на панели.|Choisissez une catégorie et cliquez sur « Enregistrer ». Elle est gardée dans votre navigateur et comptée dans la barre.
שינוי הסיווג של שאר הקורסים|Change the category of the other courses|تغيير تصنيف باقي المساقات|Изменить категории остальных курсов|Changer la catégorie des autres cours
ברירת המחדל היא הסיווג של SAP. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".|The default is SAP’s category. If a course counts differently for you, choose here and press “Save”.|الافتراضي هو تصنيف SAP. إن كان المساق يُحتسب لك بشكل آخر، اختاروا هنا واضغطوا "حفظ".|По умолчанию — категория SAP. Если курс засчитывается иначе, выберите здесь и нажмите «Сохранить».|Par défaut, la catégorie est celle de SAP. Si un cours compte autrement pour vous, choisissez ici et cliquez sur « Enregistrer ».
{0} בשעה {1}|{0} at {1}|{0} الساعة {1}|{0} в {1}|{0} à {1}
הזמן שנותר|Time left|الوقت المتبقي|Осталось времени|Temps restant
ימים|days|أيام|дней|jours
שעות|hours|ساعات|часов|heures
דקות|minutes|دقائق|минут|minutes
שניות|seconds|ثوانٍ|секунд|secondes
נפתחת ב{0}|Opens on {0}|تُفتح في {0}|Откроется: {0}|Ouvre le {0}
פתוח עד {0}|Open until {0}|مفتوح حتى {0}|Открыто до: {0}|Ouvert jusqu’au {0}
נפתח ב{0}|Opens on {0}|يُفتح في {0}|Откроется: {0}|Ouvre le {0}
נסגר בעוד|Closes in|يُغلق بعد|Закроется через|Ferme dans
נפתח בעוד|Opens in|يُفتح بعد|Откроется через|Ouvre dans
לרישום|To registration|إلى التسجيل|К записи|Vers l’inscription
הרישום ל{0} נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.|Registration for {0} is closed. The changes period is not published in SAP yet. Once it is, it will appear here.|أُغلق التسجيل لـ{0}. لم يُنشر موعد فترة التغييرات في SAP بعد، وعند نشره سيظهر هنا.|Запись ({0}) закрыта. Период изменений в SAP ещё не опубликован; когда появится, он будет здесь.|L’inscription ({0}) est fermée. La période de changements n’est pas encore publiée dans SAP ; elle apparaîtra ici.
הרישום נסגר. מועד תקופת השינויים עוד לא פורסם ב-SAP, וכשיפורסם הוא יופיע כאן.|Registration is closed. The changes period is not published in SAP yet. Once it is, it will appear here.|أُغلق التسجيل. لم يُنشر موعد فترة التغييرات في SAP بعد، وعند نشره سيظهر هنا.|Запись закрыта. Период изменений в SAP ещё не опубликован; когда появится, он будет здесь.|L’inscription est fermée. La période de changements n’est pas encore publiée dans SAP ; elle apparaîtra ici.
אין כרגע חלון רישום מתוכנן ב-SAP. כשיפורסם, תופיע כאן ספירה לאחור.|No registration window is planned in SAP right now. Once it is published, a countdown will appear here.|لا توجد حاليًا فترة تسجيل مخططة في SAP. عند نشرها سيظهر هنا عدّ تنازلي.|Сейчас в SAP нет запланированного окна записи. Когда оно появится, здесь будет обратный отсчёт.|Aucune période d’inscription n’est prévue dans SAP pour le moment. Un compte à rebours apparaîtra ici.
לא הצלחתי לקבל את הקורסים שלך מ-SAP.|Your courses could not be loaded from SAP.|تعذّر الحصول على مساقاتك من SAP.|Не удалось получить ваши курсы из SAP.|Impossible de récupérer vos cours depuis SAP.
בוקר טוב|Good morning|صباح الخير|Доброе утро|Bonjour
צהריים טובים|Good afternoon|طاب نهارك|Добрый день|Bon après-midi
ערב טוב|Good evening|مساء الخير|Добрый вечер|Bonsoir
צום קל לצמים|An easy fast to those fasting|صومًا هيّنًا للصائمين|Лёгкого поста постящимся|Bon jeûne à ceux qui jeûnent
צאת הצום בחיפה: {0}|The fast ends in Haifa at {0}|ينتهي الصوم في حيفا الساعة {0}|Окончание поста в Хайфе: {0}|Fin du jeûne à Haïfa : {0}
צאת הצום בחיפה מחר: {0}|The fast ends in Haifa tomorrow at {0}|ينتهي الصوم في حيفا غدًا الساعة {0}|Окончание поста в Хайфе завтра: {0}|Fin du jeûne à Haïfa demain : {0}
לילה טוב|Good night|ليلة سعيدة|Доброй ночи|Bonne nuit
הפקולטה: {0}|Faculty: {0}|الكلية: {0}|Факультет: {0}|Faculté : {0}
מסלול הלימודים: {0}|Programme: {0}|مسار الدراسة: {0}|Программа: {0}|Programme : {0}
באתר נעשה שימוש בגופן "יעל לייבושור" מתוך|This site uses the “Yael Leibushor” font from|يستخدم هذا الموقع خط "ياعيل ليبوشور" من|На сайте используется шрифт «Яэль Лейбушор» из проекта|Ce site utilise la police « Yael Leibushor » de
אות.חיים|Ot.Hayim|Ot.Hayim|Ot.Hayim|Ot.Hayim
מיזם הנצחה בכתב ידם.|, a memorial project in their own handwriting.|، مشروع تخليد بخط أيديهم.|— увековечение памяти их собственным почерком.|, un projet de mémoire dans leur propre écriture.
חיפוש קורס|Search for a course|البحث عن مساق|Поиск курса|Chercher un cours
מביא את הקורסים שלך מ-SAP...|Loading your courses from SAP...|يتم جلب مساقاتك من SAP...|Загружаю ваши курсы из SAP...|Chargement de vos cours depuis SAP...
לא היית רשום לקורסים בסמסטר הזה.|You were not registered for courses in this semester.|لم تكن مسجّلًا لمساقات في هذا الفصل.|В этом семестре записей на курсы не было.|Aucune inscription à des cours ce semestre-là.
עוד אין קורסים בסמסטר הזה|No courses in this semester yet|لا توجد مساقات في هذا الفصل بعد|В этом семестре пока нет курсов|Pas encore de cours ce semestre
חיפוש קורס מראה שעות, מרצים, מקומות פנויים וממוצעים, ומשם אפשר להוסיף אותו למערכת.|Searching for a course shows hours, lecturers, free places and averages, and from there it can be added to the timetable.|البحث عن مساق يعرض الساعات والمحاضرين والأماكن الشاغرة والمعدلات، ومن هناك يمكن إضافته إلى الجدول.|Поиск курса показывает часы, преподавателей, свободные места и средние баллы; оттуда его можно добавить в расписание.|La recherche montre les horaires, les enseignants, les places libres et les moyennes, et permet d’ajouter le cours à l’emploi du temps.
הסמסטר הזה הסתיים, ואין בו רישום.|This semester is over, and has no registration.|انتهى هذا الفصل ولا تسجيل فيه.|Этот семестр закончился, записи в нём нет.|Ce semestre est terminé, il n’y a plus d’inscription.
SAP לא מציג כרגע חלון רישום לסמסטר הזה. אפשר לבנות מערכת ולשמור אותה, ולשלוח כשהרישום ייפתח.|SAP does not show a registration window for this semester right now. You can build a timetable, keep it, and send it once registration opens.|لا يعرض SAP حاليًا فترة تسجيل لهذا الفصل. يمكن بناء جدول وحفظه وإرساله عند فتح التسجيل.|SAP сейчас не показывает окно записи на этот семестр. Можно составить расписание, сохранить и отправить, когда запись откроется.|SAP n’affiche pas de période d’inscription pour ce semestre. Vous pouvez préparer un emploi du temps, le garder et l’envoyer à l’ouverture.
קבוצה {0}|Group {0}|مجموعة {0}|Группа {0}|Groupe {0}
לא נבחרה קבוצה|No group chosen|لم تُختر مجموعة|Группа не выбрана|Aucun groupe choisi
בחירת קבוצה ל{0}|Choose a group for {0}|اختيار مجموعة لـ{0}|Выбрать группу: {0}|Choisir un groupe pour {0}
בחירת קבוצה|Choose a group|اختيار مجموعة|Выбрать группу|Choisir un groupe
הרשמה לכל {0} הקורסים|Register for all {0} courses|التسجيل لكل المساقات ({0})|Записаться на все курсы ({0})|S’inscrire aux {0} cours
אין קורסים שממתינים לרישום|No courses are waiting for registration|لا توجد مساقات بانتظار التسجيل|Нет курсов, ожидающих записи|Aucun cours en attente d’inscription
קורס שמוסיפים למערכת השעות מופיע כאן, עם הקבוצה שנבחרה.|A course added to the timetable appears here, with the chosen group.|المساق الذي يُضاف إلى الجدول يظهر هنا مع المجموعة المختارة.|Курс, добавленный в расписание, появится здесь с выбранной группой.|Un cours ajouté à l’emploi du temps apparaît ici, avec le groupe choisi.
לקטלוג הקורסים|To the course catalogue|إلى دليل المساقات|К каталогу курсов|Vers le catalogue
נעוצים ב-SAP|Pinned in SAP|مثبّتة في SAP|Закреплены в SAP|Épinglés dans SAP
מביא את הקורסים הנעוצים מ-SAP...|Loading the pinned courses from SAP...|يتم جلب المساقات المثبّتة من SAP...|Загружаю закреплённые курсы из SAP...|Chargement des cours épinglés depuis SAP...
אין קורסים נעוצים בסמסטר הזה|No pinned courses in this semester|لا توجد مساقات مثبّتة في هذا الفصل|В этом семестре нет закреплённых курсов|Aucun cours épinglé ce semestre
בקטלוג פותחים קורס ולוחצים "נעיצה ב-SAP", והוא נשמר כאן לקראת הרישום.|Open a course in the catalogue and press “Pin in SAP”, and it is kept here for registration.|افتحوا مساقًا في الدليل واضغطوا "تثبيت في SAP"، فيُحفظ هنا تمهيدًا للتسجيل.|Откройте курс в каталоге и нажмите «Закрепить в SAP» — он сохранится здесь до записи.|Ouvrez un cours dans le catalogue et cliquez sur « Épingler dans SAP » : il est gardé ici pour l’inscription.
הסמסטר הזה הסתיים.|This semester is over.|انتهى هذا الفصل.|Этот семестр закончился.|Ce semestre est terminé.
פותחים קורס כדי לבחור קבוצה, להירשם או להסיר את הנעיצה.|Open a course to choose a group, register or unpin it.|افتحوا مساقًا لاختيار مجموعة أو التسجيل أو إزالة التثبيت.|Откройте курс, чтобы выбрать группу, записаться или открепить его.|Ouvrez un cours pour choisir un groupe, vous inscrire ou le désépingler.
לא הצלחתי לקבל את המבחנים מ-SAP.|The exams could not be loaded from SAP.|تعذّر الحصول على الامتحانات من SAP.|Не удалось получить экзамены из SAP.|Impossible de récupérer les examens depuis SAP.
מביא את המבחנים שלך מ-SAP...|Loading your exams from SAP...|يتم جلب امتحاناتك من SAP...|Загружаю ваши экзамены из SAP...|Chargement de vos examens depuis SAP...
אין מבחנים קרובים|No coming exams|لا توجد امتحانات قريبة|Ближайших экзаменов нет|Aucun examen à venir
מבחנים ובחני אמצע של הקורסים שלך יופיעו כאן כשיפורסמו ב-SAP.|Exams and midterms of your courses will appear here once SAP publishes them.|ستظهر هنا امتحانات مساقاتك وامتحانات منتصف الفصل عند نشرها في SAP.|Экзамены и промежуточные работы ваших курсов появятся здесь после публикации в SAP.|Les examens et partiels de vos cours apparaîtront ici dès leur publication dans SAP.
העדכון האחרון מ-SAP נכשל, ומוצג המידע הקודם.|The last update from SAP failed, and the previous information is shown.|فشل آخر تحديث من SAP، وتُعرض المعلومات السابقة.|Последнее обновление из SAP не удалось, показаны прежние данные.|La dernière mise à jour depuis SAP a échoué ; les informations précédentes sont affichées.
החדר מופיע כאן ברגע ש-SAP משבץ אותו, והוא עוד יכול להשתנות. כדאי לבדוק שוב ביום המבחן.|The room appears here as soon as SAP assigns it, and may still change. Check again on the day of the exam.|تظهر القاعة هنا حال تحديدها في SAP، وقد تتغيّر. يُستحسن الفحص مجددًا يوم الامتحان.|Аудитория появится здесь, как только SAP её назначит, и ещё может измениться. Проверьте снова в день экзамена.|La salle apparaît ici dès que SAP l’attribue et peut encore changer. Vérifiez à nouveau le jour de l’examen.
השעה עוד לא פורסמה|The hour is not published yet|لم تُنشر الساعة بعد|Время ещё не опубликовано|L’heure n’est pas encore publiée
מחר|tomorrow|غدًا|завтра|demain
בעוד {0} ימים|in {0} days|بعد {0} أيام|через {0} дн.|dans {0} jours
היום|today|اليوم|сегодня|aujourd’hui
ההרשמה למבחן ב-SAP: {0} עד {1}|Exam sign-up in SAP: {0} to {1}|التسجيل للامتحان في SAP: {0} حتى {1}|Запись на экзамен в SAP: {0} – {1}|Inscription à l’examen dans SAP : {0} au {1}
חדר|Room|قاعة|Аудитория|Salle
עם תוספת זמן|with extra time|مع وقت إضافي|с доп. временем|avec temps supplémentaire
החדר עוד לא פורסם|The room is not published yet|لم تُنشر القاعة بعد|Аудитория ещё не опубликована|La salle n’est pas encore publiée
קורס אחד|1 course|مساق واحد|1 курс|1 cours
{0} קורסים|{0} courses|{0} مساقات|Курсов: {0}|{0} cours
נפתח בלשונית חדשה|Opens in a new tab|يُفتح في علامة تبويب جديدة|Откроется в новой вкладке|S’ouvre dans un nouvel onglet
לא הצלחתי לקבל את הסמסטרים מ-SAP.|The semesters could not be loaded from SAP.|تعذّر الحصول على الفصول من SAP.|Не удалось получить семестры из SAP.|Impossible de récupérer les semestres depuis SAP.
טוען סמסטרים...|Loading semesters...|يتم تحميل الفصول...|Загружаю семестры...|Chargement des semestres...
פקולטה|Faculty|الكلية|Факультет|Faculté
כל הפקולטות|All faculties|كل الكليات|Все факультеты|Toutes les facultés
כל הסיווגים|All categories|كل التصنيفات|Все категории|Toutes les catégories
הסיווגים נטענים...|Loading categories...|يتم تحميل التصنيفات...|Загружаю категории...|Chargement des catégories...
מיון|Sort|ترتيب|Сортировка|Tri
ללא מיון|Not sorted|بدون ترتيب|Без сортировки|Sans tri
ממוצע מנמוך לגבוה|Average, low to high|المعدل من الأدنى إلى الأعلى|Средний балл по возрастанию|Moyenne croissante
ממוצע מגבוה לנמוך|Average, high to low|المعدل من الأعلى إلى الأدنى|Средний балл по убыванию|Moyenne décroissante
SAP לא מסמן קורסי בחירה חופשית. אלה הקורסים שלא מופיעים בתוכנית הלימודים שלך, ואלה שסיווגת כך.|SAP does not mark free electives. These are the courses outside your study plan, and those you categorised so.|لا يشير SAP إلى مساقات الاختيار الحر. هذه هي المساقات غير الموجودة في برنامجك، وتلك التي صنّفتها كذلك.|SAP не отмечает курсы свободного выбора. Это курсы вне вашей программы и те, что вы так обозначили.|SAP ne signale pas les options libres. Ce sont les cours hors de votre programme et ceux que vous avez classés ainsi.
טעינת ממוצעים|Loading averages|تحميل المعدلات|Загрузка средних баллов|Chargement des moyennes
מביא ממוצעים: {0} מתוך {1}|Loading averages: {0} of {1}|يتم جلب المعدلات: {0} من {1}|Загружаю средние баллы: {0} из {1}|Chargement des moyennes : {0} sur {1}
לפי הממוצע בסמסטר האחרון שיש עליו נתונים.|By the average in the last semester with data.|حسب المعدل في آخر فصل تتوفر عنه معطيات.|По среднему баллу последнего семестра с данными.|Selon la moyenne du dernier semestre disponible.
קורס אחד בלי ממוצע מופיע בסוף.|1 course without an average is at the end.|مساق واحد بلا معدل يظهر في النهاية.|1 курс без среднего балла — в конце.|1 cours sans moyenne est à la fin.
{0} קורסים בלי ממוצע מופיעים בסוף.|{0} courses without an average are at the end.|{0} مساقات بلا معدل تظهر في النهاية.|Курсы без среднего балла ({0}) — в конце.|{0} cours sans moyenne sont à la fin.
ממוצע אחד לא נטען.|1 average did not load.|لم يُحمَّل معدل واحد.|1 средний балл не загрузился.|1 moyenne n’a pas été chargée.
{0} ממוצעים לא נטענו.|{0} averages did not load.|لم تُحمَّل {0} معدلات.|Не загрузилось средних баллов: {0}.|{0} moyennes n’ont pas été chargées.
טוען קורסים...|Loading courses...|يتم تحميل المساقات...|Загружаю курсы...|Chargement des cours...
לא הצלחתי לקבל את הקורסים מ-SAP.|The courses could not be loaded from SAP.|تعذّر الحصول على المساقات من SAP.|Не удалось получить курсы из SAP.|Impossible de récupérer les cours depuis SAP.
תוצאה אחת|1 result|نتيجة واحدة|1 результат|1 résultat
{0} תוצאות|{0} results|{0} نتائج|Результатов: {0}|{0} résultats
הצגת עוד קורסים|Show more courses|عرض المزيد من المساقات|Показать ещё курсы|Afficher plus de cours
תוצאות חיפוש|Search results|نتائج البحث|Результаты поиска|Résultats
טוען קבוצות...|Loading groups...|يتم تحميل المجموعات...|Загружаю группы...|Chargement des groupes...
מקום פנוי אחד|1 free place|مكان شاغر واحد|1 свободное место|1 place libre
{0} מקומות פנויים|{0} free places|{0} أماكن شاغرة|Свободных мест: {0}|{0} places libres
אין מקום פנוי|No free places|لا يوجد مكان شاغر|Нет мест|Aucune place libre
מתוך {0}|of {0}|من {0}|из {0}|sur {0}
, {0} בהמתנה|, {0} waiting|، {0} في الانتظار|, в очереди: {0}|, {0} en attente
המקומות הפנויים לא נטענו|The free places did not load|لم تُحمَّل الأماكن الشاغرة|Свободные места не загрузились|Les places libres n’ont pas été chargées
רשום ב-SAP|Registered in SAP|مسجّل في SAP|Запись в SAP|Inscrit dans SAP
אין שעות|No hours|لا توجد ساعات|Нет часов|Pas d’horaires
לא סדיר|Irregular|غير منتظم|Нерегулярно|Irrégulier
סגל לא פורסם|Staff not published|لم يُنشر الطاقم|Преподаватели не указаны|Enseignants non publiés
חופף עם {0}|Overlaps with {0}|يتداخل مع {0}|Пересекается с: {0}|Chevauche {0}
במערכת|In the timetable|في الجدول|В расписании|Dans l’emploi du temps
הוספה למערכת|Add to timetable|إضافة إلى الجدول|В расписание|Ajouter
קבוצה {0}: {1}|Group {0}: {1}|مجموعة {0}: {1}|Группа {0}: {1}|Groupe {0} : {1}
SAP לא פרסם עדיין קבוצות לקורס בסמסטר הזה.|SAP has not published groups for this course in this semester yet.|لم ينشر SAP بعد مجموعات للمساق في هذا الفصل.|SAP ещё не опубликовал группы этого курса на семестр.|SAP n’a pas encore publié de groupes pour ce cours ce semestre.
שמירה בתכנון|Keep in the plan|حفظ في التخطيط|Сохранить в плане|Garder dans le plan
לא הצלחתי לטעון את הקבוצות.|The groups could not be loaded.|تعذّر تحميل المجموعات.|Не удалось загрузить группы.|Impossible de charger les groupes.
מ-SAP|From SAP|من SAP|Из SAP|De SAP
בתכנון|Planned|في التخطيط|В плане|Prévu
הקבוצה נטענת|Loading the group|يتم تحميل المجموعة|Группа загружается|Chargement du groupe
בתכנון {0}|planned {0}|في التخطيط {0}|в плане {0}|prévu {0}
ממוצע|Average|المعدل|Средний балл|Moyenne
אין ממוצע|No average|لا يوجد معدل|Нет среднего балла|Pas de moyenne
{0} נק"ז|{0} credits|{0} نقاط|{0} з. е.|{0} crédits
ממוצע הקורס|Course average|معدل المساق|Средний балл курса|Moyenne du cours
טוען...|Loading...|يتم التحميل...|Загружаю...|Chargement...
מבחנים|Exams|الامتحانات|Экзамены|Examens
סיווג הנק"ז|Credit category|تصنيف النقاط|Категория з. е.|Catégorie des crédits
לא הצלחתי לטעון|Could not load|تعذّر التحميل|Не удалось загрузить|Chargement impossible
אין נתונים במאגר|No data|لا توجد معطيات|Нет данных|Aucune donnée
לא פורסם|Not published|لم يُنشر|Не опубликовано|Non publié
מועד א:|First sitting:|موعد أ:|Срок A:|Session A :
מועד ב:|Second sitting:|موعد ب:|Срок B:|Session B :
{0}:|{0}:|{0}:|{0}:|{0} :
המערכת לסמסטר הזה ריקה|The timetable for this semester is empty|جدول هذا الفصل فارغ|Расписание на этот семестр пустое|L’emploi du temps de ce semestre est vide
בוחרים קורסים בקטלוג, ואז מתאימים לכל אחד קבוצה. התכנון נשמר לבד.|Choose courses in the catalogue, then a group for each. The plan is saved by itself.|اختاروا مساقات من الدليل ثم مجموعة لكل منها. يُحفظ التخطيط تلقائيًا.|Выберите курсы в каталоге, затем группу для каждого. План сохраняется сам.|Choisissez des cours dans le catalogue, puis un groupe pour chacun. Le plan est enregistré automatiquement.
לכל הקורסים נבחרה קבוצה. לחיצה על קורס מציגה את הקבוצות האחרות שלו.|Every course has a group. Press a course to see its other groups.|اختيرت مجموعة لكل المساقات. الضغط على مساق يعرض مجموعاته الأخرى.|Для всех курсов выбрана группа. Нажмите на курс, чтобы увидеть другие группы.|Chaque cours a un groupe. Cliquez sur un cours pour voir ses autres groupes.
נבחרה קבוצה ל-{0} מתוך {1} קורסים. לחיצה על קורס מציגה את כל הקבוצות שלו.|{0} of {1} courses have a group. Press a course to see all its groups.|اختيرت مجموعة لـ{0} من {1} مساقات. الضغط على مساق يعرض كل مجموعاته.|Группа выбрана для {0} из {1} курсов. Нажмите на курс, чтобы увидеть все группы.|{0} cours sur {1} ont un groupe. Cliquez sur un cours pour voir tous ses groupes.
בלי שעות קבועות: {0}.|Without fixed hours: {0}.|بدون ساعات ثابتة: {0}.|Без постоянных часов: {0}.|Sans horaires fixes : {0}.
הקבוצות של {0}|Groups of {0}|مجموعات {0}|Группы курса {0}|Groupes de {0}
אין שיעורים ביום {0}.|No classes on {0}.|لا دروس يوم {0}.|Занятий нет: {0}.|Pas de cours : {0}.
בחירת קבוצה {0}|Choose group {0}|اختيار المجموعة {0}|Выбрать группу {0}|Choisir le groupe {0}
התאמה אישית|Personalise|تخصيص|Настройка|Personnaliser
מראה: {0}. לחיצה מחליפה|Appearance: {0}. Press to change|المظهر: {0}. الضغط يغيّر|Вид: {0}. Нажмите, чтобы сменить|Apparence : {0}. Cliquer pour changer
מראה: {0}|Appearance: {0}|المظهر: {0}|Вид: {0}|Apparence : {0}
אוטומטי, לפי המחשב|automatic, like the computer|تلقائي، حسب الحاسوب|авто, как в системе|automatique, comme l’ordinateur
אוטומטי, לפי המכשיר|automatic, like the device|تلقائي، حسب الجهاز|авто, как в системе|automatique, comme l’appareil
בהיר|light|فاتح|светлый|clair
כהה|dark|داكن|тёмный|sombre
התנתקות|Log off|تسجيل الخروج|Выйти|Déconnexion
ל-SAP הרגיל|To regular SAP|إلى SAP العادي|В обычный SAP|Vers SAP classique
צור קשר|Contact us|اتصل بنا|Связаться с нами|Nous contacter
נפתח מייל אלינו באפליקציית המייל שלך. אפשר לכתוב כל דבר, לצרף צילום מסך ולשלוח.|An email to us has opened in your mail app. Write anything you like, attach a screenshot if you want, and send it.|فُتحت رسالة إلينا في تطبيق البريد لديك. يمكن كتابة أي شيء وإرفاق لقطة شاشة ثم الإرسال.|В вашем почтовом приложении открыто письмо нам. Напишите что угодно, при желании приложите снимок экрана и отправьте.|Un e-mail pour nous est ouvert dans votre application de messagerie. Écrivez ce que vous voulez, joignez une capture si besoin, puis envoyez.
לא נפתח? אפשר לכתוב אל:|It did not open? You can write to:|لم تُفتح؟ يمكن الكتابة إلى:|Не открылось? Можно написать на:|Rien ne s’est ouvert ? Vous pouvez écrire à :
פתיחה בתוכנת המייל|Open in the mail app|فتح في تطبيق البريد|Открыть в почтовой программе|Ouvrir dans l’application mail
חלון הרישום|Registration window|فترة التسجيل|Окно записи|Période d’inscription
סיכום הנק"ז|Credit summary|ملخص النقاط|Сводка з. е.|Résumé des crédits
הקורסים|The courses|المساقات|Курсы|Les cours
חזרה במסך|Back in this screen|رجوع في الشاشة|Назад на экране|Retour dans l’écran
טעינה מחדש|Reload|إعادة تحميل|Перезагрузить|Recharger
פותח את המסך מ-SAP...|Opening the screen from SAP...|يتم فتح الشاشة من SAP...|Открываю экран SAP...|Ouverture de l’écran SAP...
מחזיקים Shift ולוחצים על מה שרוצים להוסיף|Hold Shift and click what you want to add|اضغطوا Shift وانقروا على ما تريدون إضافته|Удерживая Shift, нажмите на то, что хотите добавить|Maintenez Maj et cliquez sur ce que vous voulez ajouter
לחיצה בלי Shift פותחת מסכים ב-SAP כרגיל, עד שמגיעים למה שמחפשים.|A click without Shift opens SAP screens as usual, until you reach what you are looking for.|النقر بدون Shift يفتح شاشات SAP كالمعتاد، حتى تصلوا إلى ما تبحثون عنه.|Нажатие без Shift открывает экраны SAP как обычно, пока не найдёте нужное.|Un clic sans Maj ouvre les écrans de SAP comme d’habitude, jusqu’à trouver ce que vous cherchez.
CrackPie יזוז הצידה. מחזיקים Shift ולוחצים ב-SAP על מה שרוצים, והוא יתווסף לסרגל הצד.|CrackPie will step aside. Hold Shift and click what you want in SAP, and it is added to the side bar.|سيتنحّى CrackPie جانبًا. اضغطوا Shift وانقروا في SAP على ما تريدون فيُضاف إلى الشريط الجانبي.|CrackPie отойдёт в сторону. Удерживая Shift, нажмите в SAP на нужное, и оно появится на боковой панели.|CrackPie s’écarte. Maintenez Maj et cliquez dans SAP sur ce que vous voulez : c’est ajouté à la barre latérale.
לוחצים על מה שרוצים להוסיף|Press what you want to add|اضغطوا على ما تريدون إضافته|Нажмите на то, что хотите добавить|Cliquez sur ce que vous voulez ajouter
הלחיצה לא תפתח אותו. הלשוניות למעלה, כמו Campus, עדיין מחליפות מסך.|The press will not open it. The tabs above, like Campus, still change screens.|لن تفتحه الضغطة. علامات التبويب في الأعلى، مثل Campus، ما زالت تبدّل الشاشات.|Нажатие его не откроет. Вкладки сверху, например Campus, по-прежнему переключают экраны.|Le clic ne l’ouvrira pas. Les onglets du haut, comme Campus, changent toujours d’écran.
ביטול|Cancel|إلغاء|Отмена|Annuler
הוספת המסך הפתוח: {0}|Add the open screen: {0}|إضافة الشاشة المفتوحة: {0}|Добавить открытый экран: {0}|Ajouter l’écran ouvert : {0}
זה לא קישור למסך, ולכן אי אפשר להוסיף אותו. אפשר לבחור כרטיסייה, קישור או את המסך הפתוח.|This is not a link to a screen, so it cannot be added. Choose a tile, a link or the open screen.|هذا ليس رابطًا لشاشة ولذلك لا يمكن إضافته. يمكن اختيار بطاقة أو رابط أو الشاشة المفتوحة.|Это не ссылка на экран, добавить её нельзя. Выберите плитку, ссылку или открытый экран.|Ce n’est pas un lien vers un écran, il ne peut pas être ajouté. Choisissez une vignette, un lien ou l’écran ouvert.
סרגל הצד|the side bar|الشريط الجانبي|боковая панель|la barre latérale
"{0}" נוסף ל{1}.|“{0}” was added to {1}.|أُضيف "{0}" إلى {1}.|«{0}» добавлено: {1}.|« {0} » a été ajouté : {1}.
תפריט|Menu|القائمة|Меню|Menu
"{0}" כבר נמצא ב{1}.|“{0}” is already in {1}.|"{0}" موجود أصلًا في {1}.|«{0}» уже есть: {1}.|« {0} » est déjà présent : {1}.
SAP לא מציג את המסך הזה בתוך CrackPie.|SAP does not show this screen inside CrackPie.|لا يعرض SAP هذه الشاشة داخل CrackPie.|SAP не показывает этот экран внутри CrackPie.|SAP n’affiche pas cet écran dans CrackPie.
פתיחה בלשונית חדשה|Open in a new tab|فتح في علامة تبويب جديدة|Открыть в новой вкладке|Ouvrir dans un nouvel onglet
סיום ההתאמה|Finish|إنهاء التخصيص|Завершить настройку|Terminer
להתאמה אישית|Personalise|للتخصيص|Настроить|Personnaliser
חיפוש קורס לפי שם או מספר|Search for a course by name or number|البحث عن مساق بالاسم أو الرقم|Поиск курса по названию или номеру|Chercher un cours par nom ou numéro
סידור הסרגל העליון|Arrange the top bar|ترتيب الشريط العلوي|Порядок верхней панели|Organiser la barre du haut
בחירת קיצור מ-SAP|Choose a shortcut from SAP|اختيار اختصار من SAP|Выбрать ярлык из SAP|Choisir un raccourci dans SAP
סמסטר|Semester|الفصل|Семестр|Semestre
מסכים|Screens|الشاشات|Экраны|Écrans
לעמוד הראשי|To the main page|إلى الصفحة الرئيسية|На главную|Vers la page principale
להיספר במונה היומי|Be counted in the daily counter|الاحتساب في العدّاد اليومي|Учитывать меня в ежедневном счётчике|Être compté dans le compteur quotidien
פעם ביום נשלח למפתחים שמישהו פתח את CrackPie, ובאיזה סוג מכשיר. לא נשלח מי, ולא שום דבר מ-SAP.|Once a day the developers are told that someone opened CrackPie, and on what kind of device. Not who, and nothing from SAP.|مرة في اليوم يُرسل إلى المطوّرين أن شخصًا ما فتح CrackPie ونوع الجهاز. لا يُرسل مَن هو، ولا أي شيء من SAP.|Раз в день разработчикам отправляется, что кто-то открыл CrackPie, и тип устройства. Не отправляется, кто это, и ничего из SAP.|Une fois par jour, les développeurs apprennent que quelqu’un a ouvert CrackPie, et sur quel type d’appareil. Ni qui, ni rien de SAP.
לפתוח אחרי התחברות|Open after sign-in|الفتح بعد تسجيل الدخول|Открывать после входа|Ouvrir après la connexion
פתיחת CrackPie (Alt+S)|Open CrackPie (Alt+S)|فتح CrackPie ‏(Alt+S)|Открыть CrackPie (Alt+S)|Ouvrir CrackPie (Alt+S)
מביא מ-SAP...|Loading from SAP...|يتم الجلب من SAP...|Загружаю из SAP...|Chargement depuis SAP...
חסר: {0}.|Missing: {0}.|ناقص: {0}.|Не заполнено: {0}.|Manquant : {0}.
שדה חובה, וצריך למלא אותו.|This field is required.|حقل إلزامي ويجب ملؤه.|Обязательное поле, его нужно заполнить.|Ce champ est obligatoire.
המילוי התחיל, ועוד לא נשלח|Started, not sent yet|بدأت التعبئة ولم تُرسل بعد|Начато, но не отправлено|Commencé, pas encore envoyé
המשך: {0}|Continue: {0}|متابعة: {0}|Продолжить: {0}|Continuer : {0}
המשך|Continue|متابعة|Продолжить|Continuer
מחיקה: {0}|Delete: {0}|حذف: {0}|Удалить: {0}|Supprimer : {0}
מחיקה|Delete|حذف|Удалить|Supprimer
בקשה אחרת|Another request|طلب آخر|Другое заявление|Autre demande
בקשות שלא הוגשו|Requests not submitted|طلبات لم تُقدَّم|Неподанные заявления|Demandes non envoyées
לא הצלחתי לקבל את הבקשות מ-SAP.|The requests could not be loaded from SAP.|تعذّر الحصول على الطلبات من SAP.|Не удалось получить заявления из SAP.|Impossible de récupérer les demandes depuis SAP.
בטיפול|In progress|قيد المعالجة|В обработке|En traitement
הסתיימו|Finished|انتهت|Завершены|Terminées
עוד לא הגשת בקשות.|You have not submitted requests yet.|لم تقدّم طلبات بعد.|Вы ещё не подавали заявлений.|Vous n’avez pas encore envoyé de demande.
מביא את המסמכים מ-SAP...|Loading the documents from SAP...|يتم جلب المستندات من SAP...|Загружаю документы из SAP...|Chargement des documents depuis SAP...
צפייה ב{0}|View {0}|عرض {0}|Просмотр: {0}|Voir {0}
צפייה|View|عرض|Просмотр|Voir
לבקשות האחרונות שאושרו עוד לא צורפו מסמכים.|No documents are attached to the recently approved requests yet.|لم تُرفق مستندات بعد بالطلبات الأخيرة المقبولة.|К недавно одобренным заявлениям документы ещё не приложены.|Aucun document n’est encore joint aux dernières demandes approuvées.
הצגת כל {0} המסמכים|Show all {0} documents|عرض كل المستندات ({0})|Показать все документы ({0})|Afficher les {0} documents
הצגת פחות מסמכים|Show fewer documents|عرض مستندات أقل|Показать меньше документов|Afficher moins de documents
חלק מהמסמכים לא נטענו.|Some documents did not load.|بعض المستندات لم تُحمَّل.|Часть документов не загрузилась.|Certains documents n’ont pas été chargés.
מסמכים שאושרו|Approved documents|مستندات مقبولة|Одобренные документы|Documents approuvés
אישורים ותדפיסים|Certificates and transcripts|شهادات وكشوف|Справки и выписки|Attestations et relevés
הזמנת {0}|Order {0}|طلب {0}|Заказать: {0}|Commander {0}
מביא את רשימת האישורים...|Loading the list of certificates...|يتم جلب قائمة الشهادات...|Загружаю список справок...|Chargement de la liste des attestations...
SAP לא מציע כרגע אישורים להזמנה.|SAP offers no certificates right now.|لا يعرض SAP حاليًا شهادات للطلب.|SAP сейчас не предлагает справок.|SAP ne propose pas d’attestations pour le moment.
רשימת האישורים לא נטענה. אפשר להגיש דרך "בקשה אחרת".|The list of certificates did not load. You can submit through “Another request”.|لم تُحمَّل قائمة الشهادات. يمكن التقديم عبر "طلب آخر".|Список справок не загрузился. Можно подать через «Другое заявление».|La liste des attestations n’a pas été chargée. Passez par « Autre demande ».
איזה אישור צריך?|Which certificate do you need?|أي شهادة تحتاج؟|Какая справка нужна?|De quelle attestation avez-vous besoin ?
הזמנה|Order|طلب|Заказать|Commander
הבקשה תוגש ל-SAP. כשהיא תאושר, המסמך יופיע כאן תחת "מסמכים שאושרו".|The request will be submitted to SAP. Once approved, the document will appear here under “Approved documents”.|سيُقدَّم الطلب إلى SAP. عند قبوله سيظهر المستند هنا تحت "مستندات مقبولة".|Заявление будет подано в SAP. После одобрения документ появится здесь в разделе «Одобренные документы».|La demande sera envoyée à SAP. Une fois approuvée, le document apparaîtra ici sous « Documents approuvés ».
מספר הבקשה: {0}.|Request number: {0}.|رقم الطلب: {0}.|Номер заявления: {0}.|Numéro de la demande : {0}.
הבקשה הוגשה.|The request was submitted.|قُدّم الطلب.|Заявление подано.|La demande a été envoyée.
הצגת כל {0} הבקשות|Show all {0} requests|عرض كل الطلبات ({0})|Показать все заявления ({0})|Afficher les {0} demandes
{0} בקשות, האחרונה ב-{1}|{0} requests, the last on {1}|{0} طلبات، آخرها في {1}|Заявлений: {0}, последнее {1}|{0} demandes, la dernière le {1}
SAP לא מאפשר לצפות בפרטי הבקשה הזאת.|SAP does not allow viewing the details of this request.|لا يسمح SAP بعرض تفاصيل هذا الطلب.|SAP не позволяет посмотреть это заявление.|SAP ne permet pas de voir cette demande.
לא הצלחתי לקבל את פרטי הבקשה מ-SAP.|The details of the request could not be loaded from SAP.|تعذّر الحصول على تفاصيل الطلب من SAP.|Не удалось получить детали заявления из SAP.|Impossible de récupérer les détails de la demande depuis SAP.
מספר {0}|Number {0}|رقم {0}|Номер {0}|Numéro {0}
עוד לא צורף קובץ|No file attached yet|لم يُرفق ملف بعد|Файл ещё не приложен|Aucun fichier joint
צירוף קובץ: {0}|Attach a file: {0}|إرفاق ملف: {0}|Приложить файл: {0}|Joindre un fichier : {0}
צירוף הקובץ|Attach the file|إرفاق الملف|Приложить файл|Joindre le fichier
{0} יישלח ל-SAP.|{0} will be sent to SAP.|سيُرسل {0} إلى SAP.|{0} будет отправлен в SAP.|{0} sera envoyé à SAP.
הקובץ צורף. אחרי שכל הקבצים צורפו, צריך לשלוח את ההשלמה.|The file was attached. Once all the files are attached, send the completion.|أُرفق الملف. بعد إرفاق كل الملفات يجب إرسال الاستكمال.|Файл приложен. Когда приложены все файлы, отправьте дополнение.|Le fichier est joint. Une fois tous les fichiers joints, envoyez le complément.
החלפת הקובץ|Replace the file|استبدال الملف|Заменить файл|Remplacer le fichier
בחירת קובץ: {0}|Choose a file: {0}|اختيار ملف: {0}|Выбрать файл: {0}|Choisir un fichier : {0}
בחירת קובץ|Choose a file|اختيار ملف|Выбрать файл|Choisir un fichier
ביטול הבקשה: {0}|Cancel the request: {0}|إلغاء الطلب: {0}|Отменить заявление: {0}|Annuler la demande : {0}
ביטול הבקשה|Cancel the request|إلغاء الطلب|Отменить заявление|Annuler la demande
בקשה מספר {0} תבוטל ב-SAP.|Request number {0} will be cancelled in SAP.|سيُلغى الطلب رقم {0} في SAP.|Заявление номер {0} будет отменено в SAP.|La demande numéro {0} sera annulée dans SAP.
הבקשה בוטלה.|The request was cancelled.|أُلغي الطلب.|Заявление отменено.|La demande a été annulée.
אישור ההחלטה|Confirm the decision|تأكيد القرار|Подтвердить решение|Confirmer la décision
אישור|Confirm|تأكيد|Подтвердить|Confirmer
האישור של בקשה מספר {0} יישלח ל-SAP.|The confirmation of request number {0} will be sent to SAP.|سيُرسل تأكيد الطلب رقم {0} إلى SAP.|Подтверждение заявления номер {0} будет отправлено в SAP.|La confirmation de la demande numéro {0} sera envoyée à SAP.
האישור נשלח.|The confirmation was sent.|أُرسل التأكيد.|Подтверждение отправлено.|La confirmation a été envoyée.
שליחת ההשלמה|Send the completion|إرسال الاستكمال|Отправить дополнение|Envoyer le complément
הקבצים שצורפו לבקשה מספר {0} יישלחו לבדיקה.|The files attached to request number {0} will be sent for review.|ستُرسل الملفات المرفقة بالطلب رقم {0} للفحص.|Файлы, приложенные к заявлению номер {0}, будут отправлены на проверку.|Les fichiers joints à la demande numéro {0} seront envoyés pour vérification.
ההשלמה נשלחה.|The completion was sent.|أُرسل الاستكمال.|Дополнение отправлено.|Le complément a été envoyé.
SAP לא צירף מסמכים לבקשה הזאת.|SAP did not attach documents to this request.|لم يرفق SAP مستندات بهذا الطلب.|SAP не приложил документов к этому заявлению.|SAP n’a joint aucun document à cette demande.
מסמכים נדרשים|Required documents|مستندات مطلوبة|Требуемые документы|Documents requis
מספר הבקשה {0}|Request number {0}|رقم الطلب {0}|Номер заявления {0}|Numéro de la demande {0}
בקשה חדשה|New request|طلب جديد|Новое заявление|Nouvelle demande
לכל סוגי הבקשות|All kinds of requests|كل أنواع الطلبات|Все виды заявлений|Tous les types de demandes
לבקשות שלי|To my requests|إلى طلباتي|К моим заявлениям|Vers mes demandes
SAP לא מציע כרגע בקשות להגשה.|SAP offers no requests to submit right now.|لا يعرض SAP حاليًا طلبات للتقديم.|SAP сейчас не предлагает заявлений.|SAP ne propose aucune demande pour le moment.
לא הצלחתי לקבל את סוגי הבקשות מ-SAP.|The kinds of requests could not be loaded from SAP.|تعذّر الحصول على أنواع الطلبات من SAP.|Не удалось получить виды заявлений из SAP.|Impossible de récupérer les types de demandes depuis SAP.
לאיזו תקופה הבקשה?|Which period is the request for?|لأي فترة الطلب؟|На какой период заявление?|Pour quelle période ?
פותח את הטופס...|Opening the form...|يتم فتح النموذج...|Открываю форму...|Ouverture du formulaire...
SAP לא פתח כרגע תקופה להגשת הבקשה הזאת.|SAP has no open period for this request right now.|لم يفتح SAP حاليًا فترة لتقديم هذا الطلب.|SAP сейчас не открыл период для этого заявления.|SAP n’a pas de période ouverte pour cette demande.
לא הצלחתי לקבל את התקופות מ-SAP.|The periods could not be loaded from SAP.|تعذّر الحصول على الفترات من SAP.|Не удалось получить периоды из SAP.|Impossible de récupérer les périodes depuis SAP.
לא הצלחתי לפתוח את הטופס. אפשר לנסות שוב.|The form could not be opened. You can try again.|تعذّر فتح النموذج. يمكن المحاولة مجددًا.|Не удалось открыть форму. Можно попробовать ещё раз.|Impossible d’ouvrir le formulaire. Vous pouvez réessayer.
בחירה|Choose|اختيار|Выберите|Choisir
אין אפשרויות|No options|لا توجد خيارات|Нет вариантов|Aucune option
בטופס הזה יש שדה ש-CrackPie עוד לא יודע להציג, ולכן אי אפשר להגיש אותו מכאן.|This form has a field that CrackPie cannot show yet, so it cannot be submitted from here.|في هذا النموذج حقل لا يستطيع CrackPie عرضه بعد، لذلك لا يمكن تقديمه من هنا.|В этой форме есть поле, которое CrackPie пока не умеет показывать, поэтому подать её отсюда нельзя.|Ce formulaire contient un champ que CrackPie ne sait pas encore afficher ; il ne peut pas être envoyé d’ici.
אחת הרשימות לא נטענה. אפשר לבחור שוב.|One of the lists did not load. Please choose again.|إحدى القوائم لم تُحمَّل. يمكن الاختيار من جديد.|Один из списков не загрузился. Выберите снова.|Une des listes n’a pas été chargée. Choisissez à nouveau.
חובה לצרף קובץ.|A file is required.|يجب إرفاق ملف.|Необходимо приложить файл.|Un fichier est obligatoire.
הקבצים יישלחו ל-SAP יחד עם הבקשה, אחרי האישור שלך.|The files will be sent to SAP with the request, after you confirm.|ستُرسل الملفات إلى SAP مع الطلب بعد تأكيدك.|Файлы уйдут в SAP вместе с заявлением после вашего подтверждения.|Les fichiers seront envoyés à SAP avec la demande, après votre confirmation.
לבקשה הזאת לא צריך לצרף מסמכים.|This request needs no documents.|لا حاجة لإرفاق مستندات بهذا الطلب.|К этому заявлению документы не нужны.|Aucun document n’est nécessaire pour cette demande.
הגשת הבקשה: {0}|Submit the request: {0}|تقديم الطلب: {0}|Подать заявление: {0}|Envoyer la demande : {0}
הגשת הבקשה|Submit the request|تقديم الطلب|Подать заявление|Envoyer la demande
הבקשה תישלח ל-SAP.|The request will be sent to SAP.|سيُرسل الطلب إلى SAP.|Заявление будет отправлено в SAP.|La demande sera envoyée à SAP.
הזמנת אורח חדש|Invite a new guest|دعوة ضيف جديد|Пригласить нового гостя|Inviter un nouveau visiteur
הזמנות שלא נשלחו|Invitations not sent|دعوات لم تُرسل|Неотправленные приглашения|Invitations non envoyées
אורח בלי שם|Guest without a name|ضيف بلا اسم|Гость без имени|Visiteur sans nom
חיפוש לפי שם אורח|Search by guest name|البحث باسم الضيف|Поиск по имени гостя|Chercher par nom de visiteur
חיפוש אורח|Search for a guest|البحث عن ضيف|Поиск гостя|Chercher un visiteur
רכב {0}|Car {0}|سيارة {0}|Машина {0}|Voiture {0}
עריכת ההזמנה של {0}|Edit the invitation of {0}|تعديل دعوة {0}|Изменить приглашение: {0}|Modifier l’invitation de {0}
עריכת הזמנה|Edit an invitation|تعديل دعوة|Изменение приглашения|Modifier une invitation
עריכה|Edit|تعديل|Изменить|Modifier
הזמנה חוזרת של {0}|Invite {0} again|دعوة {0} مجددًا|Пригласить снова: {0}|Réinviter {0}
הזמנה חוזרת|Invite again|دعوة مجددًا|Пригласить снова|Réinviter
לא נמצא אורח בשם הזה בחצי השנה האחרונה.|No guest with this name in the last six months.|لم يُعثر على ضيف بهذا الاسم في نصف السنة الأخير.|За последние полгода гостя с таким именем нет.|Aucun visiteur de ce nom ces six derniers mois.
הזמנה אחת|1 invitation|دعوة واحدة|1 приглашение|1 invitation
{0} הזמנות|{0} invitations|{0} دعوات|Приглашений: {0}|{0} invitations
ביקורים קרובים|Coming visits|زيارات قادمة|Предстоящие визиты|Visites à venir
ביקורים קודמים|Previous visits|زيارات سابقة|Прошлые визиты|Visites passées
בימים א-ה אורחים נכנסים בין 15:30 ל-24:00. בסופי שבוע ובחגים אין הגבלת שעה.|Sunday to Thursday guests enter between 15:30 and 24:00. On weekends and holidays there is no limit.|من الأحد إلى الخميس يدخل الضيوف بين 15:30 و-24:00. في نهايات الأسبوع والأعياد لا قيود.|С воскресенья по четверг гости въезжают с 15:30 до 24:00. В выходные и праздники ограничений нет.|Du dimanche au jeudi, les visiteurs entrent entre 15:30 et 24:00. Sans limite le week-end et les jours fériés.
אין הזמנות מחצי השנה האחרונה.|No invitations in the last six months.|لا توجد دعوات من نصف السنة الأخير.|За последние полгода приглашений нет.|Aucune invitation ces six derniers mois.
לא הצלחתי לקבל את ההזמנות מ-SAP.|The invitations could not be loaded from SAP.|تعذّر الحصول على الدعوات من SAP.|Не удалось получить приглашения из SAP.|Impossible de récupérer les invitations depuis SAP.
לכל ההזמנות|All invitations|كل الدعوات|Все приглашения|Toutes les invitations
מספר רכב|Car number|رقم السيارة|Номер машины|Numéro de voiture
אוטומטי|Automatic|تلقائي|Автоматически|Automatique
מחפש את הרכב במאגר הרישוי...|Looking up the car in the licence database...|يتم البحث عن السيارة في سجل الترخيص...|Ищу машину в реестре...|Recherche de la voiture dans le registre...
הרכב לא נמצא במאגר הרישוי. צריך למלא סוג וצבע ידנית.|The car is not in the licence database. Fill in the make and colour yourself.|لم تُوجد السيارة في سجل الترخيص. يجب ملء النوع واللون يدويًا.|Машина не найдена в реестре. Укажите марку и цвет вручную.|La voiture n’est pas dans le registre. Indiquez la marque et la couleur vous-même.
מאגר הרישוי לא ענה. צריך למלא סוג וצבע ידנית.|The licence database did not answer. Fill in the make and colour yourself.|لم يستجب سجل الترخيص. يجب ملء النوع واللون يدويًا.|Реестр не ответил. Укажите марку и цвет вручную.|Le registre n’a pas répondu. Indiquez la marque et la couleur vous-même.
מולא לפי מאגר הרישוי: {0}. כדאי לוודא שזה הרכב הנכון.|Filled in from the licence database: {0}. Check that this is the right car.|مُلئ حسب سجل الترخيص: {0}. يُستحسن التأكد من أنها السيارة الصحيحة.|Заполнено по реестру: {0}. Проверьте, что это та машина.|Rempli d’après le registre : {0}. Vérifiez que c’est la bonne voiture.
צבע הרכב|Car colour|لون السيارة|Цвет машины|Couleur de la voiture
סוג הרכב|Car make|نوع السيارة|Марка машины|Marque de la voiture
שם האורח|Guest name|اسم الضيف|Имя гостя|Nom du visiteur
טלפון בן 10 ספרות|a 10-digit phone number|هاتف من 10 أرقام|телефон из 10 цифр|un téléphone à 10 chiffres
טלפון|Phone|هاتف|Телефон|Téléphone
שדה חובה, מספר בן 10 ספרות.|Required, a 10-digit number.|حقل إلزامي، رقم من 10 أرقام.|Обязательное поле, номер из 10 цифр.|Obligatoire, un numéro à 10 chiffres.
תאריך הגעה|Arrival date|تاريخ الوصول|Дата приезда|Date d’arrivée
שדה חובה, מהיום והלאה.|Required, from today on.|حقل إلزامي، من اليوم فصاعدًا.|Обязательное поле, не раньше сегодняшнего дня.|Obligatoire, à partir d’aujourd’hui.
שעת הגעה|Arrival time|ساعة الوصول|Время приезда|Heure d’arrivée
מיקום, כדי ליצור פגישה|a location, to create a meeting|موقع، لإنشاء اجتماع|место, чтобы создать встречу|un lieu, pour créer un rendez-vous
מיקום|Location|الموقع|Место|Lieu
חובה כשיוצרים פגישה.|Required when creating a meeting.|إلزامي عند إنشاء اجتماع.|Обязательно при создании встречи.|Obligatoire pour créer un rendez-vous.
דוא"ל, כדי לשלוח אותו לאורח|an email address, to write to the guest|بريد إلكتروني، لإرساله إلى الضيف|почта, чтобы написать гостю|une adresse e-mail, pour écrire au visiteur
דוא"ל|Email|البريد الإلكتروني|Эл. почта|E-mail
חובה כששולחים לאורח דוא"ל.|Required when emailing the guest.|إلزامي عند إرسال بريد إلى الضيف.|Обязательно при отправке письма гостю.|Obligatoire pour envoyer un e-mail au visiteur.
הערות|Notes|ملاحظات|Примечания|Remarques
לשלוח לאורח דוא"ל|Email the guest|إرسال بريد إلى الضيف|Отправить гостю письмо|Envoyer un e-mail au visiteur
ליצור פגישה ב-Outlook|Create a meeting in Outlook|إنشاء اجتماع في Outlook|Создать встречу в Outlook|Créer un rendez-vous dans Outlook
שמירת השינויים|Save the changes|حفظ التغييرات|Сохранить изменения|Enregistrer les modifications
שליחת ההזמנה|Send the invitation|إرسال الدعوة|Отправить приглашение|Envoyer l’invitation
עדכון ההזמנה של {0}|Update the invitation of {0}|تحديث دعوة {0}|Обновить приглашение: {0}|Mettre à jour l’invitation de {0}
הגעה ב-{0} בשעה {1}, רכב {2}.|Arrival on {0} at {1}, car {2}.|الوصول في {0} الساعة {1}، سيارة {2}.|Приезд: {0} в {1}, машина {2}.|Arrivée le {0} à {1}, voiture {2}.
דוא"ל יישלח אל {0}.|An email will be sent to {0}.|سيُرسل بريد إلى {0}.|Письмо будет отправлено на {0}.|Un e-mail sera envoyé à {0}.
השינויים נשמרו.|The changes were saved.|حُفظت التغييرات.|Изменения сохранены.|Les modifications ont été enregistrées.
ההזמנה נשלחה.|The invitation was sent.|أُرسلت الدعوة.|Приглашение отправлено.|L’invitation a été envoyée.
הזזת {0}|Move {0}|نقل {0}|Переместить: {0}|Déplacer {0}
גרירה, או מקשי החיצים|Drag, or use the arrow keys|السحب أو مفاتيح الأسهم|Перетащите или используйте стрелки|Glisser, ou utiliser les flèches
הסרת {0} מסרגל הצד|Remove {0} from the side bar|إزالة {0} من الشريط الجانبي|Убрать с боковой панели: {0}|Retirer {0} de la barre latérale
הסרת {0} מהסרגל העליון|Remove {0} from the top bar|إزالة {0} من الشريط العلوي|Убрать с верхней панели: {0}|Retirer {0} de la barre du haut
הסרת {0} ממסך הקורסים|Remove {0} from the courses screen|إزالة {0} من شاشة المساقات|Убрать с экрана курсов: {0}|Retirer {0} de l’écran des cours
הסרת {0} מהסרגל למטה|Remove {0} from the bottom bar|إزالة {0} من الشريط السفلي|Убрать с нижней панели: {0}|Retirer {0} de la barre du bas
הסרת {0} ממסך הבית|Remove {0} from the home screen|إزالة {0} من الشاشة الرئيسية|Убрать с главного экрана: {0}|Retirer {0} de l’accueil
הסרה|Remove|إزالة|Убрать|Retirer
החלפת מקצועות|Substitute courses|استبدال مساقات|Замена курсов|Remplacer des cours
בקשה להחליף מקצוע בתואר במקצוע אחר|A request to replace a course in the degree with another|طلب لاستبدال مساق في اللقب بآخر|Заявление о замене курса в программе|Demande pour remplacer un cours du diplôme par un autre
הוספת קורסים לתואר|Add courses to the degree|إضافة مساقات إلى اللقب|Добавить курсы к степени|Ajouter des cours au diplôme
בקשה להוסיף קורסים לתואר|A request to add courses to the degree|طلب لإضافة مساقات إلى اللقب|Заявление о добавлении курсов к степени|Demande pour ajouter des cours au diplôme
בדיקת גמר תואר|Degree audit|فحص إنهاء اللقب|Проверка завершения степени|Bilan du diplôme
מה SAP דורש כדי לסיים את התואר|What SAP requires to finish the degree|ما يطلبه SAP لإنهاء اللقب|Что требует SAP для завершения степени|Ce que SAP exige pour terminer le diplôme
הפרטים שלי|My details|تفاصيلي|Мои данные|Mes coordonnées
כתובות, טלפון ופרטים אישיים|Addresses, phone and personal details|عناوين وهاتف وتفاصيل شخصية|Адреса, телефон и личные данные|Adresses, téléphone et informations personnelles
גמר לימודים|Graduation|إنهاء الدراسة|Окончание учёбы|Fin d’études
מצב תהליך סיום הלימודים|The status of the graduation process|حالة عملية إنهاء الدراسة|Состояние процесса окончания учёбы|L’état de la procédure de fin d’études
התזה שלי|My thesis|أطروحتي|Моя диссертация|Mon mémoire
תוכנית התזה והסטטוס שלה|The thesis plan and its status|خطة الأطروحة وحالتها|План диссертации и его статус|Le plan du mémoire et son statut
גיליון השעות שלי|My timesheet|سجل ساعاتي|Мой табель|Ma feuille d’heures
דיווח שעות, למי שעובד בטכניון|Reporting hours, for whoever works at the Technion|تسجيل ساعات للعاملين في التخنيون|Учёт часов для работающих в Технионе|Déclaration d’heures, pour ceux qui travaillent au Technion
אישור גיליונות שעות|Approve timesheets|اعتماد سجلات الساعات|Утверждение табелей|Approuver les feuilles d’heures
למי שמאשר שעות של עובדים|For those who approve hours of employees|لمن يعتمد ساعات العاملين|Для тех, кто утверждает часы сотрудников|Pour ceux qui approuvent les heures des employés
מסך של SAP|An SAP screen|شاشة من SAP|Экран SAP|Un écran SAP
סיום|Done|إنهاء|Готово|Terminé
החזרת {0} לסרגל העליון|Return {0} to the top bar|إعادة {0} إلى الشريط العلوي|Вернуть на верхнюю панель: {0}|Remettre {0} dans la barre du haut
החזרת {0} למסך הבית|Return {0} to the home screen|إعادة {0} إلى الشاشة الرئيسية|Вернуть на главный экран: {0}|Remettre {0} à l’accueil
החזרה|Return|إعادة|Вернуть|Remettre
גוררים לפי הנקודות. הכול נשמר לבד במכשיר הזה. הסידור של מסך רחב נשמר בנפרד.|Drag by the dots. Everything is saved by itself on this device. A wide screen has its own arrangement.|اسحبوا من النقاط. كل شيء يُحفظ تلقائيًا على هذا الجهاز. ترتيب الشاشة العريضة يُحفظ على حدة.|Перетаскивайте за точки. Всё сохраняется само на этом устройстве. Порядок широкого экрана хранится отдельно.|Glissez par les points. Tout est enregistré sur cet appareil. La disposition d’un écran large est séparée.
גוררים לפי הנקודות. הכול נשמר לבד, ולא משנה את התצוגה במסך רחב.|Drag by the dots. Everything is saved by itself, and a wide screen does not change.|اسحبوا من النقاط. كل شيء يُحفظ تلقائيًا ولا يغيّر العرض على شاشة عريضة.|Перетаскивайте за точки. Всё сохраняется само и не меняет вид на широком экране.|Glissez par les points. Tout est enregistré, sans changer l’affichage sur écran large.
הסרגל למטה|The bottom bar|الشريط السفلي|Нижняя панель|La barre du bas
הסרגל נגלל לצדדים. מה שלמעלה ברשימה מופיע בו ראשון.|The bar scrolls sideways. What is higher in the list comes first in it.|يمكن تمرير الشريط جانبيًا. ما يظهر أعلى القائمة يأتي أولًا فيه.|Панель прокручивается вбок. Чем выше в списке, тем раньше на панели.|La barre défile sur le côté. Le haut de la liste y vient en premier.
סרגל למטה|the bottom bar|الشريط السفلي|нижняя панель|la barre du bas
החזרת {0} לסרגל למטה|Return {0} to the bottom bar|إعادة {0} إلى الشريط السفلي|Вернуть на нижнюю панель: {0}|Remettre {0} dans la barre du bas
חזור|Back|رجوع|Назад|Retour
הוספת {0} לסרגל למטה|Add {0} to the bottom bar|إضافة {0} إلى الشريط السفلي|Добавить на нижнюю панель: {0}|Ajouter {0} à la barre du bas
מסך הבית|The home screen|الشاشة الرئيسية|Главный экран|L’accueil
הוספה|Add|إضافة|Добавить|Ajouter
רשימת המסכים של SAP לא נטענה.|The list of SAP screens did not load.|لم تُحمَّل قائمة شاشات SAP.|Список экранов SAP не загрузился.|La liste des écrans SAP n’a pas été chargée.
מביא את רשימת המסכים מ-SAP...|Loading the list of screens from SAP...|يتم جلب قائمة الشاشات من SAP...|Загружаю список экранов из SAP...|Chargement de la liste des écrans SAP...
בחירת קיצור מתוך SAP|Choose a shortcut inside SAP|اختيار اختصار من داخل SAP|Выбрать ярлык внутри SAP|Choisir un raccourci dans SAP
ביטול האיפוס|Undo the reset|إلغاء الاستعادة|Отменить сброс|Annuler la réinitialisation
חזרה לברירת המחדל|Back to the default|العودة إلى الوضع الافتراضي|Вернуть по умолчанию|Revenir aux réglages par défaut
שמות הקיצורים|Names of the shortcuts|أسماء الاختصارات|Названия ярлыков|Noms des raccourcis
שם הקיצור {0}|Name of the shortcut {0}|اسم الاختصار {0}|Название ярлыка {0}|Nom du raccourci {0}
נפתח בתוך CrackPie|Opens inside CrackPie|يُفتح داخل CrackPie|Откроется внутри CrackPie|S’ouvre dans CrackPie
הכול חזר לברירת המחדל.|Everything is back to the default.|عاد كل شيء إلى الوضع الافتراضي.|Всё возвращено к значениям по умолчанию.|Tout est revenu aux réglages par défaut.
ההתאמה שלך חזרה.|Your arrangement is back.|عاد تخصيصك.|Ваша настройка возвращена.|Votre disposition est rétablie.
הוספת {0} לסרגל הצד|Add {0} to the side bar|إضافة {0} إلى الشريط الجانبي|Добавить на боковую панель: {0}|Ajouter {0} à la barre latérale
הוספת {0} לסרגל העליון|Add {0} to the top bar|إضافة {0} إلى الشريط العلوي|Добавить на верхнюю панель: {0}|Ajouter {0} à la barre du haut
הוספת {0} למסך הקורסים|Add {0} to the courses screen|إضافة {0} إلى شاشة المساقات|Добавить на экран курсов: {0}|Ajouter {0} à l’écran des cours
גוררים את הכפתורים בסרגל הצד ואת הסיווגים בסרגל העליון למקום שנוח לך. איקס מסיר, ומכאן אפשר להחזיר. הכול נשמר לבד, בדפדפן הזה בלבד.|Drag the buttons in the side bar and the categories in the top bar to where you like them. The X removes, and from here they can return. Everything is saved by itself, in this browser only.|اسحبوا الأزرار في الشريط الجانبي والتصنيفات في الشريط العلوي إلى المكان المريح. علامة X تزيل، ومن هنا يمكن الإعادة. كل شيء يُحفظ تلقائيًا في هذا المتصفح فقط.|Перетаскивайте кнопки боковой панели и категории верхней куда удобно. Крестик убирает, а отсюда можно вернуть. Всё сохраняется само, только в этом браузере.|Glissez les boutons de la barre latérale et les catégories de la barre du haut où vous voulez. La croix retire, et tout peut revenir d’ici. Tout est enregistré, dans ce navigateur uniquement.
חסר לך משהו מ-SAP?|Missing something from SAP?|ينقصك شيء من SAP؟|Чего-то не хватает из SAP?|Il manque quelque chose de SAP ?
CrackPie יזוז הצידה. לוחצים ב-SAP על מה שרוצים, והוא יתווסף לסרגל הצד.|CrackPie will step aside. Press what you want in SAP, and it is added to the side bar.|سيتنحّى CrackPie جانبًا. انقروا في SAP على ما تريدون، فيُضاف إلى الشريط الجانبي.|CrackPie отойдёт в сторону. Нажмите в SAP на нужное, и оно появится на боковой панели.|CrackPie s’écarte. Touchez dans SAP ce que vous voulez : c’est ajouté à la barre latérale.
CrackPie יזוז הצידה. ב-SAP מחזיקים Shift או Ctrl ולוחצים על מה שרוצים, והוא יתווסף לסרגל הצד בעיצוב של CrackPie.|CrackPie will step aside. In SAP, hold Shift or Ctrl and press what you want, and it is added to the side bar in CrackPie’s design.|سيتنحّى CrackPie جانبًا. في SAP اضغطوا مع الاستمرار على Shift أو Ctrl وانقروا ما تريدون، فيُضاف إلى الشريط الجانبي بتصميم CrackPie.|CrackPie отойдёт в сторону. В SAP удерживайте Shift или Ctrl и нажмите на нужное: оно появится на боковой панели в оформлении CrackPie.|CrackPie s’écarte. Dans SAP, maintenez Shift ou Ctrl et cliquez sur ce que vous voulez : c’est ajouté à la barre latérale, dans le style de CrackPie.
מחזיקים Shift או Ctrl, ולוחצים על מה שרוצים להוסיף|Hold Shift or Ctrl, and press what you want to add|اضغطوا مع الاستمرار على Shift أو Ctrl، ثم انقروا ما تريدون إضافته|Удерживайте Shift или Ctrl и нажмите на то, что хотите добавить|Maintenez Shift ou Ctrl et cliquez sur ce que vous voulez ajouter
לחיצה רגילה עובדת ב-SAP כמו תמיד, כך שאפשר להגיע לכל מסך. המסגרת מראה מה יתווסף.|An ordinary press works in SAP as always, so you can reach every screen. The frame shows what will be added.|النقر العادي يعمل في SAP كالمعتاد، فيمكن الوصول إلى كل شاشة. الإطار يبيّن ما ستتم إضافته.|Обычное нажатие работает в SAP как всегда, так что доступен любой экран. Рамка показывает, что будет добавлено.|Un clic ordinaire fonctionne dans SAP comme toujours, pour atteindre chaque écran. Le cadre montre ce qui sera ajouté.
חיפוש ב-CrackPie|Search in CrackPie|البحث في CrackPie|Поиск в CrackPie|Rechercher dans CrackPie
חיפוש|Search|بحث|Поиск|Rechercher
חיפוש: קורס, מבחן, בקשה, ציון או מסך|Search: a course, exam, request, grade or screen|بحث: مساق، امتحان، طلب، علامة أو شاشة|Поиск: курс, экзамен, заявление, оценка или экран|Rechercher : cours, examen, demande, note ou écran
הגשת בקשה|Submit a request|تقديم طلب|Подать заявление|Déposer une demande
לא נמצאו תוצאות. אפשר לנסות מילה אחרת, או מספר קורס.|Nothing was found. Try another word, or a course number.|لم يُعثر على نتائج. جرّبوا كلمة أخرى أو رقم مساق.|Ничего не найдено. Попробуйте другое слово или номер курса.|Aucun résultat. Essayez un autre mot, ou un numéro de cours.
עוד {0}|{0} more|{0} أخرى|Ещё {0}|{0} de plus
מראה בהיר או כהה|Light or dark appearance|مظهر فاتح أو داكن|Светлое или тёмное оформление|Apparence claire ou sombre
אפשר להוסיף לסרגל הצד|Can be added to the side bar|يمكن إضافتها إلى الشريط الجانبي|Можно добавить на боковую панель|À ajouter à la barre latérale
הכול כבר בסרגל הצד.|Everything is already in the side bar.|كل شيء موجود في الشريط الجانبي.|Всё уже на боковой панели.|Tout est déjà dans la barre latérale.
אפשר להחזיר לסרגל העליון|Can return to the top bar|يمكن إعادتها إلى الشريط العلوي|Можно вернуть на верхнюю панель|À remettre dans la barre du haut
מסך הקורסים|The courses screen|شاشة المساقات|Экран курсов|L’écran des cours
הקיצורים שלך, השיעור הבא והמבחן הבא|Your shortcuts, the next class and the next exam|اختصاراتك والدرس القادم والامتحان القادم|Ваши ярлыки, ближайшее занятие и экзамен|Vos raccourcis, le prochain cours et le prochain examen
הקורסים, הסטטוס והנק"ז|Courses, status and credits|المساقات والحالة والنقاط|Курсы, статус и зачётные единицы|Cours, statut et crédits
קורסים ששמרת לקראת הרישום|Courses you saved for registration|مساقات حفظتها للتسجيل|Курсы, сохранённые для записи|Cours gardés pour l’inscription
מתי ואיפה המבחנים שלך|When and where your exams are|متى وأين امتحاناتك|Когда и где ваши экзамены|Dates et salles de vos examens
בניית מערכת שעות|Build a timetable|بناء جدول دراسي|Составить расписание|Construire un emploi du temps
השיעורים לפי ימים ושעות|Classes by day and hour|الدروس حسب الأيام والساعات|Занятия по дням и часам|Les cours par jour et par heure
ניקוי החיפוש והסינון|Clear search and filters|مسح البحث والتصفية|Сбросить поиск и фильтры|Effacer la recherche et les filtres
הקיצורים|The shortcuts|الاختصارات|Ярлыки|Les raccourcis
עריכת הקיצורים|Edit shortcuts|تعديل الاختصارات|Изменить ярлыки|Modifier les raccourcis
הזזת {0} במסך הבית|Move {0} on the home screen|نقل {0} في الشاشة الرئيسية|Переместить на главном экране: {0}|Déplacer {0} sur l’accueil
הזזת {0} בקיצורים|Move {0} in the shortcuts|نقل {0} في الاختصارات|Переместить среди ярлыков: {0}|Déplacer {0} dans les raccourcis
הסרת {0} מהקיצורים|Remove {0} from the shortcuts|إزالة {0} من الاختصارات|Убрать из ярлыков: {0}|Retirer {0} des raccourcis
הוספת {0} לקיצורים|Add {0} to the shortcuts|إضافة {0} إلى الاختصارات|Добавить в ярлыки: {0}|Ajouter {0} aux raccourcis
+ {0}|+ {0}|+ {0}|+ {0}|+ {0}
קורסים|Courses|المساقات|Курсы|Cours
נעוצים|Pinned|المثبّتة|Закреплено|Épinglés
בקשות|Requests|الطلبات|Заявления|Demandes
קטלוג|Catalogue|الدليل|Каталог|Catalogue
מערכת|Timetable|الجدول|Расписание|Horaire
עוד|More|المزيد|Ещё|Plus
א|Su|أحد|Вс|di
ב|Mo|اثنين|Пн|lu
ג|Tu|ثلاثاء|Вт|ma
ד|We|أربعاء|Ср|me
ה|Th|خميس|Чт|je
ו|Fr|جمعة|Пт|ve
ש|Sa|سبت|Сб|sa
בחירת יום|Choose a day|اختيار يوم|Выбор дня|Choisir un jour
יום {0}, אין שיעורים|{0}, no classes|{0}، لا دروس|{0}, занятий нет|{0}, pas de cours
יום {0},|{0},|{0}،|{0},|{0},
יום {0}|{0}|{0}|{0}|{0}
כל השבוע|The whole week|كل الأسبوع|Вся неделя|Toute la semaine
שבוע|Week|أسبوع|Неделя|Semaine
מתי|When|متى|Когда|Quand
סוג|Kind|النوع|Тип|Type
איפה|Where|أين|Где|Où
סגל|Staff|الطاقم|Преподаватели|Enseignants
קבוצה|Group|المجموعة|Группа|Groupe
עכשיו|Now|الآن|Сейчас|Maintenant
בעוד {0} דקות|in {0} minutes|بعد {0} دقيقة|через {0} мин.|dans {0} minutes
השיעור הבא|The next class|الدرس القادم|Ближайшее занятие|Le prochain cours
המבחן הבא|The next exam|الامتحان القادم|Ближайший экзамен|Le prochain examen
רישום לקורסים|Course registration|التسجيل للمساقات|Запись на курсы|Inscription aux cours
קורס אחד ממתין|1 course is waiting|مساق واحد بالانتظار|1 курс ожидает|1 cours en attente
{0} קורסים ממתינים|{0} courses are waiting|{0} مساقات بالانتظار|Ожидают курсы: {0}|{0} cours en attente
הרשמה והחלפת קבוצה|Register and change group|التسجيل وتغيير المجموعة|Запись и смена группы|Inscription et changement de groupe
אישור כניסה לרכב|Entry permit for a car|تصريح دخول سيارة|Пропуск для машины|Autorisation d’entrée pour une voiture
בקשות ואישורים|Requests and certificates|طلبات وشهادات|Заявления и справки|Demandes et attestations
אישורים, תדפיסים וטפסים|Certificates, transcripts and forms|شهادات وكشوف ونماذج|Справки, выписки и формы|Attestations, relevés et formulaires
קבוצות, מקומות וממוצעים|Groups, places and averages|مجموعات وأماكن ومعدلات|Группы, места и средние баллы|Groupes, places et moyennes
מביא את השיעורים שלך מ-SAP...|Loading your classes from SAP...|يتم جلب دروسك من SAP...|Загружаю ваши занятия из SAP...|Chargement de vos cours depuis SAP...
אין שיעורים בשבוע הקרוב.|No classes in the coming week.|لا دروس في الأسبوع القادم.|На ближайшей неделе занятий нет.|Pas de cours la semaine prochaine.
יום|day|يوم|день|jour
אין מבחנים קרובים.|No coming exams.|لا توجد امتحانات قريبة.|Ближайших экзаменов нет.|Aucun examen à venir.
המבחנים לא נטענו מ-SAP.|The exams did not load from SAP.|لم تُحمَّل الامتحانات من SAP.|Экзамены не загрузились из SAP.|Les examens n’ont pas été chargés depuis SAP.
מביא את המבחנים...|Loading the exams...|يتم جلب الامتحانات...|Загружаю экзамены...|Chargement des examens...
הגדרות|Settings|الإعدادات|Настройки|Réglages
אותם נתונים בכל המכשירים|The same data on every device|البيانات نفسها على كل الأجهزة|Одни данные на всех устройствах|Les mêmes données sur tous les appareils
סורקים קוד פעם אחת, ומאז מערכת השעות שתכננת וחלוקת הנק"ז מתעדכנות לבד במחשב, בנייד ובטאבלט. ציונים ופרטים אישיים לא עוברים.|Scan a code once, and from then on the timetable you planned and the division of credits update by themselves on the computer, phone and tablet. Grades and personal details are not transferred.|امسح الرمز مرة واحدة، ومن ثم يتحدّث الجدول الذي خططته وتوزيع النقاط تلقائيًا على الحاسوب والهاتف والجهاز اللوحي. لا تُنقل العلامات ولا التفاصيل الشخصية.|Отсканируйте код один раз, и запланированное расписание и распределение баллов будут обновляться сами на компьютере, телефоне и планшете. Оценки и личные данные не передаются.|Scannez un code une seule fois, puis l’emploi du temps prévu et la répartition des crédits se mettent à jour seuls sur l’ordinateur, le téléphone et la tablette. Ni notes ni données personnelles ne sont transférées.
המכשיר מחובר, ומערכת השעות וחלוקת הנק"ז מתעדכנות לבד.|This device is connected, and the timetable and the division of credits update by themselves.|الجهاز متصل، والجدول وتوزيع النقاط يتحدّثان تلقائيًا.|Устройство подключено, расписание и распределение баллов обновляются сами.|Cet appareil est connecté : l’emploi du temps et la répartition des crédits se mettent à jour seuls.
השינויים האחרונים עוד לא הועברו. זה ימשיך לבד כשיהיה חיבור.|The latest changes were not transferred yet. This continues by itself when there is a connection.|لم تُنقل التغييرات الأخيرة بعد. سيستمر ذلك تلقائيًا عند توفر الاتصال.|Последние изменения ещё не переданы. Это продолжится само, когда появится связь.|Les derniers changements ne sont pas encore transférés. Cela reprendra seul avec la connexion.
המכשירים נותקו. מערכת השעות וחלוקת הנק"ז שכאן נשארו, ואפשר לחבר שוב.|The devices were disconnected. The timetable and the division of credits here stayed, and you can connect again.|فُصلت الأجهزة. بقي الجدول وتوزيع النقاط هنا، ويمكن الربط من جديد.|Устройства отключены. Расписание и распределение баллов здесь сохранились, можно подключить снова.|Les appareils ont été déconnectés. L’emploi du temps et la répartition des crédits sont restés ici et vous pouvez reconnecter.
חיבור נייד או טאבלט|Connect a phone or tablet|ربط هاتف أو جهاز لوحي|Подключить телефон или планшет|Connecter un téléphone ou une tablette
חיבור מכשיר נוסף|Connect another device|ربط جهاز آخر|Подключить ещё устройство|Connecter un autre appareil
חיבור למחשב|Connect to the computer|الربط بالحاسوب|Подключить к компьютеру|Connecter à l’ordinateur
ניתוק|Disconnect|فصل|Отключить|Déconnecter
ניתוק הסנכרון|Disconnect the sync|فصل المزامنة|Отключение синхронизации|Déconnecter la synchronisation
מערכת השעות וחלוקת הנק"ז שבמכשיר הזה נשארות בכל מקרה.|The timetable and the division of credits on this device stay in any case.|يبقى الجدول وتوزيع النقاط على هذا الجهاز في كل الأحوال.|Расписание и распределение баллов на этом устройстве останутся в любом случае.|L’emploi du temps et la répartition des crédits de cet appareil restent dans tous les cas.
ניתוק המכשיר הזה|Disconnect this device|فصل هذا الجهاز|Отключить это устройство|Déconnecter cet appareil
ניתוק כולם ומחיקת העותק|Disconnect all and delete the copy|فصل الجميع وحذف النسخة|Отключить все и удалить копию|Tout déconnecter et supprimer la copie
המחיקה נכשלה. בודקים את החיבור לאינטרנט ומנסים שוב.|Deleting failed. Check the internet connection and try again.|فشل الحذف. تحقق من الاتصال بالإنترنت وحاول مجددًا.|Не удалось удалить. Проверьте подключение к интернету и попробуйте снова.|La suppression a échoué. Vérifiez la connexion internet et réessayez.
מכין את הקוד...|Preparing the code...|يُحضَّر الرمز...|Готовлю код...|Préparation du code...
לא הצלחתי להכין קוד. בודקים את החיבור לאינטרנט ומנסים שוב.|The code could not be prepared. Check the internet connection and try again.|تعذّر تحضير الرمز. تحقق من الاتصال بالإنترنت وحاول مجددًا.|Не удалось подготовить код. Проверьте подключение к интернету и попробуйте снова.|Impossible de préparer le code. Vérifiez la connexion internet et réessayez.
בנייד או בטאבלט פותחים את CrackPie, נכנסים ל"הגדרות", לוחצים "חיבור למחשב" וסורקים:|On the phone or tablet, open CrackPie, go to “Settings”, press “Connect to the computer” and scan:|على الهاتف أو الجهاز اللوحي افتح CrackPie، وادخل إلى "الإعدادات"، واضغط "الربط بالحاسوب" وامسح:|На телефоне или планшете откройте CrackPie, зайдите в «Настройки», нажмите «Подключить к компьютеру» и отсканируйте:|Sur le téléphone ou la tablette, ouvrez CrackPie, allez dans « Réglages », appuyez sur « Connecter à l’ordinateur » et scannez :
קוד לסריקה|Code to scan|رمز للمسح|Код для сканирования|Code à scanner
הקוד פותח את מערכת השעות וחלוקת הנק"ז שלך, לכן לא שולחים אותו לאחרים.|The code opens your timetable and division of credits, so do not send it to others.|يفتح الرمز جدولك وتوزيع نقاطك، لذلك لا ترسله إلى آخرين.|Код открывает ваше расписание и распределение баллов, поэтому не отправляйте его другим.|Le code ouvre votre emploi du temps et votre répartition des crédits, ne l’envoyez donc à personne.
העתקת הקישור|Copy the link|نسخ الرابط|Скопировать ссылку|Copier le lien
הקישור הועתק.|The link was copied.|نُسخ الرابط.|Ссылка скопирована.|Le lien a été copié.
ההעתקה נחסמה. סורקים את הקוד.|Copying was blocked. Scan the code.|حُظر النسخ. امسح الرمز.|Копирование заблокировано. Отсканируйте код.|La copie a été bloquée. Scannez le code.
המכשיר חובר. מעכשיו מערכת השעות וחלוקת הנק"ז מתעדכנות לבד בכל המכשירים.|The device is connected. From now on the timetable and the division of credits update by themselves on every device.|رُبط الجهاز. من الآن يتحدّث الجدول وتوزيع النقاط تلقائيًا على كل الأجهزة.|Устройство подключено. Теперь расписание и распределение баллов обновляются сами на всех устройствах.|L’appareil est connecté. Désormais, l’emploi du temps et la répartition des crédits se mettent à jour seuls sur tous les appareils.
במחשב פותחים את "הנק"ז שלי", לוחצים "חיבור נייד או טאבלט", ומכוונים את המצלמה לקוד.|On the computer, open “My credits”, press “Connect a phone or tablet”, and point the camera at the code.|على الحاسوب افتح "نقاطي"، واضغط "ربط هاتف أو جهاز لوحي"، ووجّه الكاميرا إلى الرمز.|На компьютере откройте «Мои баллы», нажмите «Подключить телефон или планшет» и наведите камеру на код.|Sur l’ordinateur, ouvrez « Mes crédits », appuyez sur « Connecter un téléphone ou une tablette » et pointez l’appareil photo vers le code.
המצלמה|Camera|الكاميرا|Камера|Appareil photo
מחבר...|Connecting...|يربط...|Подключаю...|Connexion...
הקוד הזה כבר לא בתוקף. פותחים קוד חדש במחשב.|This code is no longer valid. Open a new code on the computer.|لم يعد هذا الرمز صالحًا. افتح رمزًا جديدًا على الحاسوب.|Этот код больше не действует. Откройте новый код на компьютере.|Ce code n’est plus valable. Ouvrez un nouveau code sur l’ordinateur.
החיבור נכשל. בודקים את החיבור לאינטרנט ומנסים שוב.|Connecting failed. Check the internet connection and try again.|فشل الربط. تحقق من الاتصال بالإنترنت وحاول مجددًا.|Не удалось подключить. Проверьте подключение к интернету и попробуйте снова.|La connexion a échoué. Vérifiez la connexion internet et réessayez.
הקישור מהמחשב|The link from the computer|الرابط من الحاسوب|Ссылка с компьютера|Le lien de l’ordinateur
מדביקים כאן את הקישור|Paste the link here|الصق الرابط هنا|Вставьте ссылку сюда|Collez le lien ici
לא נמצא קישור בלוח. אפשר להדביק אותו בתיבה.|No link was found in the clipboard. You can paste it in the box.|لم يُعثر على رابط في الحافظة. يمكن لصقه في المربع.|Ссылка в буфере не найдена. Её можно вставить в поле.|Aucun lien dans le presse-papiers. Vous pouvez le coller dans le champ.
צילום הקוד|Photograph the code|تصوير الرمز|Сфотографировать код|Photographier le code
הדבקת הקישור|Paste the link|لصق الرابط|Вставить ссылку|Coller le lien
קורא את הקוד...|Reading the code...|يقرأ الرمز...|Читаю код...|Lecture du code...
לא מצאתי את הקוד בתמונה. מצלמים מקרוב, כשכל הקוד בפנים.|The code was not found in the picture. Take it from close up, with the whole code inside.|لم يُعثر على الرمز في الصورة. صوّره عن قرب بحيث يظهر كاملًا.|Код на снимке не найден. Снимите ближе, чтобы код был виден целиком.|Code introuvable sur la photo. Prenez-la de près, avec le code en entier.
לא הצלחתי לקרוא את התמונה. אפשר להעתיק את הקישור במחשב ולהדביק אותו כאן.|The picture could not be read. You can copy the link on the computer and paste it here.|تعذّرت قراءة الصورة. يمكن نسخ الرابط على الحاسوب ولصقه هنا.|Не удалось прочитать снимок. Можно скопировать ссылку на компьютере и вставить её здесь.|La photo n’a pas pu être lue. Vous pouvez copier le lien sur l’ordinateur et le coller ici.
המצלמה לא נפתחה כאן. אפשר לצלם את הקוד, או להעתיק את הקישור במחשב ולהדביק אותו.|The camera did not open here. You can photograph the code, or copy the link on the computer and paste it.|لم تُفتح الكاميرا هنا. يمكن تصوير الرمز، أو نسخ الرابط على الحاسوب ولصقه.|Камера здесь не открылась. Можно сфотографировать код или скопировать ссылку на компьютере и вставить её.|L’appareil photo ne s’est pas ouvert ici. Vous pouvez photographier le code, ou copier le lien sur l’ordinateur et le coller.
נעיצת הקורסים מצ'יזפורק|Pin the courses from CheeseFork|تثبيت المساقات من CheeseFork|Закрепить курсы из CheeseFork|Épingler les cours de CheeseFork
נעיצת כולם|Pin all|تثبيت الكل|Закрепить все|Tout épingler
הקורסים יישמרו ברשימת הפריטים שנבחרו ב-SAP, ל{0}. נעיצה היא לא רישום.|The courses will be kept in the selected items in SAP, for {0}. Pinning is not registration.|ستُحفظ المساقات في قائمة العناصر المختارة في SAP، لـ{0}. التثبيت ليس تسجيلًا.|Курсы сохранятся в списке выбранного в SAP ({0}). Закрепление — это не запись.|Les cours seront gardés dans les éléments sélectionnés de SAP ({0}). Épingler n’est pas s’inscrire.
מעכשיו לנעוץ לבד כל קורס חדש מצ'יזפורק|From now on, pin every new course from CheeseFork by itself|من الآن تثبيت كل مساق جديد من CheeseFork تلقائيًا|Отныне автоматически закреплять новые курсы из CheeseFork|Désormais, épingler automatiquement chaque nouveau cours de CheeseFork
לא נמצאו ב-SAP בסמסטר הזה, ולכן לא יינעצו: {0}.|Not found in SAP in this semester, so they will not be pinned: {0}.|لم توجد في SAP في هذا الفصل ولذلك لن تُثبّت: {0}.|Нет в SAP в этом семестре, поэтому не будут закреплены: {0}.|Introuvables dans SAP ce semestre, donc non épinglés : {0}.
כל הקורסים כבר נעוצים.|All the courses are already pinned.|كل المساقات مثبّتة أصلًا.|Все курсы уже закреплены.|Tous les cours sont déjà épinglés.
ננעצו {0} מתוך {1}.|{0} of {1} were pinned.|ثُبّت {0} من {1}.|Закреплено {0} из {1}.|{0} épinglés sur {1}.
{0} ננעץ.|{0} was pinned.|ثُبّت {0}.|{0} закреплён.|{0} a été épinglé.
{0} מצ'יזפורק ננעצו.|{0} from CheeseFork were pinned.|ثُبّتت {0} من CheeseFork.|{0} из CheeseFork — закреплено.|{0} de CheeseFork épinglés.
נוספו לנעוצים מצ'יזפורק, ל{0}: {1}.|Pinned from CheeseFork, for {0}: {1}.|أُضيفت إلى المثبّتة من CheeseFork، لـ{0}: {1}.|Закреплено из CheeseFork ({0}): {1}.|Épinglés depuis CheeseFork ({0}) : {1}.
חלק מהקורסים מצ'יזפורק לא ננעצו. {0}|Some courses from CheeseFork were not pinned. {0}|بعض المساقات من CheeseFork لم تُثبّت. {0}|Часть курсов из CheeseFork не закреплена. {0}|Certains cours de CheeseFork n’ont pas été épinglés. {0}
{0} מצ'יזפורק עוד לא נעוץ|{0} from CheeseFork is not pinned yet|{0} من CheeseFork غير مثبّت بعد|{0} из CheeseFork ещё не закреплён|{0} de CheeseFork pas encore épinglé
{0} מצ'יזפורק עוד לא נעוצים|{0} from CheeseFork are not pinned yet|{0} من CheeseFork غير مثبّتة بعد|{0} из CheeseFork — ещё не закреплены|{0} de CheeseFork pas encore épinglés
מהמערכת שבנית ל{0}|From the timetable you built for {0}|من الجدول الذي بنيته لـ{0}|Из вашего расписания: {0}|De l’emploi du temps créé pour {0}
בקישור הזה אין מערכת לסמסטר הנוכחי או לסמסטר שאחריו. בודקים בצ'יזפורק שמחוברים לחשבון שלך, ומעתיקים שוב את הקישור.|This link has no timetable for this semester or the next. Check in CheeseFork that you are signed in, and copy the link again.|لا يوجد في هذا الرابط جدول للفصل الحالي أو التالي. تأكدوا في CheeseFork من تسجيل الدخول وانسخوا الرابط مجددًا.|По этой ссылке нет расписания на текущий или следующий семестр. Проверьте вход в CheeseFork и скопируйте ссылку снова.|Ce lien ne contient pas d’emploi du temps pour ce semestre ou le suivant. Vérifiez votre connexion à CheeseFork et recopiez le lien.
צ'יזפורק לא פתוח. פותחים אותו בדפדפן הזה, מוודאים שהמערכת שלך מופיעה בו, ולוחצים שוב על המשיכה.|CheeseFork is not open. Open it in this browser, check that your timetable is there, and press pull again.|CheeseFork غير مفتوح. افتحوه في هذا المتصفح، وتأكدوا من ظهور جدولكم، واضغطوا السحب مجددًا.|CheeseFork не открыт. Откройте его в этом браузере, убедитесь, что там ваше расписание, и нажмите снова.|CheeseFork n’est pas ouvert. Ouvrez-le dans ce navigateur, vérifiez que votre emploi du temps y est, puis recommencez.
בצ'יזפורק לא פתוחה המערכת שלך, אלא מערכת ששיתפו איתך או דף אחר. עוברים שם למערכת שלך ולוחצים שוב.|CheeseFork does not show your timetable, but one shared with you or another page. Go to yours there and press again.|لا يعرض CheeseFork جدولك بل جدولًا شاركوه معك أو صفحة أخرى. انتقلوا إلى جدولكم واضغطوا مجددًا.|В CheeseFork открыто не ваше расписание, а чужое или другая страница. Перейдите к своему и нажмите снова.|CheeseFork n’affiche pas votre emploi du temps, mais un partage ou une autre page. Allez au vôtre et recommencez.
צ'יזפורק פתוח, אבל הוא לא ענה. מרעננים את הלשונית שלו ולוחצים שוב.|CheeseFork is open but did not answer. Refresh its tab and press again.|CheeseFork مفتوح لكنه لم يستجب. حدّثوا علامته واضغطوا مجددًا.|CheeseFork открыт, но не ответил. Обновите его вкладку и нажмите снова.|CheeseFork est ouvert mais n’a pas répondu. Actualisez son onglet et recommencez.
המערכת שפתוחה בצ'יזפורק היא לסמסטר שהסתיים או שעוד לא פורסם ב-SAP. בוחרים שם סמסטר אחר ולוחצים שוב.|The timetable in CheeseFork is for a semester that ended or is not in SAP yet. Choose another semester there and press again.|الجدول المفتوح في CheeseFork لفصل انتهى أو لم يُنشر في SAP بعد. اختاروا فصلًا آخر واضغطوا مجددًا.|В CheeseFork открыт семестр, который закончился или ещё не опубликован в SAP. Выберите там другой и нажмите снова.|L’emploi du temps ouvert dans CheeseFork concerne un semestre terminé ou pas encore publié dans SAP. Choisissez-en un autre et recommencez.
אין קורסים במערכת ל{0}.|No courses in the timetable for {0}.|لا توجد مساقات في جدول {0}.|В расписании нет курсов: {0}.|Aucun cours dans l’emploi du temps : {0}.
ננעץ קורס אחד ל{0}: {1}.|1 course was pinned for {0}: {1}.|ثُبّت مساق واحد لـ{0}: {1}.|Закреплён 1 курс ({0}): {1}.|1 cours épinglé ({0}) : {1}.
ננעצו {0} קורסים ל{1}: {2}.|{0} courses were pinned for {1}: {2}.|ثُبّتت {0} مساقات لـ{1}: {2}.|Закреплено курсов: {0} ({1}): {2}.|{0} cours épinglés ({1}) : {2}.
כל הקורסים מהמערכת ל{0} כבר נעוצים או רשומים.|All the courses of the timetable for {0} are already pinned or registered.|كل مساقات جدول {0} مثبّتة أو مسجّلة أصلًا.|Все курсы расписания ({0}) уже закреплены или записаны.|Tous les cours de l’emploi du temps ({0}) sont déjà épinglés ou inscrits.
לא נמצאו ב-SAP ל{0}: {1}.|Not found in SAP for {0}: {1}.|لم توجد في SAP لـ{0}: {1}.|Нет в SAP ({0}): {1}.|Introuvables dans SAP ({0}) : {1}.
לא ננעצו: {0}|Not pinned: {0}|لم تُثبّت: {0}|Не закреплены: {0}|Non épinglés : {0}
המשיכה נכשלה. אפשר ללחוץ שוב.|The pull failed. You can press again.|فشل السحب. يمكن الضغط مجددًا.|Не удалось. Можно нажать ещё раз.|Échec. Vous pouvez recommencer.
המערכת שלך מצ'יזפורק|Your timetable from CheeseFork|جدولك من CheeseFork|Ваше расписание из CheeseFork|Votre emploi du temps CheeseFork
פותחים את צ'יזפורק מסרגל הצד או בלשונית נוספת, ולוחצים. כל הקורסים מהמערכת שלך יינעצו ב-SAP.|Open CheeseFork from the side bar or in another tab, and press. All the courses of your timetable will be pinned in SAP.|افتحوا CheeseFork من الشريط الجانبي أو في علامة أخرى واضغطوا. ستُثبّت كل مساقات جدولكم في SAP.|Откройте CheeseFork с боковой панели или в другой вкладке и нажмите. Все курсы расписания закрепятся в SAP.|Ouvrez CheeseFork depuis la barre latérale ou un autre onglet, puis cliquez. Tous les cours de votre emploi du temps seront épinglés dans SAP.
מושך ונועץ...|Pulling and pinning...|يتم السحب والتثبيت...|Загружаю и закрепляю...|Récupération et épinglage...
משיכה מ-cheesefork|Pull from cheesefork|سحب من cheesefork|Загрузить из cheesefork|Récupérer de cheesefork
פתיחת צ'יזפורק|Open CheeseFork|فتح CheeseFork|Открыть CheeseFork|Ouvrir CheeseFork
לנעוץ לבד כל קורס חדש שאוסיף בצ'יזפורק|Pin by itself every new course I add in CheeseFork|تثبيت كل مساق جديد أضيفه في CheeseFork تلقائيًا|Автоматически закреплять каждый новый курс из CheeseFork|Épingler automatiquement chaque cours que j’ajoute dans CheeseFork
בצ'יזפורק, כשמחוברים אליו, לוחצים "שיתוף מערכת" ואז "העתק קישור".|In CheeseFork, while signed in, press the share button and copy the link.|في CheeseFork، بعد تسجيل الدخول، اضغطوا زر المشاركة وانسخوا الرابط.|В CheeseFork, войдя в аккаунт, нажмите кнопку «поделиться» и скопируйте ссылку.|Dans CheeseFork, une fois connecté, cliquez sur le partage et copiez le lien.
מדביקים כאן את הקישור פעם אחת, ומאז לחיצה אחת מספיקה.|Paste the link here once, and from then on one press is enough.|الصقوا الرابط هنا مرة واحدة، وبعدها تكفي ضغطة واحدة.|Вставьте ссылку сюда один раз, дальше достаточно одного нажатия.|Collez le lien ici une fois ; ensuite, un clic suffit.
הלחיצה נועצת את הקורסים ב-SAP.|The press pins the courses in SAP.|الضغطة تثبّت المساقات في SAP.|Нажатие закрепляет курсы в SAP.|Le clic épingle les cours dans SAP.
הקישור שלך שמור במכשיר הזה. הלחיצה נועצת ב-SAP את כל הקורסים מהמערכת שלך.|Your link is kept on this device. The press pins all the courses of your timetable in SAP.|رابطك محفوظ على هذا الجهاز. الضغطة تثبّت كل مساقات جدولك في SAP.|Ваша ссылка сохранена на этом устройстве. Нажатие закрепляет в SAP все курсы расписания.|Votre lien est gardé sur cet appareil. Le clic épingle dans SAP tous les cours de votre emploi du temps.
קישור השיתוף מצ'יזפורק|The share link from CheeseFork|رابط المشاركة من CheeseFork|Ссылка из CheeseFork|Le lien de partage de CheeseFork
החלפת הקישור|Change the link|تغيير الرابط|Сменить ссылку|Changer le lien
לא הודבק קישור מצ'יזפורק. מעתיקים אותו שם, מדביקים אותו בתיבה, ולוחצים שוב.|No CheeseFork link was pasted. Copy it there, paste it in the box, and press again.|لم يُلصق رابط من CheeseFork. انسخوه من هناك والصقوه في المربع واضغطوا مجددًا.|Ссылка из CheeseFork не вставлена. Скопируйте её там, вставьте в поле и нажмите снова.|Aucun lien CheeseFork n’a été collé. Copiez-le là-bas, collez-le dans la case et recommencez.
זה לא קישור השיתוף מצ'יזפורק. הוא מתחיל ב-https://cheesefork.cf ויש בו uid.|This is not the CheeseFork share link. It begins with https://cheesefork.cf and has a uid.|هذا ليس رابط المشاركة من CheeseFork. يبدأ بـ https://cheesefork.cf ويحتوي على uid.|Это не ссылка CheeseFork. Она начинается с https://cheesefork.cf и содержит uid.|Ce n’est pas le lien de partage de CheeseFork. Il commence par https://cheesefork.cf et contient uid.
מסך מ-SAP|A screen from SAP|شاشة من SAP|Экран из SAP|Un écran de SAP
קיצור|Shortcut|اختصار|Ярлык|Raccourci
פותח את צ'יזפורק...|Opening CheeseFork...|يتم فتح CheeseFork...|Открываю CheeseFork...|Ouverture de CheeseFork...
כאן צ'יזפורק נפרד מהלשונית הרגילה שלו. בפעם הראשונה צריך להתחבר אליו גם כאן כדי לראות את המערכת שלך.|Here CheeseFork is separate from its regular tab. The first time, sign in to it here as well to see your timetable.|CheeseFork هنا منفصل عن علامته العادية. في المرة الأولى يجب تسجيل الدخول هنا أيضًا لرؤية جدولك.|Здесь CheeseFork отделён от обычной вкладки. В первый раз войдите в него и здесь, чтобы увидеть своё расписание.|Ici, CheeseFork est séparé de son onglet habituel. La première fois, connectez-vous aussi ici pour voir votre emploi du temps.
SAP דחה את הפעולה בלי הסבר.|SAP refused the action without an explanation.|رفض SAP العملية دون تفسير.|SAP отклонил действие без объяснения.|SAP a refusé l’action sans explication.
SAP לא אישר לשלוח פעולות כרגע. אפשר לרענן את הפורטל ולנסות שוב. לא נשלח דבר.|SAP does not accept actions right now. Refresh the portal and try again. Nothing was sent.|لم يسمح SAP بإرسال عمليات حاليًا. يمكن تحديث البوابة والمحاولة مجددًا. لم يُرسل شيء.|SAP сейчас не принимает действия. Обновите портал и попробуйте снова. Ничего не отправлено.|SAP n’accepte pas d’actions pour le moment. Actualisez le portail et réessayez. Rien n’a été envoyé.
לא התקבלה תשובה מ-SAP. ייתכן שהפעולה בוצעה, לכן כדאי לבדוק את המצב לפני ניסיון נוסף.|SAP did not answer. The action may have been done, so check the status before trying again.|لم يصل رد من SAP. ربما نُفذت العملية، لذلك يُستحسن فحص الحالة قبل محاولة أخرى.|SAP не ответил. Возможно, действие выполнено: проверьте состояние перед повтором.|SAP n’a pas répondu. L’action a peut-être été faite : vérifiez avant de réessayer.
חומת האש של הטכניון חסמה את הפעולה, והיא לא הגיעה ל-SAP. לא השתנה דבר.|The Technion’s firewall blocked the action, and it did not reach SAP. Nothing changed.|حجب جدار حماية التخنيون العملية ولم تصل إلى SAP. لم يتغيّر شيء.|Межсетевой экран Техниона заблокировал действие, до SAP оно не дошло. Ничего не изменилось.|Le pare-feu du Technion a bloqué l’action, qui n’est pas arrivée à SAP. Rien n’a changé.
התקבל דף במקום תשובה מ-SAP. ייתכן שהחיבור פג, לכן כדאי לרענן ולבדוק את המצב לפני ניסיון נוסף.|A page came instead of an answer from SAP. The session may have expired, so refresh and check the status before trying again.|وصلت صفحة بدل رد من SAP. ربما انتهى الاتصال، لذلك يُستحسن التحديث وفحص الحالة قبل محاولة أخرى.|Вместо ответа SAP пришла страница. Возможно, сеанс истёк: обновите и проверьте состояние перед повтором.|Une page est arrivée au lieu d’une réponse de SAP. La session a peut-être expiré : actualisez et vérifiez avant de réessayer.
חסר מזהה של הרישום ב-SAP. אפשר לרענן ולנסות שוב. לא נשלח דבר.|The registration’s id in SAP is missing. Refresh and try again. Nothing was sent.|معرّف التسجيل في SAP ناقص. يمكن التحديث والمحاولة مجددًا. لم يُرسل شيء.|Нет идентификатора записи в SAP. Обновите и попробуйте снова. Ничего не отправлено.|L’identifiant de l’inscription manque dans SAP. Actualisez et réessayez. Rien n’a été envoyé.
לפי SAP אין לך תוכנית לימודים פעילה בסמסטר הזה, ולכן אי אפשר להירשם. לא נשלח דבר.|By SAP you have no active study programme in this semester, so registration is not possible. Nothing was sent.|حسب SAP لا يوجد لك برنامج دراسة فعّال في هذا الفصل، لذلك لا يمكن التسجيل. لم يُرسل شيء.|По данным SAP у вас нет активной программы в этом семестре, поэтому записаться нельзя. Ничего не отправлено.|Selon SAP, vous n’avez pas de programme actif ce semestre ; l’inscription est impossible. Rien n’a été envoyé.
יש לך יותר מתוכנית לימודים אחת, והרישום דורש לבחור ביניהן. CrackPie עוד לא תומך בזה. לא נשלח דבר.|You have more than one study programme, and registration requires choosing between them. CrackPie does not support this yet. Nothing was sent.|لديك أكثر من برنامج دراسة والتسجيل يتطلب الاختيار بينها. CrackPie لا يدعم ذلك بعد. لم يُرسل شيء.|У вас несколько программ, и при записи нужно выбрать одну. CrackPie пока этого не умеет. Ничего не отправлено.|Vous avez plusieurs programmes et l’inscription exige d’en choisir un. CrackPie ne le permet pas encore. Rien n’a été envoyé.
SAP לא אישר את הפעולה. כדאי לבדוק את המצב לפני ניסיון נוסף.|SAP did not confirm the action. Check the status before trying again.|لم يؤكد SAP العملية. يُستحسن فحص الحالة قبل محاولة أخرى.|SAP не подтвердил действие. Проверьте состояние перед повтором.|SAP n’a pas confirmé l’action. Vérifiez avant de réessayer.
SAP קיבל את הבקשה, אבל הקורס עדיין נעוץ.|SAP accepted the request, but the course is still pinned.|قبل SAP الطلب لكن المساق ما زال مثبّتًا.|SAP принял запрос, но курс всё ещё закреплён.|SAP a accepté la demande, mais le cours est toujours épinglé.
SAP לא ענה כשפתחתי את הטופס. לא הוגש דבר, ואפשר לנסות שוב.|SAP did not answer when the form was opened. Nothing was submitted, and you can try again.|لم يستجب SAP عند فتح النموذج. لم يُقدَّم شيء ويمكن المحاولة مجددًا.|SAP не ответил при открытии формы. Ничего не подано, можно попробовать снова.|SAP n’a pas répondu à l’ouverture du formulaire. Rien n’a été envoyé, vous pouvez réessayer.
SAP לא מציע לך כרגע טופס לבקשה הזאת.|SAP does not offer you a form for this request right now.|لا يعرض عليك SAP حاليًا نموذجًا لهذا الطلب.|SAP сейчас не предлагает форму для этого заявления.|SAP ne vous propose pas de formulaire pour cette demande.
SAP לא קיבל את הקובץ.|SAP did not accept the file.|لم يقبل SAP الملف.|SAP не принял файл.|SAP n’a pas accepté le fichier.
תשפ"ז|2026-27|2026-27|2026-27|2026-27
תשפ"ו|2025-26|2025-26|2025-26|2025-26
תשפ"ה|2024-25|2024-25|2024-25|2024-25
תשפ"ד|2023-24|2023-24|2023-24|2023-24
תשפ"ג|2022-23|2022-23|2022-23|2022-23
תשפ"ב|2021-22|2021-22|2021-22|2021-22
תשפ"א|2020-21|2020-21|2020-21|2020-21
תש"ף|2019-20|2019-20|2019-20|2019-20
הנדסה אזרחית וסביבתית|Civil and Environmental Engineering|الهندسة المدنية والبيئية|Гражданское и экологическое строительство|Génie civil et environnemental
הנדסת מכונות|Mechanical Engineering|الهندسة الميكانيكية|Машиностроение|Génie mécanique
הנדסת חשמל ומחשבים|Electrical and Computer Engineering|هندسة الكهرباء والحاسوب|Электротехника и вычислительная техника|Génie électrique et informatique
הנדסה כימית|Chemical Engineering|الهندسة الكيميائية|Химическая технология|Génie chimique
הנדסת ביוטכנולוגיה ומזון|Biotechnology and Food Engineering|هندسة البيوتكنولوجيا والغذاء|Биотехнология и пищевая инженерия|Génie biotechnologique et alimentaire
הנדסת אווירונוטיקה וחלל|Aerospace Engineering|هندسة الطيران والفضاء|Авиация и космонавтика|Génie aérospatial
מדעי הנתונים וההחלטות|Data and Decision Sciences|علوم البيانات واتخاذ القرار|Науки о данных и решениях|Sciences des données et de la décision
מתמטיקה|Mathematics|الرياضيات|Математика|Mathématiques
פיזיקה|Physics|الفيزياء|Физика|Physique
כימיה|Chemistry|الكيمياء|Химия|Chimie
ביולוגיה|Biology|علم الأحياء|Биология|Biologie
ארכיטקטורה ובינוי ערים|Architecture and Town Planning|الهندسة المعمارية وتخطيط المدن|Архитектура и градостроительство|Architecture et urbanisme
חינוך למדע וטכנולוגיה|Education in Science and Technology|التربية للعلوم والتكنولوجيا|Преподавание науки и технологий|Enseignement des sciences et technologies
מדעי המחשב|Computer Science|علوم الحاسوب|Информатика|Informatique
רפואה|Medicine|الطب|Медицина|Médecine
מדע והנדסה של חומרים|Materials Science and Engineering|علم وهندسة المواد|Материаловедение|Science et génie des matériaux
הנדסה ביו-רפואית|Biomedical Engineering|الهندسة الطبية الحيوية|Биомедицинская инженерия|Génie biomédical
ראשון|Sunday|الأحد|воскресенье|dimanche
שני|Monday|الاثنين|понедельник|lundi
שלישי|Tuesday|الثلاثاء|вторник|mardi
רביעי|Wednesday|الأربعاء|среда|mercredi
חמישי|Thursday|الخميس|четверг|jeudi
שישי|Friday|الجمعة|пятница|vendredi
חורף {0}|Winter {0}|شتاء {0}|Зима {0}|Hiver {0}
אביב {0}|Spring {0}|ربيع {0}|Весна {0}|Printemps {0}
קיץ {0}|Summer {0}|صيف {0}|Лето {0}|Été {0}
סופי מועד א|final, first sitting|نهائي موعد أ|итог, срок A|final, session A
מבחן מועד א|Exam, first sitting|امتحان موعد أ|Экзамен, срок A|Examen, session A
מבחן מועד ב|Exam, second sitting|امتحان موعد ب|Экзамен, срок B|Examen, session B
מועד א|First sitting|موعد أ|Срок A|Session A
מועד ב|Second sitting|موعد ب|Срок B|Session B
בוחן אמצע {0}|Midterm {0}|امتحان منتصف الفصل {0}|Промежуточный экзамен {0}|Partiel {0}
בוחן|Quiz|اختبار|Контрольная|Test
הרצאה|Lecture|محاضرة|Лекция|Cours
תרגול|Tutorial|تمرين|Практика|TD
מעבדה|Lab|مختبر|Лаборатория|TP
סמינר|Seminar|ندوة|Семинар|Séminaire
פרויקט|Project|مشروع|Проект|Projet
רישום סופי|Registered|تسجيل نهائي|Запись подтверждена|Inscription définitive
הוגשה בקשה לרישום|Registration requested|قُدّم طلب تسجيل|Запрос на запись подан|Inscription demandée
התחברות לאתר הציונים|Sign in to the grades site|تسجيل الدخول إلى موقع العلامات|Войти на сайт оценок|Se connecter au site de notes
סריקת מבחן|Exam scan|مسح الامتحان|Скан экзамена|Copie scannée
הבנתי|Got it|فهمت|Понятно|Compris
פתיחת אתר הציונים|Open the grades site|فتح موقع العلامات|Открыть сайт оценок|Ouvrir le site de notes
מביא את הציונים...|Loading the grades...|يتم جلب العلامات...|Загружаю оценки...|Chargement des notes...
ציון {0}|Grade {0}|علامة {0}|Оценка {0}|Note {0}
עוד אין ציון סופי|No final grade yet|لا توجد علامة نهائية بعد|Итоговой оценки ещё нет|Pas encore de note finale
עוד לא פורסמו ציונים בקורס הזה.|No grades are published in this course yet.|لم تُنشر علامات في هذا المساق بعد.|В этом курсе оценки ещё не опубликованы.|Aucune note publiée dans ce cours.
הציונים של הקורס לא נטענו.|The grades of the course did not load.|لم تُحمَّل علامات المساق.|Оценки курса не загрузились.|Les notes du cours n’ont pas été chargées.
הציון הקובע|The grade that counts|العلامة المعتمدة|Действующая оценка|La note retenue
מסך מלא יותר|Larger view|عرض أكبر|Увеличить|Agrandir
חזרה לגודל הרגיל|Regular size|الحجم العادي|Обычный размер|Taille normale
שמירה|Save|حفظ|Сохранить|Enregistrer
השם שלי באנגלית|My name in English|اسمي بالإنجليزية|Моё имя по-английски|Mon nom en anglais
הוספת השם שלי באנגלית|Add my name in English|إضافة اسمي بالإنجليزية|Добавить моё имя по-английски|Ajouter mon nom en anglais
שינוי השם באנגלית|Change my name in English|تغيير اسمي بالإنجليزية|Изменить имя по-английски|Modifier mon nom en anglais
ציון סופי|Final grade|العلامة النهائية|Итоговая оценка|Note finale
עוד אין ציון|No grade yet|لا توجد علامة بعد|Оценки ещё нет|Pas encore de note
פורסם ב-{0}|Published on {0}|نُشر في {0}|Опубликовано {0}|Publié le {0}
עודכן ב-{0}|Updated {0}|حُدّث في {0}|Обновлено: {0}|Mis à jour : {0}
מתעדכן...|Updating...|جارٍ التحديث...|Обновляется...|Mise à jour...
חלק מהנתונים לא התעדכנו|Some data was not updated|بعض البيانات لم تُحدَّث|Часть данных не обновилась|Certaines données ne sont pas à jour
רענון הנתונים מ-SAP|Refresh the data from SAP|تحديث البيانات من SAP|Обновить данные из SAP|Actualiser les données de SAP
רענון|Refresh|تحديث|Обновить|Actualiser
פתיחה באתר הציונים|Open on the grades site|فتح في موقع العلامات|Открыть на сайте оценок|Ouvrir sur le site de notes
חיובים ותשלומים|Charges and payments|الرسوم والمدفوعات|Начисления и платежи|Frais et paiements
סוג החיובים|Kind of charges|نوع الرسوم|Вид начислений|Type de frais
טכניון|Technion|التخنيون|Технион|Technion
שכר לימוד ואגרות|Tuition and fees|الأقساط والرسوم|Обучение и сборы|Scolarité et droits
מעונות|Dormitories|مساكن الطلبة|Общежитие|Résidences
שכר דירה, מים וחשמל|Rent, water and electricity|الإيجار والماء والكهرباء|Аренда, вода и электричество|Loyer, eau et électricité
הדפסות|Printing|الطباعة|Печать|Impression
אל|To|إلى|Кому|À
ההעתקה נחסמה. אפשר לסמן ולהעתיק.|Copying was blocked. You can select and copy it.|مُنع النسخ. يمكن التحديد والنسخ.|Копирование запрещено. Выделите и скопируйте.|La copie est bloquée. Sélectionnez et copiez.
קודם מצרפים קובץ.|First attach a file.|أرفقوا ملفًا أولًا.|Сначала приложите файл.|Joignez d’abord un fichier.
מספר תעודת הזהות הוא 9 ספרות, כולל ספרת הביקורת.|The ID number has 9 digits, with the check digit.|رقم الهوية 9 أرقام، مع رقم التدقيق.|В номере удостоверения 9 цифр, включая контрольную.|Le numéro d’identité a 9 chiffres, clé comprise.
הכתובת הועתקה. בוחרים את אפליקציית המייל, מדביקים בשדה "אל", מוודאים שבנושא כתוב רק מספר תעודת הזהות, ושולחים.|The address was copied. Choose the mail app, paste it in “To”, check that the subject is only the ID number, and send.|نُسخ العنوان. اختاروا تطبيق البريد، الصقوه في خانة "إلى"، تأكدوا أن الموضوع هو رقم الهوية فقط، وأرسلوا.|Адрес скопирован. Выберите почту, вставьте его в поле «Кому», проверьте, что в теме только номер удостоверения, и отправьте.|L’adresse est copiée. Choisissez l’appli de messagerie, collez-la dans « À », vérifiez que l’objet est seulement le numéro d’identité, et envoyez.
ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על המשך.|The check digit does not fit the number. If it is right, press continue again.|رقم التدقيق لا يطابق الرقم. إذا كان صحيحًا فاضغطوا على المتابعة مرة أخرى.|Контрольная цифра не подходит к номеру. Если он верен, нажмите «Продолжить» ещё раз.|La clé ne correspond pas au numéro. S’il est correct, appuyez encore sur Continuer.
ספרת הביקורת לא מתאימה למספר. אם הוא נכון, לוחצים שוב על שליחה.|The check digit does not fit the number. If it is right, press send again.|رقم التدقيق لا يطابق الرقم. إذا كان صحيحًا فاضغطوا على الإرسال مرة أخرى.|Контрольная цифра не подходит к номеру. Если он верный, нажмите отправку ещё раз.|La clé ne correspond pas au numéro. S’il est juste, appuyez encore sur envoyer.
אם נפתח מייל, הכתובת והנושא כבר בו, ונשאר לצרף את הקבצים ולשלוח. אם לא נפתח, שולחים מהתיבה שלך אל הכתובת שלמעלה, ובנושא רק תעודת הזהות.|If an email opened, the address and the subject are in it: attach the files and send. If not, send from your mailbox to the address above, with only the ID number as the subject.|إذا فُتح بريد ففيه العنوان والموضوع، وبقي إرفاق الملفات والإرسال. وإن لم يُفتح فأرسلوا من صندوقكم إلى العنوان أعلاه، والموضوع رقم الهوية فقط.|Если письмо открылось, адрес и тема уже в нём: приложите файлы и отправьте. Если нет, отправьте из своего ящика на адрес выше, в теме только номер удостоверения.|Si un e-mail s’est ouvert, l’adresse et l’objet y sont : joignez les fichiers et envoyez. Sinon, écrivez depuis votre boîte à l’adresse ci-dessus, avec seulement le numéro d’identité en objet.
פתיחת מייל להדפסה|Open the print email|فتح بريد الطباعة|Открыть письмо для печати|Ouvrir l’e-mail d’impression
המייל נפתח עם הנמען והנושא. אחרי שהוא נפתח, מוסיפים בו את הקבצים להדפסה ושולחים.|The email opens with the address and the subject. Once it is open, add the files to print and send it.|يُفتح البريد مع المرسَل إليه والموضوع. بعد فتحه أضيفوا إليه ملفات الطباعة وأرسلوه.|Письмо откроется с адресом и темой. Когда оно откроется, добавьте в него файлы для печати и отправьте.|L’e-mail s’ouvre avec le destinataire et l’objet. Une fois ouvert, ajoutez-y les fichiers à imprimer et envoyez-le.
מייל עם הנמען|Email with the address|بريد مع المرسَل إليه|Письмо с адресом|E-mail avec le destinataire
הנמען והנושא כבר כתובים. את הקובץ מצרפים במייל עצמו.|The address and the subject are filled in. You attach the file in the email itself.|المرسَل إليه والموضوع مكتوبان. الملف يُرفق في البريد نفسه.|Адрес и тема уже заполнены. Файл прикрепляют в самом письме.|Le destinataire et l’objet sont remplis. Le fichier se joint dans l’e-mail.
מייל עם הקובץ|Email with the file|بريد مع الملف|Письмо с файлом|E-mail avec le fichier
הקובץ כבר מצורף. הכתובת מועתקת, ובמייל מדביקים אותה בשדה "אל".|The file is attached. The address is copied, and you paste it in “To”.|الملف مرفق. يُنسخ العنوان، ويُلصق في خانة "إلى" في البريد.|Файл уже прикреплён. Адрес копируется, его вставляют в поле «Кому».|Le fichier est joint. L’adresse est copiée : collez-la dans « À ».
הטלפון לא מאפשר לאתר לפתוח מייל שיש בו גם נמען וגם קובץ.|Phones do not let a site open an email with both an address and a file.|لا يسمح الهاتف لموقع بفتح بريد فيه مرسَل إليه وملف معًا.|Телефон не позволяет сайту открыть письмо сразу и с адресом, и с файлом.|Le téléphone ne permet pas à un site d’ouvrir un e-mail avec à la fois un destinataire et un fichier.
שליחה להדפסה|Send to print|إرسال للطباعة|Отправить на печать|Envoyer à l’impression
צירוף קבצים|Attach files|إرفاق ملفات|Приложить файлы|Joindre des fichiers
מספר תעודת זהות|ID number|رقم الهوية|Номер удостоверения личности|Numéro d’identité
המייל יוצא מהתיבה שלך, ובמדפסת מזהים אותו לפי תעודת הזהות שבנושא. CrackPie לא שומר אותה ולא את הקבצים.|The email goes out from your own mailbox, and the printer finds it by the ID number in the subject. CrackPie keeps neither it nor the files.|يخرج البريد من صندوقكم، والطابعة تتعرف عليه برقم الهوية في الموضوع. لا يحفظ CrackPie الرقم ولا الملفات.|Письмо уходит из вашего ящика, а принтер находит его по номеру в теме. CrackPie не хранит ни номер, ни файлы.|L’e-mail part de votre boîte, et l’imprimante le retrouve par le numéro en objet. CrackPie ne garde ni le numéro ni les fichiers.
במדפסת|At the printer|عند الطابعة|У принтера|À l’imprimante
בוחרים בשחרור להדפסה.|Choose to release a print.|اختاروا تحرير الطباعة.|Выберите выпуск печати.|Choisissez de libérer l’impression.
מקלידים את מספר תעודת הזהות, ובוחרים את הקובץ.|Type the ID number, and choose the file.|اكتبوا رقم الهوية واختاروا الملف.|Введите номер удостоверения и выберите файл.|Tapez le numéro d’identité et choisissez le fichier.
שליחה להדפסה, מחירים ומיקומי המדפסות|Sending to print, prices and where the printers are|الإرسال للطباعة والأسعار ومواقع الطابعات|Отправка на печать, цены и где стоят принтеры|Envoi à l’impression, prix et emplacement des imprimantes
תו חניה|Parking permit|تصريح وقوف|Парковка|Parking
הזמנת תו חניה לרכב שלך|Ordering a parking permit for your car|طلب تصريح وقوف لسيارتك|Заказ разрешения на парковку|Commander un permis pour votre voiture
{0} אגורות לדף|{0} agorot a sheet|{0} أغورة للورقة|{0} агорот за лист|{0} agorot la feuille
{0} ש"ח לדף|{0} NIS a sheet|{0} شيكل للورقة|{0} шек. за лист|{0} NIS la feuille
העתקת הכתובת|Copy the address|نسخ العنوان|Скопировать адрес|Copier l’adresse
הכתובת הועתקה.|The address was copied.|نُسخ العنوان.|Адрес скопирован.|L’adresse est copiée.
מדפסת אחת|One printer|طابعة واحدة|Один принтер|Une imprimante
{0} מדפסות|{0} printers|{0} طابعة|Принтеров: {0}|{0} imprimantes
סוג המדפסת|Kind of printer|نوع الطابعة|Вид принтера|Type d’imprimante
הכול|All|الكل|Все|Tout
צבע|Colour|ملوّن|Цвет|Couleur
סריקה וצילום|Scan and copy|مسح ونسخ|Скан и копия|Scan et copie
איך להדפיס|How to print|طريقة الطباعة|Как печатать|Comment imprimer
משלמים במדפסת, בכרטיס הסטודנט או בכרטיס אשראי.|Pay at the printer, with the student card or a credit card.|ادفعوا عند الطابعة ببطاقة الطالب أو بطاقة الائتمان.|Оплатите у принтера студенческой или кредитной картой.|Payez à l’imprimante, avec la carte d’étudiant ou une carte bancaire.
טעינת כרטיס הסטודנט|Top up the student card|شحن بطاقة الطالب|Пополнить студенческую карту|Recharger la carte d’étudiant
הדפסה מאפליקציית הטכניון|Printing from the Technion app|الطباعة من تطبيق التخنيون|Печать из приложения Техниона|Imprimer depuis l’appli du Technion
הדף של אס"ט|The students’ association page|صفحة اتحاد الطلبة|Страница студенческого союза|La page de l’association étudiante
איפה מדפיסים|Where to print|أين تُطبع|Где печатать|Où imprimer
חיפוש לפי בניין או פקולטה|Search by building or faculty|بحث حسب المبنى أو الكلية|Поиск по зданию или факультету|Chercher par bâtiment ou faculté
חיפוש מדפסת|Search for a printer|بحث عن طابعة|Поиск принтера|Chercher une imprimante
משהו לא עובד?|Something not working?|شيء لا يعمل؟|Что-то не работает?|Un problème ?
נגמר הנייר, חיוב שגוי או בעיה בטעינה: פונים לחברת מפעיל.|No paper, a wrong charge or a top-up problem: contact the Mafil company.|نفد الورق أو خصم خاطئ أو مشكلة في الشحن: توجهوا إلى شركة مفعيل.|Нет бумаги, неверное списание или сбой пополнения: обращайтесь в компанию «Мафиль».|Plus de papier, débit erroné ou recharge impossible : contactez la société Mafil.
הזמנת תו חניה|Ordering a parking permit|طلب تصريح وقوف|Заказ разрешения на парковку|Commander un permis de stationnement
ההזמנה נעשית באתר של יחידת הביטחון, ולא ב-SAP. שם מופיעים גם המחיר, המועדים והמסמכים שצריך לצרף.|It is ordered on the security unit’s site, not in SAP. The price, the dates and the documents to attach are there too.|يتم الطلب في موقع وحدة الأمن وليس في SAP. هناك أيضًا السعر والمواعيد والمستندات المطلوبة.|Заказ оформляется на сайте службы безопасности, а не в SAP. Там же цена, сроки и нужные документы.|La commande se fait sur le site de l’unité de sécurité, pas dans SAP. Le prix, les dates et les documents à joindre y sont aussi.
להזמנת תו חניה|Order a parking permit|لطلب تصريح وقوف|Заказать разрешение|Commander un permis
איזה תו|Which permit|أي تصريح|Какое разрешение|Quel permis
מה צריך להכין|What to prepare|ما يجب تحضيره|Что подготовить|Ce qu’il faut préparer
הפרטים שלך|Your details|بياناتك|Ваши данные|Vos informations
הרכב|The car|السيارة|Машина|La voiture
מסמכים והערות|Documents and notes|مستندات وملاحظات|Документы и примечания|Documents et remarques
התנאים של יחידת הביטחון|The security unit’s terms|شروط وحدة الأمن|Условия службы безопасности|Les conditions de l’unité de sécurité
היצרן והצבע מתמלאים לפי מספר הרכב, ממאגר הרישוי של משרד התחבורה.|The make and colour are filled in by the car number, from the Ministry of Transport’s registry.|تُملأ الشركة واللون حسب رقم السيارة، من سجل وزارة المواصلات.|Марка и цвет заполняются по номеру машины из реестра министерства транспорта.|La marque et la couleur sont remplies d’après le numéro, depuis le registre du ministère des Transports.
עוד לא נבחר קובץ|No file chosen yet|لم يُختر ملف بعد|Файл ещё не выбран|Aucun fichier choisi
הקובץ גדול מדי. אפשר עד {0} מגה-בייט.|The file is too large. Up to {0} MB.|الملف كبير جدًا. الحد {0} ميغابايت.|Файл слишком большой. Не более {0} МБ.|Le fichier est trop lourd. {0} Mo au plus.
הקבצים גדולים מדי יחד. אפשר עד {0} מגה-בייט.|The files are too large together. Up to {0} MB.|الملفات معًا كبيرة جدًا. الحد {0} ميغابايت.|Файлы вместе слишком большие. Не более {0} МБ.|Les fichiers sont trop lourds ensemble. {0} Mo au plus.
הקבצים גדולים מדי למייל אחד. אפשר עד {0} מגה-בייט.|The files are too large for one email. Up to {0} MB.|الملفات كبيرة جدًا لبريد واحد. الحد {0} ميغابايت.|Файлы слишком большие для одного письма. Не более {0} МБ.|Les fichiers sont trop lourds pour un e-mail. {0} Mo au plus.
צריך לצרף קובץ.|Attach a file.|يجب إرفاق ملف.|Нужно приложить файл.|Joignez un fichier.
צריך לסמן כדי להמשיך.|Tick this to continue.|يجب التأشير للمتابعة.|Отметьте, чтобы продолжить.|Cochez pour continuer.
צריך למלא.|This is needed.|يجب التعبئة.|Нужно заполнить.|À remplir.
צריך לתקן.|This has to be corrected.|يجب التصحيح.|Нужно исправить.|À corriger.
המספר לא שלם.|The number is not complete.|الرقم غير كامل.|Номер неполный.|Le numéro est incomplet.
הכתובת לא תקינה.|The address is not valid.|العنوان غير صحيح.|Адрес неверный.|L’adresse n’est pas valide.
המשך לאישור|Continue to approval|المتابعة للموافقة|Перейти к подтверждению|Continuer vers la validation
אישור ושליחה|Approve and send|موافقة وإرسال|Подтвердить и отправить|Valider et envoyer
חזרה לעריכה|Back to editing|العودة للتعديل|Вернуться к правке|Revenir à la saisie
לשלוח את הבקשה ליחידת הביטחון?|Send the request to the security unit?|إرسال الطلب إلى وحدة الأمن؟|Отправить заявку в службу безопасности?|Envoyer la demande à l’unité de sécurité ?
מספר רכב:|Car number:|رقم السيارة:|Номер машины:|Numéro de la voiture :
קובץ אחד|One file|ملف واحد|Один файл|Un fichier
{0} קבצים|{0} files|{0} ملفات|Файлов: {0}|{0} fichiers
הבקשה יוצאת בשמך, עם הפרטים וההתחייבויות שסימנת.|The request goes out in your name, with the details and commitments you ticked.|يخرج الطلب باسمك مع البيانات والتعهدات التي أشّرت عليها.|Заявка уходит от вашего имени, с указанными данными и обязательствами.|La demande part en votre nom, avec les informations et engagements que vous avez cochés.
פותח את הטופס של יחידת הביטחון...|Opening the security unit’s form...|يفتح نموذج وحدة الأمن...|Открываю форму службы безопасности...|Ouverture du formulaire de l’unité de sécurité...
שולח שלב {0} מתוך {1}...|Sending step {0} of {1}...|يرسل المرحلة {0} من {1}...|Отправляю шаг {0} из {1}...|Envoi de l’étape {0} sur {1}...
הבקשה נשלחה ליחידת הביטחון.|The request was sent to the security unit.|أُرسل الطلب إلى وحدة الأمن.|Заявка отправлена в службу безопасности.|La demande a été envoyée à l’unité de sécurité.
יחידת הביטחון לא קיבלה את הטופס, והבקשה לא נשלחה.|The security unit did not accept the form, and the request was not sent.|لم تقبل وحدة الأمن النموذج، ولم يُرسل الطلب.|Служба безопасности не приняла форму, заявка не отправлена.|L’unité de sécurité n’a pas accepté le formulaire, et la demande n’est pas partie.
הטופס של יחידת הביטחון השתנה בינתיים, ולא נשלח כלום. התשובות שלך נשארו, וכדאי לעבור עליהן שוב.|The security unit’s form has changed meanwhile, and nothing was sent. Your answers are kept; go over them again.|تغيّر نموذج وحدة الأمن في هذه الأثناء ولم يُرسل شيء. إجاباتك محفوظة ويُستحسن مراجعتها.|Форма службы безопасности тем временем изменилась, ничего не отправлено. Ответы сохранены, проверьте их ещё раз.|Le formulaire de l’unité de sécurité a changé entre-temps, et rien n’est parti. Vos réponses sont gardées ; relisez-les.
יחידת הביטחון לא ענתה אם הבקשה התקבלה. לפני ששולחים שוב, כדאי לבדוק אם הגיע מייל.|The security unit did not say whether the request arrived. Before sending again, check if an email came.|لم تُجب وحدة الأمن إن كان الطلب قد وصل. قبل الإرسال مجددًا تحققوا من وصول بريد.|Служба безопасности не ответила, принята ли заявка. Прежде чем отправлять снова, проверьте почту.|L’unité de sécurité n’a pas dit si la demande est arrivée. Avant de renvoyer, vérifiez vos e-mails.
אפשר לשאול במשרד אישורי הכניסה: {0}|You can ask the entry permits office: {0}|يمكن السؤال في مكتب تصاريح الدخول: {0}|Можно спросить в отделе пропусков: {0}|Vous pouvez demander au bureau des permis d’entrée : {0}
לא הצלחתי להשלים את הטופס מול יחידת הביטחון, והבקשה לא נשלחה. אפשר לנסות שוב.|The form could not be completed with the security unit, and the request was not sent. You can try again.|تعذّر إكمال النموذج لدى وحدة الأمن، ولم يُرسل الطلب. يمكن المحاولة مجددًا.|Не удалось заполнить форму службы безопасности, заявка не отправлена. Можно попробовать снова.|Le formulaire n’a pas pu être complété auprès de l’unité de sécurité, et la demande n’est pas partie. Vous pouvez réessayer.
להמשך באתר של יחידת הביטחון|Continue on the security unit’s site|المتابعة في موقع وحدة الأمن|Продолжить на сайте службы безопасности|Continuer sur le site de l’unité de sécurité
בטופס יש שאלה ש-CrackPie עוד לא יודע להציג, ולכן צריך למלא אותו באתר.|The form has a question CrackPie cannot show yet, so it has to be filled in on the site.|في النموذج سؤال لا يستطيع CrackPie عرضه بعد، لذلك يجب تعبئته في الموقع.|В форме есть вопрос, который CrackPie пока не умеет показывать, поэтому заполните её на сайте.|Le formulaire contient une question que CrackPie ne sait pas encore afficher ; il faut le remplir sur le site.
פתיחת הטופס|Open the form|فتح النموذج|Открыть форму|Ouvrir le formulaire
הטופס באתר|The form on the site|النموذج في الموقع|Форма на сайте|Le formulaire sur le site
מביא את הטופס מיחידת הביטחון...|Bringing the form from the security unit...|يجلب النموذج من وحدة الأمن...|Загружаю форму службы безопасности...|Chargement du formulaire de l’unité de sécurité...
האתר של יחידת הביטחון לא ענה.|The security unit’s site did not answer.|لم يُجب موقع وحدة الأمن.|Сайт службы безопасности не ответил.|Le site de l’unité de sécurité n’a pas répondu.
לא הצלחתי לקרוא את הטופס של יחידת הביטחון.|The security unit’s form could not be read.|تعذّرت قراءة نموذج وحدة الأمن.|Не удалось прочитать форму службы безопасности.|Le formulaire de l’unité de sécurité n’a pas pu être lu.
שליחה ממייל אחר|Send from another email|إرسال من بريد آخر|Отправить с другой почты|Envoyer d’une autre adresse
לשלוח את המייל להדפסה?|Send the email to print?|إرسال البريد للطباعة؟|Отправить письмо на печать?|Envoyer l’e-mail à l’impression ?
מ:|From:|من:|От:|De :
התיבה שלך ב-Outlook של הטכניון|Your Technion Outlook mailbox|صندوق بريدك في Outlook التخنيون|Ваш ящик Outlook Техниона|Votre boîte Outlook du Technion
אל:|To:|إلى:|Кому:|À :
נושא:|Subject:|الموضوع:|Тема:|Objet :
Outlook נפתח בחלון קטן. אם הוא מבקש להתחבר, מתחברים שם, והמייל ימשיך לבד.|Outlook opens in a small window. If it asks you to sign in, sign in there and the email goes on by itself.|يُفتح Outlook في نافذة صغيرة. إن طلب تسجيل الدخول فسجّلوا هناك ويتابع البريد وحده.|Outlook откроется в маленьком окне. Если он попросит войти, войдите там, и письмо продолжится само.|Outlook s’ouvre dans une petite fenêtre. S’il demande une connexion, connectez-vous et l’e-mail continue seul.
מצרף את הקבצים ב-Outlook...|Attaching the files in Outlook...|يُرفق الملفات في Outlook...|Прикладываю файлы в Outlook...|Ajout des fichiers dans Outlook...
המייל נשלח. עכשיו אפשר לשחרר את ההדפסה במדפסת.|The email was sent. Now you can release the print at the printer.|أُرسل البريد. يمكن الآن تحرير الطباعة عند الطابعة.|Письмо отправлено. Теперь печать можно выпустить у принтера.|L’e-mail est parti. Vous pouvez libérer l’impression à l’imprimante.
לא הצלחתי לשלוח לבד. המייל פתוח בחלון של Outlook: בודקים שם את הנמען, הנושא והקבצים, ולוחצים על "שלח".|It could not be sent by itself. The email is open in the Outlook window: check the recipient, subject and files there, and press “Send”.|تعذّر الإرسال تلقائيًا. البريد مفتوح في نافذة Outlook: تحققوا من المستلم والموضوع والملفات واضغطوا "إرسال".|Не удалось отправить само. Письмо открыто в окне Outlook: проверьте там адресата, тему и файлы и нажмите «Отправить».|L’envoi automatique a échoué. L’e-mail est ouvert dans la fenêtre Outlook : vérifiez le destinataire, l’objet et les fichiers, puis « Envoyer ».
החלון של Outlook נסגר לפני שהמייל יצא. אם לא שלחת אותו שם, הוא לא נשלח.|The Outlook window closed before the email went out. If you did not send it there, it was not sent.|أُغلقت نافذة Outlook قبل خروج البريد. إن لم ترسلوه هناك فلم يُرسل.|Окно Outlook закрылось до отправки. Если вы не отправили письмо там, оно не ушло.|La fenêtre Outlook s’est fermée avant l’envoi. Si vous ne l’avez pas envoyé là-bas, il n’est pas parti.
לא הצלחתי לפתוח את Outlook, ולא נשלח כלום.|Outlook could not be opened, and nothing was sent.|تعذّر فتح Outlook ولم يُرسل شيء.|Не удалось открыть Outlook, ничего не отправлено.|Outlook n’a pas pu s’ouvrir, et rien n’est parti.
איזה תו מגיע לי?|Which permit am I entitled to?|أي تصريح يحق لي؟|Какое разрешение мне положено?|À quel permis ai-je droit ?
לבדוק לפני שמזמינים|Check before ordering|للتحقق قبل الطلب|Проверьте перед заказом|À vérifier avant de commander
יצירת קשר|Contact|اتصال|Связаться|Contact
טלפון, דוא"ל ושעות קבלה|Phone, email and opening hours|هاتف وبريد وساعات الاستقبال|Телефон, почта и часы приёма|Téléphone, e-mail et horaires
פתיחה|Open|فتح|Открыть|Ouvrir
פתיחה: {0}|Open: {0}|فتح: {0}|Открыть: {0}|Ouvrir : {0}
תו חניה הוא לרכב שלך. לרכב של מי שבא לבקר, משתמשים ב"הזמנת אורח".|A parking permit is for your own car. For a visitor’s car, use “Invite a guest”.|تصريح الوقوف لسيارتكم. لسيارة زائر استخدموا "دعوة ضيف".|Разрешение — для вашей машины. Для машины гостя есть «Пригласить гостя».|Le permis est pour votre voiture. Pour celle d’un visiteur, utilisez « Inviter un ami ».
A4, שחור-לבן, צד אחד|A4, black and white, one side|A4، أبيض وأسود، وجه واحد|A4, чёрно-белая, односторонняя|A4, noir et blanc, recto
A4, שחור-לבן, דו-צדדי|A4, black and white, both sides|A4، أبيض وأسود، وجهان|A4, чёрно-белая, двусторонняя|A4, noir et blanc, recto verso
A4, צבעוני, צד אחד|A4, colour, one side|A4، ملوّن، وجه واحد|A4, цветная, односторонняя|A4, couleur, recto
A4, שחור-לבן, 2 שקופיות בדף, צד אחד|A4, black and white, 2 slides a page, one side|A4، أبيض وأسود، شريحتان في الصفحة، وجه واحد|A4, чёрно-белая, 2 слайда на странице, односторонняя|A4, noir et blanc, 2 diapos par page, recto
A4, שחור-לבן, 2 שקופיות בדף, דו-צדדי|A4, black and white, 2 slides a page, both sides|A4، أبيض وأسود، شريحتان في الصفحة، وجهان|A4, чёрно-белая, 2 слайда на странице, двусторонняя|A4, noir et blanc, 2 diapos par page, recto verso
A4, שחור-לבן, 4 שקופיות בדף, צד אחד|A4, black and white, 4 slides a page, one side|A4، أبيض وأسود، 4 شرائح في الصفحة، وجه واحد|A4, чёрно-белая, 4 слайда на странице, односторонняя|A4, noir et blanc, 4 diapos par page, recto
A4, שחור-לבן, 4 שקופיות בדף, דו-צדדי|A4, black and white, 4 slides a page, both sides|A4، أبيض وأسود، 4 شرائح في الصفحة، وجهان|A4, чёрно-белая, 4 слайда на странице, двусторонняя|A4, noir et blanc, 4 diapos par page, recto verso
A3, שחור-לבן, צד אחד|A3, black and white, one side|A3، أبيض وأسود، وجه واحد|A3, чёрно-белая, односторонняя|A3, noir et blanc, recto
A3, שחור-לבן, דו-צדדי|A3, black and white, both sides|A3، أبيض وأسود، وجهان|A3, чёрно-белая, двусторонняя|A3, noir et blanc, recto verso
A3, צבעוני, צד אחד|A3, colour, one side|A3، ملوّن، وجه واحد|A3, цветная, односторонняя|A3, couleur, recto
A4, שחור-לבן|A4, black and white|A4، أبيض وأسود|A4, чёрно-белая|A4, noir et blanc
A4, צבע|A4, colour|A4، ملوّن|A4, цвет|A4, couleur
A4, משולבת, שחור-לבן|A4, scans and copies, black and white|A4، متعددة الوظائف، أبيض وأسود|A4, МФУ, чёрно-белая|A4, multifonction, noir et blanc
A4, משולבת, צבע|A4, scans and copies, colour|A4، متعددة الوظائف، ملوّن|A4, МФУ, цвет|A4, multifonction, couleur
A3, משולבת, שחור-לבן|A3, scans and copies, black and white|A3، متعددة الوظائف، أبيض وأسود|A3, МФУ, чёрно-белая|A3, multifonction, noir et blanc
A3, משולבת, צבע|A3, scans and copies, colour|A3، متعددة الوظائف، ملوّن|A3, МФУ, цвет|A3, multifonction, couleur
שכר לימוד, זיכויים ומה נשאר לשלם|Tuition, credits and what is left to pay|القسط، الأرصدة وما تبقّى للدفع|Плата за учёбу, возвраты и остаток к оплате|Droits d’inscription, avoirs et reste à payer
קורס מספר {0}|course number {0}|مساق رقم {0}|курс номер {0}|cours numéro {0}
{0} וגם {1}|{0} and {1}|{0} وأيضًا {1}|{0} и {1}|{0} et {1}
• {0}|• {0}|• {0}|• {0}|• {0}
חסר לך קדם, {0}.|You are missing a prerequisite, {0}.|ينقصك متطلّب سابق، {0}.|Не хватает предварительного курса: {0}.|Il vous manque un prérequis, {0}.
חסר לך קדם. מספיקה אחת מהאפשרויות:|You are missing a prerequisite. One of these is enough:|ينقصك متطلّب سابق. يكفي أحد الخيارات:|Не хватает предварительного курса. Достаточно одного из вариантов:|Il vous manque un prérequis. Une de ces options suffit :
ועוד {0} אפשרויות.|And {0} more options.|وخيارات أخرى: {0}.|И ещё вариантов: {0}.|Et {0} autres options.
הקדמים של {0} לא נבדקו.|The prerequisites of {0} were not checked.|لم تُفحص المتطلّبات السابقة لـ{0}.|Предварительные курсы для {0} не проверены.|Les prérequis de {0} n’ont pas été vérifiés.
קורסים שלא הושלמו|Courses not completed|مساقات لم تكتمل|Незавершённые курсы|Cours non terminés
סיבה: {0}|Reason: {0}|السبب: {0}|Причина: {0}|Motif : {0}
נרשם ב-{0}|Registered on {0}|سُجّل في {0}|Запись от {0}|Inscrit le {0}
הושלם ללא הצלחה|Not passed|انتهى دون نجاح|Не сдан|Non validé
הושלם בהצלחה|Passed|أُنجز بنجاح|Сдан|Validé
נרשם|Registered|مسجَّل|Записан|Inscrit
בוטל ע"י הסטודנט|Cancelled by the student|ألغاه الطالب|Отменено студентом|Annulé par l’étudiant
רישום בוטל מסיבה מנהלית|Cancelled for an administrative reason|أُلغي التسجيل لسبب إداري|Отменено по административной причине|Annulé pour raison administrative
ביטול בקשת רישום|Registration request cancelled|إلغاء طلب التسجيل|Заявка на запись отменена|Demande d’inscription annulée
מרצים אחראים|Lecturers in charge|المحاضرون المسؤولون|Ответственные преподаватели|Enseignants responsables
מרצה אחראי|Lecturer in charge|المحاضر المسؤول|Ответственный преподаватель|Enseignant responsable
שפת ההוראה|Teaching language|لغة التدريس|Язык преподавания|Langue d’enseignement
סילבוס|Syllabus|المنهاج|Программа курса|Programme du cours
סגירת הסילבוס|Close the syllabus|إغلاق المنهاج|Закрыть программу|Fermer le programme
הערה לסמסטר|Note for the semester|ملاحظة للفصل|Примечание к семестру|Remarque pour le semestre
הערות לקורס|Notes on the course|ملاحظات على المساق|Примечания к курсу|Remarques sur le cours
פרטי הקורס לא נטענו.|The course details did not load.|لم تُحمّل تفاصيل المساق.|Сведения о курсе не загрузились.|Les détails du cours n’ont pas été chargés.
הרשמה ל{0}:|Sign-up for {0}:|التسجيل لـ{0}:|Запись на {0}:|Inscription à {0} :
מסכים נוספים|More screens|شاشات أخرى|Другие экраны|Autres écrans
בלי סמסטר|No semester|بدون فصل|Без семестра|Sans semestre
גם ציוני מטלות, מבחנים וסריקות|Assignment and exam grades, and scans|أيضًا علامات الوظائف والامتحانات والمسوح|Также оценки за задания, экзамены и сканы|Aussi les notes des devoirs, des examens et les copies
הם נמצאים באתר הציונים, שדורש התחברות משלו. ייפתח חלון קטן של האתר, והוא ייסגר לבד אחרי ההתחברות.|They are on the grades site, which needs its own sign-in. A small window of the site opens, and closes by itself after you sign in.|توجد في موقع العلامات الذي يتطلب تسجيل دخول خاصًا به. ستُفتح نافذة صغيرة للموقع وتُغلق وحدها بعد تسجيل الدخول.|Они на сайте оценок, где нужен отдельный вход. Откроется небольшое окно сайта и само закроется после входа.|Elles sont sur le site de notes, qui demande sa propre connexion. Une petite fenêtre du site s’ouvre et se ferme seule après la connexion.
לא הצלחתי להציג כאן את המסמך, אבל אפשר להוריד אותו.|The document could not be shown here, but it can be downloaded.|تعذّر عرض المستند هنا، لكن يمكن تنزيله.|Не удалось показать документ здесь, но его можно скачать.|Le document n’a pas pu être affiché ici, mais on peut le télécharger.
עמוד {0} מתוך {1}|Page {0} of {1}|صفحة {0} من {1}|Страница {0} из {1}|Page {0} sur {1}
אתר הציונים לא ענה, ולכן חסרים כאן ציוני המטלות והסריקות.|The grades site did not answer, so assignment grades and scans are missing here.|لم يستجب موقع العلامات، لذلك تنقص هنا علامات الوظائف والمسوح.|Сайт оценок не ответил, поэтому здесь нет оценок за задания и сканов.|Le site de notes n’a pas répondu : les notes des devoirs et les copies manquent ici.
לא הצלחתי לקבל את הציונים מ-SAP.|Could not get the grades from SAP.|تعذّر الحصول على العلامات من SAP.|Не удалось получить оценки из SAP.|Impossible d’obtenir les notes depuis SAP.
הציונים מגיעים מ-SAP, בלי התחברות נוספת. הם לא נשמרים ולא נשלחים לשום מקום.|The grades come from SAP, with no other sign-in. They are not stored and not sent anywhere.|العلامات تأتي من SAP دون تسجيل دخول إضافي. لا تُحفظ ولا تُرسل إلى أي مكان.|Оценки приходят из SAP без отдельного входа. Они не сохраняются и никуда не отправляются.|Les notes viennent de SAP, sans autre connexion. Elles ne sont ni conservées ni envoyées.
עוד אין ציונים ב-SAP.|There are no grades in SAP yet.|لا توجد علامات في SAP بعد.|В SAP пока нет оценок.|Il n’y a pas encore de notes dans SAP.
ציונים|Grades|العلامات|Оценки|Notes
תשלומים|Payments|المدفوعات|Платежи|Paiements
עבר|Pass|ناجح|Зачёт|Admis
נכשל|Fail|راسب|Незачёт|Échec
טיוטה|Draft|مسودّة|Черновик|Brouillon
ממתין לאישור|Awaiting approval|بانتظار الموافقة|Ждёт утверждения|En attente d’approbation
אושר|Approved|تمت الموافقة|Утверждено|Approuvé
נדחה|Rejected|مرفوض|Отклонено|Refusé
פתיחה ב-SAP|Open in SAP|فتح في SAP|Открыть в SAP|Ouvrir dans SAP
לא הצלחתי לקבל את המידע מ-SAP.|Could not get the information from SAP.|تعذّر الحصول على المعلومات من SAP.|Не удалось получить данные из SAP.|Impossible d’obtenir les informations depuis SAP.
נשאר לתשלום|Left to pay|المتبقّي للدفع|Осталось оплатить|Reste à payer
יתרה לזכותך|Balance in your favour|رصيد لصالحك|Остаток в вашу пользу|Solde en votre faveur
הכול שולם|All paid|دُفع كل شيء|Всё оплачено|Tout est payé
שולם חלקית|Partly paid|مدفوع جزئيًا|Оплачено частично|Payé en partie
לתשלום|To pay|للدفع|К оплате|À payer
זיכוי שעוד לא נוצל|Credit not used yet|رصيد لم يُستخدم بعد|Неиспользованный возврат|Avoir non utilisé
זיכוי|Credit|رصيد دائن|Возврат|Avoir
שולם|Paid|مدفوع|Оплачено|Payé
אין חיובים להצגה|No charges to show|لا توجد رسوم للعرض|Нет начислений|Aucun frais à afficher
חיובים שקשורים לרישום לסמסטר יופיעו כאן כשיפורסמו ב-SAP.|Charges for a semester’s registration will appear here when SAP publishes them.|ستظهر هنا رسوم التسجيل للفصل عند نشرها في SAP.|Начисления за запись на семестр появятся здесь, когда SAP их опубликует.|Les frais liés à l’inscription au semestre apparaîtront ici dès leur publication dans SAP.
אלה החיובים שצמודים לרישום שלך לכל סמסטר, כמו ש-SAP מציג אותם. ייתכן שיש חיובים שמנוהלים במקום אחר ולא מופיעים כאן. אי אפשר לשלם מכאן.|These are the charges attached to your registration for each semester, as SAP shows them. Charges managed elsewhere may not appear here. You cannot pay from here.|هذه هي الرسوم المرتبطة بتسجيلك لكل فصل كما يعرضها SAP. قد توجد رسوم تُدار في مكان آخر ولا تظهر هنا. لا يمكن الدفع من هنا.|Это начисления, связанные с вашей записью на каждый семестр, как их показывает SAP. Начисления, которые ведутся в другом месте, могут здесь не отображаться. Оплатить отсюда нельзя.|Voici les frais liés à votre inscription pour chaque semestre, tels que SAP les affiche. Des frais gérés ailleurs peuvent ne pas figurer ici. Le paiement n’est pas possible ici.
סך הכול, אחרי זיכויים|Total, after credits|المجموع بعد الأرصدة|Всего, с учётом возвратов|Total, après avoirs
פירוט: שורה אחת|Details: one line|التفصيل: سطر واحد|Подробно: одна строка|Détail : une ligne
פירוט: {0} שורות|Details: {0} lines|التفصيل: {0} أسطر|Подробно, строк: {0}|Détail : {0} lignes
לתשלום עד {0}|Due by {0}|للدفع حتى {0}|Оплатить до {0}|À payer avant le {0}
לא הצלחתי לקבל את החיובים מ-SAP.|Could not get the charges from SAP.|تعذّر الحصول على الرسوم من SAP.|Не удалось получить начисления из SAP.|Impossible d’obtenir les frais depuis SAP.
עדכון הפרטים ב-SAP|Update the details in SAP|تحديث التفاصيل في SAP|Изменить данные в SAP|Modifier dans SAP
שם|Name|الاسم|Имя|Nom
מספר סטודנט|Student number|رقم الطالب|Номер студента|Numéro d’étudiant
יועץ אקדמי|Academic adviser|المرشد الأكاديمي|Академический консультант|Conseiller académique
דוא"ל טכניוני|Technion email|بريد التخنيون|Почта Техниона|E-mail du Technion
דוא"ל פרטי|Private email|بريد خاص|Личная почта|E-mail personnel
טלפון נייד|Mobile phone|هاتف محمول|Мобильный телефон|Téléphone portable
כתובות|Addresses|العناوين|Адреса|Adresses
הכתובות לא נטענו.|The addresses did not load.|لم تُحمّل العناوين.|Адреса не загрузились.|Les adresses n’ont pas été chargées.
הכתובת לא מולאה|The address is empty|لم يُملأ العنوان|Адрес не указан|Adresse non renseignée
אין כתובות ב-SAP.|There are no addresses in SAP.|لا توجد عناوين في SAP.|В SAP нет адресов.|Il n’y a pas d’adresse dans SAP.
הפרטים מוצגים לך בלבד, ולא נשמרים בדפדפן.|The details are shown only to you, and are not stored in the browser.|تُعرض التفاصيل لك فقط ولا تُحفظ في المتصفح.|Данные видны только вам и не сохраняются в браузере.|Ces informations ne sont visibles que par vous et ne sont pas conservées dans le navigateur.
לא הצלחתי לקבל את הפרטים שלך מ-SAP.|Could not get your details from SAP.|تعذّر الحصول على تفاصيلك من SAP.|Не удалось получить ваши данные из SAP.|Impossible d’obtenir vos informations depuis SAP.
{0} מתוך {1} נק"ז|{0} of {1} credits|{0} من {1} نقطة|{0} из {1} зач. ед.|{0} crédits sur {1}
SAP עוד לא הריץ בדיקה לתוכנית הזאת, ולכן אין לו מה להציג. הרצה נעשית ב-SAP עצמו.|SAP has not run a check for this programme yet, so it has nothing to show. A check is run in SAP itself.|لم يُجرِ SAP فحصًا لهذا البرنامج بعد، لذلك لا شيء للعرض. يُجرى الفحص في SAP نفسه.|SAP ещё не проверял эту программу, поэтому показывать нечего. Проверка запускается в самом SAP.|SAP n’a pas encore lancé de vérification pour ce programme : rien à afficher. Elle se lance dans SAP.
אין תוכנית לבדיקה|No programme to check|لا يوجد برنامج للفحص|Нет программы для проверки|Aucun programme à vérifier
SAP לא מציג לך כרגע תוכנית לימודים לבדיקת גמר תואר.|SAP does not show you a programme to check at the moment.|لا يعرض SAP لك حاليًا برنامجًا لفحص إنهاء اللقب.|SAP сейчас не показывает программу для проверки окончания степени.|SAP ne vous montre actuellement aucun programme à vérifier.
הנק"ז שלי, לפי הקטלוג|My credits, by the catalogue|نقاطي حسب الدليل|Мои зачётные единицы по каталогу|Mes crédits, selon le catalogue
הרצת בדיקה ב-SAP|Run a check in SAP|إجراء فحص في SAP|Запустить проверку в SAP|Lancer une vérification dans SAP
לא הצלחתי לקבל את הבדיקה מ-SAP.|Could not get the check from SAP.|تعذّر الحصول على الفحص من SAP.|Не удалось получить проверку из SAP.|Impossible d’obtenir la vérification depuis SAP.
אישור הפרטים ב-SAP|Confirm the details in SAP|تأكيد التفاصيل في SAP|Подтвердить данные в SAP|Confirmer les informations dans SAP
עוד לא הושלם|Not completed yet|لم يكتمل بعد|Ещё не выполнено|Pas encore terminé
עוד לא התחיל תהליך סיום|No graduation process yet|لم تبدأ عملية التخرّج بعد|Процесс окончания ещё не начат|Aucune procédure de fin d’études
כשהטכניון יפתח לך תהליך של סיום לימודים, המצב שלו יופיע כאן.|When the Technion opens a graduation process for you, its status will appear here.|عندما يفتح التخنيون لك عملية إنهاء الدراسة، ستظهر حالتها هنا.|Когда Технион откроет для вас процесс окончания учёбы, его состояние появится здесь.|Quand le Technion ouvrira votre procédure de fin d’études, son état apparaîtra ici.
לא הצלחתי לקבל את תהליך הסיום מ-SAP.|Could not get the graduation process from SAP.|تعذّر الحصول على عملية التخرّج من SAP.|Не удалось получить процесс окончания из SAP.|Impossible d’obtenir la procédure de fin d’études depuis SAP.
כותרת|Title|العنوان|Название|Titre
כותרת באנגלית|Title in English|العنوان بالإنجليزية|Название на английском|Titre en anglais
סטטוס|Status|الحالة|Статус|Statut
להגשה עד|Submit by|التسليم حتى|Сдать до|À remettre avant le
תאריך ההגשה|Submitted on|تاريخ التسليم|Дата подачи|Date de remise
תזה|Thesis|الأطروحة|Диссертация|Mémoire
הצעת המחקר|Research proposal|مقترح البحث|План исследования|Projet de recherche
התזה|The thesis|الأطروحة|Диссертация|Le mémoire
הגשת מסמכים ב-SAP|Submit documents in SAP|تسليم مستندات في SAP|Подать документы в SAP|Déposer des documents dans SAP
אין תזה ב-SAP|No thesis in SAP|لا توجد أطروحة في SAP|В SAP нет диссертации|Aucun mémoire dans SAP
הצעת המחקר, התזה והסטטוס שלהן יופיעו כאן, למי שלומדים לתואר עם תזה.|The research proposal, the thesis and their status appear here, for students in a degree with a thesis.|يظهر هنا مقترح البحث والأطروحة وحالتهما لمن يدرسون لقبًا مع أطروحة.|План исследования, диссертация и их статус появятся здесь у тех, кто учится на степень с диссертацией.|Le projet de recherche, le mémoire et leur statut apparaissent ici pour les diplômes avec mémoire.
לא הצלחתי לקבל את התזה מ-SAP.|Could not get the thesis from SAP.|تعذّر الحصول على الأطروحة من SAP.|Не удалось получить диссертацию из SAP.|Impossible d’obtenir le mémoire depuis SAP.
דיווח שעות ב-SAP|Report hours in SAP|تسجيل الساعات في SAP|Внести часы в SAP|Déclarer des heures dans SAP
החודש הקודם|Previous month|الشهر السابق|Предыдущий месяц|Mois précédent
החודש הבא|Next month|الشهر التالي|Следующий месяц|Mois suivant
סך הכול החודש|Total this month|المجموع هذا الشهر|Всего за месяц|Total du mois
{0} שעות|{0} hours|{0} ساعات|{0} ч.|{0} heures
לא דווחו שעות בחודש הזה.|No hours were reported in this month.|لم تُسجَّل ساعات في هذا الشهر.|В этом месяце часов нет.|Aucune heure déclarée ce mois-ci.
אין לך גיליון שעות|You have no timesheet|ليس لديك كشف ساعات|У вас нет табеля|Vous n’avez pas de feuille d’heures
גיליון שעות יש רק למי שעובד בטכניון ומדווח ב-SAP.|Only whoever works at the Technion and reports in SAP has a timesheet.|كشف الساعات موجود فقط لمن يعمل في التخنيون ويسجّل في SAP.|Табель есть только у тех, кто работает в Технионе и отчитывается в SAP.|Seules les personnes qui travaillent au Technion et déclarent leurs heures dans SAP ont une feuille d’heures.
לא הצלחתי לקבל את גיליון השעות מ-SAP.|Could not get the timesheet from SAP.|تعذّر الحصول على كشف الساعات من SAP.|Не удалось получить табель из SAP.|Impossible d’obtenir la feuille d’heures depuis SAP.
דיווח אחד ממתין|One entry is waiting|تسجيل واحد ينتظر|Ожидает одна запись|Une déclaration en attente
{0} דיווחים ממתינים|{0} entries are waiting|تسجيلات تنتظر: {0}|Ожидают записей: {0}|{0} déclarations en attente
בדיקה ואישור ב-SAP|Review and approve in SAP|المراجعة والموافقة في SAP|Проверить и утвердить в SAP|Vérifier et approuver dans SAP
אין גיליונות שממתינים לך|No timesheets are waiting for you|لا توجد كشوف تنتظرك|Нет табелей, ожидающих вас|Aucune feuille ne vous attend
דיווחי שעות שמחכים לאישור שלך יופיעו כאן.|Hours that wait for your approval will appear here.|ستظهر هنا الساعات التي تنتظر موافقتك.|Здесь появятся часы, ожидающие вашего утверждения.|Les heures en attente de votre approbation apparaîtront ici.
לא הצלחתי לקבל את הגיליונות מ-SAP.|Could not get the timesheets from SAP.|تعذّر الحصول على الكشوف من SAP.|Не удалось получить табели из SAP.|Impossible d’obtenir les feuilles depuis SAP.
בקשה להוספת קורסים|Request to add courses|طلب إضافة مساقات|Заявление на добавление курсов|Demande d’ajout de cours
בקשה שקורסים שלמדת ייספרו לתואר, גם אם SAP לא סופר אותם לבד.|A request that courses you took count towards the degree, even if SAP does not count them by itself.|طلب احتساب مساقات درستها ضمن اللقب، حتى لو لم يحتسبها SAP تلقائيًا.|Просьба засчитать пройденные курсы в степень, даже если SAP сам их не засчитывает.|Demande pour que des cours suivis comptent dans le diplôme, même si SAP ne les compte pas.
בקשה להחלפת מקצועות|Request to substitute courses|طلب استبدال مساقات|Заявление на замену курсов|Demande de substitution de cours
בקשה שקורס אחד ייחשב במקום קורס אחר שנדרש בתואר.|A request that one course count instead of another that the degree requires.|طلب احتساب مساق بدل مساق آخر مطلوب للقب.|Просьба засчитать один курс вместо другого, обязательного для степени.|Demande pour qu’un cours compte à la place d’un autre exigé par le diplôme.
המשך הבקשה שהתחלת|Continue the request you started|متابعة الطلب الذي بدأته|Продолжить начатое заявление|Continuer la demande commencée
במקום {0}|Instead of {0}|بدل {0}|Вместо: {0}|À la place de {0}
עוד לא הגשת בקשות|You have not submitted requests yet|لم تقدّم طلبات بعد|Вы ещё не подавали заявлений|Vous n’avez pas encore déposé de demande
בקשות שיוגשו יופיעו כאן עם הסטטוס שלהן.|Submitted requests will appear here with their status.|ستظهر هنا الطلبات المقدّمة مع حالتها.|Поданные заявления появятся здесь со статусом.|Les demandes déposées apparaîtront ici avec leur statut.
שם או מספר קורס|Course name or number|اسم المساق أو رقمه|Название или номер курса|Nom ou numéro du cours
הסרת {0}|Remove {0}|إزالة {0}|Убрать {0}|Retirer {0}
מחפש...|Searching...|جارٍ البحث...|Поиск...|Recherche...
החיפוש ב-SAP נכשל. אפשר לנסות שוב.|The search in SAP failed. You can try again.|فشل البحث في SAP. يمكن المحاولة مجددًا.|Поиск в SAP не удался. Попробуйте ещё раз.|La recherche dans SAP a échoué. Vous pouvez réessayer.
לא נמצא קורס כזה.|No such course was found.|لم يُعثر على مساق كهذا.|Такой курс не найден.|Aucun cours trouvé.
בחירת {0}|Choose {0}|اختيار {0}|Выбрать {0}|Choisir {0}
לכל הבקשות|All requests|كل الطلبات|Все заявления|Toutes les demandes
SAP לא מציג לך כרגע תוכנית לימודים, ולכן אי אפשר להגיש.|SAP does not show you a programme at the moment, so a request cannot be submitted.|لا يعرض SAP لك حاليًا برنامجًا دراسيًا، لذلك لا يمكن التقديم.|SAP сейчас не показывает вашу программу, поэтому подать нельзя.|SAP ne vous montre actuellement aucun programme : impossible de déposer une demande.
רשימת התוכניות לא נטענה.|The list of programmes did not load.|لم تُحمّل قائمة البرامج.|Список программ не загрузился.|La liste des programmes n’a pas été chargée.
הקורס הזה כבר נבחר.|This course was already chosen.|تم اختيار هذا المساق بالفعل.|Этот курс уже выбран.|Ce cours est déjà choisi.
אפשר להחליף קורס אחד בכמה, או כמה קורסים באחד, אבל לא כמה בכמה.|One course can be replaced by several, or several by one, but not several by several.|يمكن استبدال مساق واحد بعدة مساقات، أو عدة مساقات بواحد، لكن ليس عدة بعدة.|Один курс можно заменить несколькими или несколько одним, но не несколько несколькими.|Un cours peut être remplacé par plusieurs, ou plusieurs par un seul, mais pas plusieurs par plusieurs.
הקורסים להוספה|Courses to add|المساقات للإضافة|Курсы для добавления|Cours à ajouter
אפשר לבחור עד {0} קורסים.|You can choose up to {0} courses.|يمكن اختيار حتى {0} مساقات.|Можно выбрать курсов: до {0}.|Vous pouvez choisir jusqu’à {0} cours.
החלפה {0}|Substitution {0}|استبدال {0}|Замена {0}|Substitution {0}
הסרת החלפה {0}|Remove substitution {0}|إزالة الاستبدال {0}|Убрать замену {0}|Retirer la substitution {0}
הקורס שנדרש בתואר|The course the degree requires|المساق المطلوب للقب|Курс, обязательный для степени|Le cours exigé par le diplôme
הקורס שייחשב במקומו|The course to count instead|المساق الذي يُحتسب بدله|Курс, который зачесть вместо него|Le cours qui compterait à sa place
תוכנית הלימודים|Programme of study|برنامج الدراسة|Учебная программа|Programme d’études
החלפה נוספת באותה בקשה|Another substitution in the same request|استبدال آخر في الطلب نفسه|Ещё одна замена в том же заявлении|Une autre substitution dans la même demande
הסבר לבקשה|Explanation|شرح الطلب|Пояснение к заявлению|Explication de la demande
אישור של היועץ האקדמי|Approval of the academic adviser|موافقة المرشد الأكاديمي|Согласие академического консультанта|Accord du conseiller académique
התוכנית הזאת דורשת לצרף אישור.|This programme requires an approval to be attached.|هذا البرنامج يتطلب إرفاق موافقة.|Для этой программы нужно приложить согласие.|Ce programme exige de joindre un accord.
הגשה|Submit|تقديم|Подать|Déposer
הקובץ {0} יצורף.|The file {0} will be attached.|سيُرفق الملف {0}.|Будет приложен файл {0}.|Le fichier {0} sera joint.
הבקשה תישלח ל-SAP לטיפול הטכניון.|The request will be sent to SAP for the Technion to handle.|سيُرسل الطلب إلى SAP ليعالجه التخنيون.|Заявление будет отправлено в SAP на рассмотрение Техниона.|La demande sera envoyée à SAP pour traitement par le Technion.
מחיקת הטיוטה|Delete the draft|حذف المسودّة|Удалить черновик|Supprimer le brouillon
קורס אחד לפחות|At least one course|مساق واحد على الأقل|Хотя бы один курс|Au moins un cours
שפת הקורס|Course language|لغة المساق|Язык курса|Langue du cours
שפת הקורס: {0}|Course language: {0}|لغة المساق: {0}|Язык курса: {0}|Langue du cours : {0}
כל השפות|All languages|كل اللغات|Все языки|Toutes les langues
טוען שפות...|Loading languages...|جارٍ تحميل اللغات...|Загрузка языков...|Chargement des langues...
לא הצלחתי לקבל את שפות הקורסים מ-SAP.|Could not get the course languages from SAP.|تعذّر الحصول على لغات المساقات من SAP.|Не удалось получить языки курсов из SAP.|Impossible d’obtenir les langues des cours depuis SAP.
עברית|Hebrew|العبرية|Иврит|Hébreu
ערבית|Arabic|العربية|Арабский|Arabe
רוסית|Russian|الروسية|Русский|Russe
צרפתית|French|الفرنسية|Французский|Français
גרמנית|German|الألمانية|Немецкий|Allemand
עריכת הקיצורים במסך הפתיחה|Edit the shortcuts on the home screen|تعديل الاختصارات في الشاشة الرئيسية|Изменить ярлыки на главном экране|Modifier les raccourcis de l’accueil
הציון הסופי מגיע מ-SAP. אתר הציונים מוסיף את מה שאין שם: ציוני מטלות ומבחנים, תאריכי פרסום וסריקות. הם לא נשמרים ולא נשלחים לשום מקום.|The final grade comes from SAP. The grades site adds what is not there: assignment and exam grades, publication dates and scans. They are not stored or sent anywhere.|العلامة النهائية تأتي من SAP. موقع العلامات يضيف ما لا يوجد هناك: علامات الوظائف والامتحانات وتواريخ النشر والنسخ الممسوحة. لا تُحفظ ولا تُرسل إلى أي مكان.|Итоговая оценка берётся из SAP. Сайт оценок добавляет то, чего там нет: оценки за задания и экзамены, даты публикации и сканы. Они не сохраняются и никуда не отправляются.|La note finale vient de SAP. Le site de notes ajoute ce qui n’y est pas : notes des devoirs et des examens, dates de publication et copies numérisées. Rien n’est conservé ni envoyé.
מרחבי לימוד|Study spaces|أماكن الدراسة|Места для учёбы|Espaces d’étude
תיאום מקום ללמוד בפקולטות, באתר BookMe|Book a place to study in the faculties, on BookMe|حجز مكان للدراسة في الكليات عبر BookMe|Бронирование мест для учёбы на факультетах через BookMe|Réserver une place dans les facultés, sur BookMe
תיאום מקום ללמוד בפקולטות|Book a place to study in the faculties|حجز مكان للدراسة في الكليات|Бронирование мест для учёбы на факультетах|Réserver une place dans les facultés
האתר BookMe דורש את ההתחברות של הטכניון. הוא ייפתח בחלון קטן. אחרי שמתחברים סוגרים את החלון, ו-BookMe יופיע כאן.|BookMe needs the Technion sign-in. It opens in a small window. After signing in, close the window and BookMe will appear here.|يتطلب BookMe تسجيل الدخول الخاص بالتخنيون. سيُفتح في نافذة صغيرة. بعد تسجيل الدخول أغلق النافذة وسيظهر BookMe هنا.|Для BookMe нужен вход Техниона. Он откроется в небольшом окне. После входа закройте окно, и BookMe появится здесь.|BookMe demande la connexion du Technion. Il s’ouvre dans une petite fenêtre. Une fois connecté, fermez-la et BookMe s’affichera ici.
התחברות ל-BookMe|Sign in to BookMe|تسجيل الدخول إلى BookMe|Войти в BookMe|Se connecter à BookMe
פותח את BookMe...|Opening BookMe...|يتم فتح BookMe...|Открываю BookMe...|Ouverture de BookMe...
התצוגה הנוחה של CrackPie אינה זמינה בדף הזה באייפון, באייפד ובאנדרואיד, ולכן מוצג כאן האתר של BookMe עצמו. היא זמינה במחשב, עם התוסף.|CrackPie’s own view is not available on this page on iPhone, iPad and Android, so BookMe’s own site is shown here. It is available on a computer, with the extension.|عرض CrackPie المريح غير متاح في هذه الصفحة على iPhone وiPad وAndroid، لذلك يظهر هنا موقع BookMe نفسه. وهو متاح على الحاسوب مع الإضافة.|Удобный вид CrackPie на этой странице недоступен на iPhone, iPad и Android, поэтому здесь показан сам сайт BookMe. Он доступен на компьютере, с расширением.|L’affichage de CrackPie n’est pas disponible sur cette page sur iPhone, iPad et Android : le site BookMe lui-même est donc affiché ici. Il est disponible sur ordinateur, avec l’extension.
המסך ריק או חסום? צריך להתחבר שוב.|Is the screen empty or blocked? Sign in again.|هل الشاشة فارغة أو محجوبة؟ يجب تسجيل الدخول مجددًا.|Экран пуст или заблокирован? Войдите снова.|L’écran est vide ou bloqué ? Reconnectez-vous.
בודק אם BookMe זמין מהרשת שלך...|Checking whether BookMe is available from your network...|يتم التحقق مما إذا كان BookMe متاحًا من شبكتك...|Проверяю, доступен ли BookMe из вашей сети...|Vérification de l’accès à BookMe depuis votre réseau...
BookMe זמין רק מהרשת של הטכניון|BookMe is available only from the Technion network|BookMe متاح فقط من شبكة التخنيون|BookMe доступен только из сети Техниона|BookMe n’est accessible que depuis le réseau du Technion
מתחברים ל-Wi-Fi בקמפוס או ל-VPN של הטכניון, וחוזרים לכאן. המסך ימשיך לבד ברגע שיש חיבור.|Connect to the campus Wi-Fi or to the Technion VPN and come back here. The screen goes on by itself once you are connected.|اتصل بشبكة Wi-Fi في الحرم أو بـ VPN التخنيون ثم عد إلى هنا. ستتابع الشاشة تلقائيًا عند الاتصال.|Подключитесь к Wi-Fi кампуса или к VPN Техниона и вернитесь сюда. Экран продолжит сам, как только появится связь.|Connectez-vous au Wi-Fi du campus ou au VPN du Technion, puis revenez ici. L’écran continue de lui-même une fois la connexion établie.
איך מתחברים ל-VPN|How to connect to the VPN|كيفية الاتصال بـ VPN|Как подключиться к VPN|Comment se connecter au VPN
הספרייה המרכזית|Central Library|المكتبة المركزية|Центральная библиотека|Bibliothèque centrale
ספריית מדעי המחשב|Computer Science Library|مكتبة علوم الحاسوب|Библиотека информатики|Bibliothèque d’informatique
בית הסטודנט|Student House|بيت الطالب|Дом студента|Maison de l’étudiant
מרחב הלמידה גאוס, פישבך|Gauss study space, Fischbach|فضاء الدراسة غاوس، فيشباخ|Учебное пространство Гаусс, Фишбах|Espace d’étude Gauss, Fischbach
ספריית הנדסת מכונות|Mechanical Engineering Library|مكتبة الهندسة الميكانيكية|Библиотека машиностроения|Bibliothèque de génie mécanique
ספריית הנדסה כימית, ביוטכנולוגיה ומזון|Chemical, Biotechnology and Food Engineering Library|مكتبة الهندسة الكيميائية والبيوتكنولوجيا والغذاء|Библиотека химической инженерии, биотехнологии и пищевой инженерии|Bibliothèque de génie chimique, biotechnologie et agroalimentaire
ספריית כימיה וביולוגיה|Chemistry and Biology Library|مكتبة الكيمياء والبيولوجيا|Библиотека химии и биологии|Bibliothèque de chimie et biologie
ספריית הפקולטה לרפואה|Medicine Library|مكتبة كلية الطب|Библиотека медицинского факультета|Bibliothèque de médecine
מרכז הלמידה בהנדסה ביו-רפואית|Biomedical Engineering Learning Center|مركز التعلم في الهندسة الطبية الحيوية|Учебный центр биомедицинской инженерии|Centre d’apprentissage en génie biomédical
כיתות לימוד בכפר ההסמכה|Study rooms in the undergraduate village|غرف الدراسة في قرية طلاب اللقب الأول|Учебные комнаты в студенческой деревне|Salles d’étude du village étudiant
כל שעה|Any time|أي ساعة|Любое время|Toute heure
מלא|Full|ممتلئ|Занято|Complet
{0}, פנוי {1}-{2}|{0}, free {1}-{2}|{0}، شاغر {1}-{2}|{0}, свободно {1}-{2}|{0}, libre {1}-{2}
אין שעות פנויות|No free hours|لا توجد ساعات شاغرة|Свободных часов нет|Aucune heure libre
משעה|From|من الساعة|С|De
עד שעה|Until|حتى الساعة|До|À
הימים הבאים|Next days|الأيام التالية|Следующие дни|Jours suivants
חזרה להיום|Back to today|العودة إلى اليوم|К сегодняшнему дню|Retour à aujourd’hui
אין כאן חדרים להזמנה ביום הזה.|There are no rooms to book here on this day.|لا توجد هنا غرف للحجز في هذا اليوم.|В этот день здесь нет комнат для бронирования.|Aucune salle à réserver ici ce jour-là.
לא הצלחתי לקרוא את החדרים מ-BookMe.|Could not read the rooms from BookMe.|تعذّرت قراءة الغرف من BookMe.|Не удалось получить комнаты из BookMe.|Impossible de lire les salles depuis BookMe.
פנוי|Free|شاغر|Свободно|Libre
תפוס|Taken|محجوز|Занято|Occupé
לאתר הפקולטה|Faculty website|موقع الكلية|Сайт факультета|Site de la faculté
לאתר הפקולטה: {0}|Faculty website: {0}|موقع الكلية: {0}|Сайт факультета: {0}|Site de la faculté : {0}
שעות שעברו|Past hours|ساعات مضت|Прошедшие часы|Heures passées
מביא את החדרים מ-BookMe...|Getting the rooms from BookMe...|يتم جلب الغرف من BookMe...|Получаю комнаты из BookMe...|Récupération des salles depuis BookMe...
מתחברים פעם אחת ל-BookMe|Sign in to BookMe once|تسجيل الدخول إلى BookMe مرة واحدة|Один раз войдите в BookMe|Une seule connexion à BookMe
ייפתח חלון קטן של BookMe עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך מחפשים, מזמינים ומבטלים כאן.|A small BookMe window opens with the Technion sign-in and closes by itself. After that you search, book and cancel here.|ستُفتح نافذة صغيرة لـ BookMe مع تسجيل دخول التخنيون وتُغلق وحدها. بعد ذلك تبحث وتحجز وتلغي هنا.|Откроется небольшое окно BookMe со входом Техниона и закроется само. После этого искать, бронировать и отменять можно здесь.|Une petite fenêtre BookMe s’ouvre avec la connexion du Technion et se ferme seule. Ensuite, on cherche, réserve et annule ici.
ההזמנות שלי|My bookings|حجوزاتي|Мои брони|Mes réservations
אין לך הזמנות קרובות.|You have no upcoming bookings.|لا توجد لديك حجوزات قريبة.|Ближайших броней нет.|Aucune réservation à venir.
איך לחפש|How to look|طريقة البحث|Способ поиска|Mode de recherche
חיפוש זמן פנוי|Find a free time|البحث عن وقت شاغر|Поиск свободного времени|Trouver un créneau
לוח לפי מקום|Schedule by place|الجدول حسب المكان|Расписание по местам|Planning par lieu
באיזו שעה|At what time|في أي ساعة|Во сколько|À quelle heure
לכמה זמן|For how long|لأي مدة|На сколько|Pour combien de temps
כמה אנשים|How many people|عدد الأشخاص|Сколько человек|Combien de personnes
לא משנה|Any|لا يهم|Неважно|Peu importe
שעה|1 hour|ساعة|1 час|1 heure
שעה וחצי|1.5 hours|ساعة ونصف|1,5 часа|1 h 30
שעתיים|2 hours|ساعتان|2 часа|2 heures
3 שעות|3 hours|3 ساعات|3 часа|3 heures
4 שעות|4 hours|4 ساعات|4 часа|4 heures
לא נמצא חדר פנוי. אפשר לנסות שעה אחרת, זמן קצר יותר או יום אחר.|No free room was found. Try another hour, a shorter time or another day.|لم تُعثر على غرفة شاغرة. جرّب ساعة أخرى أو مدة أقصر أو يومًا آخر.|Свободных комнат не найдено. Попробуйте другое время, меньшую длительность или другой день.|Aucune salle libre. Essayez une autre heure, une durée plus courte ou un autre jour.
אין כרגע חדרים שאפשר להזמין מהחשבון שלך.|There are no rooms your account can book right now.|لا توجد حاليًا غرف يمكن حجزها من حسابك.|Сейчас нет комнат, доступных для брони с вашей учётной записи.|Aucune salle n’est réservable avec votre compte pour le moment.
כותרת ההזמנה|Booking title|عنوان الحجز|Название брони|Titre de la réservation
אישור והזמנה|Confirm and book|تأكيد وحجز|Подтвердить и забронировать|Confirmer et réserver
שולח ל-BookMe...|Sending to BookMe...|يتم الإرسال إلى BookMe...|Отправляю в BookMe...|Envoi à BookMe...
החדר הוזמן.|The room is booked.|تم حجز الغرفة.|Комната забронирована.|La salle est réservée.
הבקשה נשלחה, וההזמנה מחכה לאישור.|The request was sent, and the booking awaits approval.|أُرسل الطلب، والحجز بانتظار الموافقة.|Запрос отправлен, бронь ожидает одобрения.|La demande est envoyée et la réservation attend une approbation.
BookMe לא אישר את ההזמנה:|BookMe did not accept the booking:|لم يقبل BookMe الحجز:|BookMe не принял бронь:|BookMe n’a pas accepté la réservation :
לא הצלחתי להכין את הבקשה מול BookMe, ולא נשלח כלום. אפשר לנסות שוב.|The request could not be prepared with BookMe, and nothing was sent. You can try again.|تعذّر تجهيز الطلب مع BookMe، ولم يُرسل شيء. يمكن المحاولة مجددًا.|Не удалось подготовить запрос в BookMe, ничего не отправлено. Можно попробовать снова.|La demande n’a pas pu être préparée avec BookMe et rien n’a été envoyé. Vous pouvez réessayer.
BookMe לא ענה אם הבקשה התקבלה. הרשימה "ההזמנות שלי" מראה מה באמת הוזמן.|BookMe did not say whether the request was accepted. The list "My bookings" shows what is really booked.|لم يُجب BookMe إن كان الطلب قد قُبل. قائمة "حجوزاتي" تُظهر ما حُجز فعلًا.|BookMe не ответил, принят ли запрос. Список «Мои брони» показывает, что действительно забронировано.|BookMe n’a pas dit si la demande est acceptée. La liste « Mes réservations » montre ce qui est vraiment réservé.
ביטול ההזמנה|Cancel the booking|إلغاء الحجز|Отменить бронь|Annuler la réservation
ביטול ההזמנה של {0}|Cancel the booking of {0}|إلغاء حجز {0}|Отменить бронь: {0}|Annuler la réservation de {0}
לבטל את ההזמנה?|Cancel this booking?|إلغاء هذا الحجز؟|Отменить эту бронь?|Annuler cette réservation ?
כן, לבטל|Yes, cancel it|نعم، إلغاء|Да, отменить|Oui, annuler
להשאיר|Keep it|الإبقاء عليه|Оставить|La garder
מבטל...|Cancelling...|يتم الإلغاء...|Отменяю...|Annulation...
ההזמנה בוטלה.|The booking was cancelled.|أُلغي الحجز.|Бронь отменена.|La réservation est annulée.
BookMe לא ביטל את ההזמנה:|BookMe did not cancel the booking:|لم يُلغِ BookMe الحجز:|BookMe не отменил бронь:|BookMe n’a pas annulé la réservation :
הגעתי לחדר|I am in the room|وصلت إلى الغرفة|Я в комнате|Je suis dans la salle
נרשם שהגעת לחדר.|Your arrival was recorded.|سُجّل وصولك إلى الغرفة.|Ваш приход отмечен.|Votre arrivée est enregistrée.
BookMe לא רשם את ההגעה:|BookMe did not record the arrival:|لم يسجّل BookMe الوصول:|BookMe не отметил приход:|BookMe n’a pas enregistré l’arrivée :
פתיחת BookMe|Open BookMe|فتح BookMe|Открыть BookMe|Ouvrir BookMe
לוח השנה|Academic calendar|التقويم الأكاديمي|Учебный календарь|Calendrier universitaire
לוח שנה|Calendar|التقويم|Календарь|Calendrier
סמסטרים, בחינות, חגים וחופשות בטכניון|Semesters, exams, holidays and breaks at the Technion|الفصول والامتحانات والأعياد والعطل في التخنيون|Семестры, экзамены, праздники и каникулы в Технионе|Semestres, examens, fêtes et vacances au Technion
הלוח המקורי|The original calendar|التقويم الأصلي|Оригинал календаря|Le calendrier d’origine
לפי חודש|By month|حسب الشهر|По месяцам|Par mois
סמסטרים ובחינות|Semesters and exams|الفصول والامتحانات|Семестры и экзамены|Semestres et examens
חגים וחופשות|Holidays and breaks|الأعياد والعطل|Праздники и каникулы|Fêtes et vacances
טקסים ואירועים|Ceremonies and events|المراسم والفعاليات|Церемонии и события|Cérémonies et événements
מה להציג|What to show|ما الذي يُعرض|Что показать|Quoi afficher
אין לימודים|No classes|لا دراسة|Нет занятий|Pas de cours
אין מבחנים|No exams|لا امتحانات|Нет экзаменов|Pas d’examens
אין פעילות בטכניון|Technion closed|التخنيون مغلق|Технион закрыт|Technion fermé
אין אירועים בחודש הזה.|Nothing in this month.|لا شيء في هذا الشهر.|В этом месяце ничего нет.|Rien ce mois-ci.
הלוח הזה הסתיים.|This calendar has ended.|انتهى هذا التقويم.|Этот календарь закончился.|Ce calendrier est terminé.
מה שכבר עבר|What has passed|ما مضى|Прошедшее|Ce qui est passé
לפי לוח השנה האקדמית תשפ"ז של מזכירות הסנט. אם פורסם שינוי, הלוח המקורי קובע.|From the 2026-27 academic calendar of the Senate Secretariat. If a change was published, the original calendar is the one that counts.|حسب التقويم الأكاديمي 2026-27 لأمانة مجلس التخنيون. إذا نُشر تغيير فالتقويم الأصلي هو المعتمد.|По учебному календарю 2026-27 секретариата Сената. Если опубликовано изменение, верен оригинал.|D’après le calendrier universitaire 2026-27 du secrétariat du Sénat. En cas de changement, le calendrier d’origine fait foi.
חול המועד סוכות|Sukkot (intermediate days)|أيام عيد العرش الوسطى|Полупраздничные дни Суккота|Souccot (jours intermédiaires)
הושענא רבא|Hoshana Rabbah|هوشعنا ربا|Хошана Раба|Hochaana Rabba
שמיני עצרת ושמחת תורה|Shemini Atzeret and Simchat Torah|شميني عتسيرت وسمحات توراة|Шмини Ацерет и Симхат Тора|Chemini Atseret et Sim’hat Torah
אסרו חג|Isru Chag (day after the holiday)|اليوم التالي للعيد|Исру Хаг (день после праздника)|Isrou Hag (lendemain de fête)
יום הזיכרון לאירועי 7 באוקטובר ולמלחמת חרבות ברזל|Memorial day for 7 October and the Swords of Iron war|يوم ذكرى أحداث 7 أكتوبر وحرب السيوف الحديدية|День памяти событий 7 октября и войны «Железные мечи»|Journée du souvenir du 7 octobre et de la guerre Épées de fer
הפסקת לימודים {0}|No classes {0}|توقف الدراسة {0}|Перерыв в занятиях {0}|Cours suspendus {0}
יום הזיכרון ליצחק רבין|Yitzhak Rabin memorial day|يوم ذكرى يتسحاق رابين|День памяти Ицхака Рабина|Journée du souvenir d’Yitzhak Rabin
סיום סמסטר קיץ|End of the summer semester|نهاية الفصل الصيفي|Конец летнего семестра|Fin du semestre d’été
יום הכוון וטקס פתיחת השנה|Orientation day and opening ceremony of the year|يوم التوجيه ومراسم افتتاح السنة|День ориентации и церемония открытия года|Journée d’orientation et cérémonie d’ouverture de l’année
יום הבחירות לכנסת|Knesset election day|يوم انتخابات الكنيست|День выборов в Кнессет|Élections à la Knesset
פתיחת שנת הלימודים תשפ"ז|The 2026-27 academic year begins|بداية السنة الدراسية 2026-27|Начало 2026-27 учебного года|Début de l’année universitaire 2026-27
פתיחת שנת הלימודים תשפ"ח|The 2027-28 academic year begins|بداية السنة الدراسية 2027-28|Начало 2027-28 учебного года|Début de l’année universitaire 2027-28
יום בחינות מועד א' סמסטר קיץ|Exam day, summer semester, first sitting|يوم امتحانات الموعد الأول للفصل الصيفي|День экзаменов, летний семестр, первый срок|Examens du semestre d’été, première session
יום בחינות מועד ב' סמסטר קיץ|Exam day, summer semester, second sitting|يوم امتحانات الموعد الثاني للفصل الصيفي|День экзаменов, летний семестр, второй срок|Examens du semestre d’été, seconde session
טקס מצטייני נשיא חורף תשפ"ו|President’s list ceremony, winter 2025-26|حفل متفوقي الرئيس، شتاء 2025-26|Церемония отличников президента, зима 2025-26|Cérémonie des lauréats du président, hiver 2025-26
טקס מצטייני נשיא אביב תשפ"ו|President’s list ceremony, spring 2025-26|حفل متفوقي الرئيس، ربيع 2025-26|Церемония отличников президента, весна 2025-26|Cérémonie des lauréats du président, printemps 2025-26
טקס מצטייני נשיא חורף תשפ"ז|President’s list ceremony, winter 2026-27|حفل متفوقي الرئيس، شتاء 2026-27|Церемония отличников президента, зима 2026-27|Cérémonie des lauréats du président, hiver 2026-27
חג הסיגד|Sigd|عيد السيغد|Сигд|Sigd
טקס מתרגלים מצטיינים תשפ"ו|Outstanding teaching assistants ceremony 2025-26|حفل المعيدين المتميزين 2025-26|Церемония лучших ассистентов 2025-26|Cérémonie des meilleurs assistants 2025-26
טקס מתרגלים מצטיינים|Outstanding teaching assistants ceremony|حفل المعيدين المتميزين|Церемония лучших ассистентов|Cérémonie des meilleurs assistants
ערב נר ראשון של חנוכה|First candle of Hanukkah|الشمعة الأولى من الحانوكا|Первая свеча Хануки|Première bougie de Hanoucca
חנוכה|Hanukkah|الحانوكا|Ханука|Hanoucca
חופשת חנוכה|Hanukkah break|عطلة الحانوكا|Каникулы на Хануку|Vacances de Hanoucca
צום י' בטבת|Fast of 10 Tevet|صوم العاشر من تيفيت|Пост 10 тевета|Jeûne du 10 Tevet
טקס קבלת פנים לסגל חדש|Welcome ceremony for new faculty|حفل استقبال الطاقم الجديد|Приём новых преподавателей|Accueil des nouveaux enseignants
יריד תעסוקה|Job fair|معرض التوظيف|Ярмарка вакансий|Salon de l’emploi
ערב חג המולד|Christmas Eve|ليلة عيد الميلاد|Рождественский сочельник|Veille de Noël
חג המולד|Christmas|عيد الميلاد|Рождество|Noël
לא יתקיימו מבחנים אחרי {0}|No exams after {0}|لا امتحانات بعد {0}|Нет экзаменов после {0}|Pas d’examens après {0}
ערב ראש השנה האזרחית|New Year’s Eve|ليلة رأس السنة الميلادية|Канун Нового года|Saint-Sylvestre
ראש השנה האזרחית|New Year’s Day|رأس السنة الميلادية|Новый год|Jour de l’an
ט"ו בשבט|Tu BiShvat|تو بشفاط|Ту би-Шват|Tou Bichvat
סיום סמסטר חורף|End of the winter semester|نهاية الفصل الشتوي|Конец зимнего семестра|Fin du semestre d’hiver
יום פתוח|Open day|يوم مفتوح|День открытых дверей|Journée portes ouvertes
תחילת בחינות מועד א' סמסטר חורף|Winter exams begin, first sitting|بداية امتحانات الموعد الأول للفصل الشتوي|Начало зимних экзаменов, первый срок|Début des examens d’hiver, première session
סיום בחינות מועד א' סמסטר חורף|Winter exams end, first sitting|نهاية امتحانات الموعد الأول للفصل الشتوي|Конец зимних экзаменов, первый срок|Fin des examens d’hiver, première session
תחילת בחינות מועד ב' סמסטר חורף|Winter exams begin, second sitting|بداية امتحانات الموعد الثاني للفصل الشتوي|Начало зимних экзаменов, второй срок|Début des examens d’hiver, seconde session
סיום בחינות מועד ב' סמסטר חורף|Winter exams end, second sitting|نهاية امتحانات الموعد الثاني للفصل الشتوي|Конец зимних экзаменов, второй срок|Fin des examens d’hiver, seconde session
יום בחינות נוסף למועד ב' סמסטר חורף|Another exam day, winter semester, second sitting|يوم امتحانات إضافي للموعد الثاني للفصل الشتوي|Дополнительный день зимних экзаменов, второй срок|Jour d’examens supplémentaire d’hiver, seconde session
תחילת רמדאן (משוער)|Ramadan begins (estimated)|بداية رمضان (تقديري)|Начало Рамадана (приблизительно)|Début du ramadan (estimé)
פרידה מחברי סגל פורשים|Farewell to retiring faculty|وداع أعضاء الطاقم المتقاعدين|Проводы преподавателей на пенсию|Adieux aux enseignants retraités
חופשה בין הסמסטרים|Break between semesters|عطلة بين الفصلين|Каникулы между семестрами|Vacances entre les semestres
ערב עיד אלפיטר, סיום רמדאן (משוער)|Eve of Eid al-Fitr, Ramadan ends (estimated)|ليلة عيد الفطر، نهاية رمضان (تقديري)|Канун Ид аль-Фитр, конец Рамадана (приблизительно)|Veille de l’Aïd al-Fitr, fin du ramadan (estimé)
עיד אלפיטר|Eid al-Fitr|عيد الفطر|Ид аль-Фитр|Aïd al-Fitr
טקס מרצים מצטיינים|Outstanding lecturers ceremony|حفل المحاضرين المتميزين|Церемония лучших лекторов|Cérémonie des meilleurs enseignants
תענית אסתר|Fast of Esther|صوم إستير|Пост Эстер|Jeûne d’Esther
סיום לימודים|End of classes|نهاية الدراسة|Конец занятий|Fin des cours
פורים|Purim|البوريم|Пурим|Pourim
שושן פורים|Shushan Purim|شوشان بوريم|Шушан Пурим|Chouchan Pourim
תחילת סמסטר אביב|The spring semester begins|بداية الفصل الربيعي|Начало весеннего семестра|Début du semestre de printemps
סיום סמסטר אביב|End of the spring semester|نهاية الفصل الربيعي|Конец весеннего семестра|Fin du semestre de printemps
תחילת סמסטר קיץ|The summer semester begins|بداية الفصل الصيفي|Начало летнего семестра|Début du semestre d’été
יום הכוון וטקס פתיחת סמסטר|Orientation day and opening ceremony of the semester|يوم التوجيه ومراسم افتتاح الفصل|День ориентации и церемония открытия семестра|Journée d’orientation et cérémonie d’ouverture du semestre
מרוץ הטכניון|Technion run|سباق التخنيون|Забег Техниона|Course du Technion
ערב פסח|Passover Eve|ليلة عيد الفصح العبري|Канун Песаха|Veille de Pessah
פסח|Passover|عيد الفصح العبري|Песах|Pessah
חול המועד פסח|Passover (intermediate days)|أيام الفصح العبري الوسطى|Полупраздничные дни Песаха|Pessah (jours intermédiaires)
שביעי של פסח|Seventh day of Passover|سابع أيام الفصح العبري|Седьмой день Песаха|Septième jour de Pessah
חג הנביא שועייב|Feast of the Prophet Shuaib|عيد النبي شعيب|Праздник пророка Шуайба|Fête du prophète Chouaïb
חג פסחא|Easter|عيد الفصح المجيد|Пасха|Pâques
ערב יום השואה|Eve of Holocaust Remembrance Day|ليلة ذكرى الكارثة|Канун Дня Катастрофы|Veille du jour de la Shoah
יום השואה והגבורה|Holocaust Remembrance Day|يوم ذكرى الكارثة والبطولة|День Катастрофы и героизма|Jour de la Shoah et de l’héroïsme
עצרת והפסקת לימודים {0}|Ceremony, no classes {0}|مراسم وتوقف الدراسة {0}|Церемония, перерыв в занятиях {0}|Cérémonie, cours suspendus {0}
ערב יום הזיכרון|Eve of Memorial Day|ليلة يوم الذكرى|Канун Дня памяти|Veille du jour du souvenir
טקס 11:00-12:00|Ceremony 11:00-12:00|مراسم 11:00-12:00|Церемония 11:00-12:00|Cérémonie 11:00-12:00
יום הזיכרון לחללי מערכות ישראל|Memorial Day for the fallen of Israel’s wars|يوم ذكرى قتلى حروب إسرائيل|День памяти павших в войнах Израиля|Jour du souvenir des soldats tombés pour Israël
יום העצמאות|Independence Day|يوم الاستقلال|День независимости|Jour de l’indépendance
ערב עיד אלאדחא|Eve of Eid al-Adha|وقفة عيد الأضحى|Канун Ид аль-Адха|Veille de l’Aïd al-Adha
עיד אלאדחא|Eid al-Adha|عيد الأضحى|Ид аль-Адха|Aïd al-Adha
ערב יום הסטודנט|Eve of Student Day|ليلة يوم الطالب|Канун Дня студента|Veille de la journée de l’étudiant
יום הסטודנט|Student Day|يوم الطالب|День студента|Journée de l’étudiant
ל"ג בעומר|Lag BaOmer|لاج بعومر|Лаг ба-Омер|Lag Baomer
לימודים במתכונת יום ד'|Classes follow the Wednesday timetable|الدراسة حسب جدول يوم الأربعاء|Занятия по расписанию среды|Cours selon l’horaire du mercredi
לימודים במתכונת יום ה'|Classes follow the Thursday timetable|الدراسة حسب جدول يوم الخميس|Занятия по расписанию четверга|Cours selon l’horaire du jeudi
יום יזמות, קריירה וחברה ויריד תעסוקה|Entrepreneurship, career and society day, and job fair|يوم الريادة والمهنة والمجتمع ومعرض التوظيف|День предпринимательства, карьеры и общества и ярмарка вакансий|Journée entrepreneuriat, carrière et société, et salon de l’emploi
יום ירושלים ויום הזיכרון ליהודי אתיופיה|Jerusalem Day and memorial day for Ethiopian Jews|يوم القدس ويوم ذكرى يهود إثيوبيا|День Иерусалима и день памяти евреев Эфиопии|Jour de Jérusalem et souvenir des Juifs d’Éthiopie
פרה-קורטוריון|Pre-Board of Governors|ما قبل مجلس الأمناء|Предварительная сессия Совета попечителей|Pré-conseil des gouverneurs
מושב הקורטוריון|Board of Governors meeting|دورة مجلس الأمناء|Сессия Совета попечителей|Session du conseil des gouverneurs
ערב שבועות|Shavuot Eve|ليلة عيد الأسابيع|Канун Шавуота|Veille de Chavouot
שבועות|Shavuot|عيد الأسابيع|Шавуот|Chavouot
טקס הענקת תוארי MD|MD graduation ceremony|حفل منح درجات MD|Вручение дипломов MD|Remise des diplômes MD
תחילת בחינות מועד א' סמסטר אביב|Spring exams begin, first sitting|بداية امتحانات الموعد الأول للفصل الربيعي|Начало весенних экзаменов, первый срок|Début des examens de printemps, première session
סיום בחינות מועד א' סמסטר אביב|Spring exams end, first sitting|نهاية امتحانات الموعد الأول للفصل الربيعي|Конец весенних экзаменов, первый срок|Fin des examens de printemps, première session
תחילת בחינות מועד ב' סמסטר אביב|Spring exams begin, second sitting|بداية امتحانات الموعد الثاني للفصل الربيعي|Начало весенних экзаменов, второй срок|Début des examens de printemps, seconde session
סיום בחינות מועד ב' סמסטר אביב|Spring exams end, second sitting|نهاية امتحانات الموعد الثاني للفصل الربيعي|Конец весенних экзаменов, второй срок|Fin des examens de printemps, seconde session
צום י"ז בתמוז|Fast of 17 Tammuz|صوم السابع عشر من تموز|Пост 17 таммуза|Jeûne du 17 Tammouz
ערב ט' באב|Eve of Tisha B’Av|ليلة التاسع من آب|Канун 9 ава|Veille de Ticha Beav
צום ט' באב|Fast of Tisha B’Av|صوم التاسع من آب|Пост 9 ава|Jeûne de Ticha Beav
טקס הענקת תוארי דוקטור|PhD graduation ceremony|حفل منح درجات الدكتوراه|Вручение докторских дипломов|Remise des doctorats
טקס הענקת תעודות לבוגרים|Graduation ceremony for bachelor’s degrees|حفل منح شهادات البكالوريوس|Вручение дипломов бакалавра|Remise des diplômes de licence
טקס הענקת תוארי מגיסטר|Master’s graduation ceremony|حفل منح درجات الماجستير|Вручение дипломов магистра|Remise des masters
ערב ראש השנה|Rosh Hashanah Eve|ليلة رأس السنة العبرية|Канун Рош ха-Шана|Veille de Roch Hachana
ראש השנה|Rosh Hashanah|رأس السنة العبرية|Рош ха-Шана|Roch Hachana
צום גדליה|Fast of Gedaliah|صوم جدليا|Пост Гедалии|Jeûne de Guedalia
ערב יום כיפור|Yom Kippur Eve|ليلة يوم الغفران|Канун Йом-Кипура|Veille de Yom Kippour
יום כיפור|Yom Kippur|يوم الغفران|Йом-Кипур|Yom Kippour
לא יתקיימו מבחנים|No exams will be held|لن تُعقد امتحانات|Экзаменов не будет|Aucun examen
ערב סוכות|Sukkot Eve|ليلة عيد العرش|Канун Суккота|Veille de Souccot
סוכות|Sukkot|عيد العرش|Суккот|Souccot
ניווט בטכניון|Find your way|التنقل في التخنيون|Навигация|S’orienter
ניווט|Map|الخريطة|Карта|Plan
בניינים, חניה ומקלטים, וגוגל מפות|Buildings, parking and shelters, and Google Maps|المباني والمواقف والملاجئ وخرائط جوجل|Здания, парковки, убежища и Google Карты|Bâtiments, parkings, abris et Google Maps
המפה של הטכניון|The Technion’s map|خريطة التخنيون الرسمية|Карта Техниона|Le plan du Technion
מפת הטכניון|Technion map|خريطة التخنيون|Карта Техниона|Plan du Technion
גוגל מפות|Google Maps|خرائط جوجل|Google Карты|Google Maps
חיפוש: שם, פקולטה או מספר בניין|Search: name, faculty or building number|بحث: اسم أو كلية أو رقم مبنى|Поиск: название, факультет или номер здания|Rechercher : nom, faculté ou numéro de bâtiment
חיפוש מקום בטכניון|Search for a place at the Technion|بحث عن مكان في التخنيون|Поиск места в Технионе|Rechercher un lieu au Technion
המקום לא נמצא במפה של הטכניון. אפשר לחפש אותו בגוגל מפות.|This place is not on the Technion’s map. You can look for it on Google Maps.|المكان غير موجود في خريطة التخنيون. يمكن البحث عنه في خرائط جوجل.|Этого места нет на карте Техниона. Его можно найти в Google Картах.|Ce lieu n’est pas sur le plan du Technion. Vous pouvez le chercher sur Google Maps.
חיפוש בגוגל מפות:|Search Google Maps:|بحث في خرائط جوجل:|Искать в Google Картах:|Chercher sur Google Maps :
חיפוש בגוגל מפות|Google Maps search|بحث في خرائط جوجل|Поиск в Google Картах|Recherche Google Maps
פתיחה בגוגל מפות|Open in Google Maps|فتح في خرائط جوجل|Открыть в Google Картах|Ouvrir dans Google Maps
הוראות הגעה|Directions|الاتجاهات|Как добраться|Itinéraire
בניין|Building|مبنى|Здание|Bâtiment
חניה קרובה:|Parking nearby:|مواقف قريبة:|Парковка рядом:|Parkings proches :
מקלט:|Shelter:|ملجأ:|Убежище:|Abri :
כל החניות|All parking|كل المواقف|Все парковки|Tous les parkings
תווית ירוקה|Green permit|تصريح أخضر|Зелёный пропуск|Vignette verte
תווית אדומה|Red permit|تصريح أحمر|Красный пропуск|Vignette rouge
תווית ירוקה או אדומה|Green or red permit|تصريح أخضر أو أحمر|Зелёный или красный пропуск|Vignette verte ou rouge
חניית מעונות|Dormitory parking|مواقف المساكن|Парковка общежитий|Parking des résidences
חניון פריפריה|Outer car park|موقف خارجي|Дальняя парковка|Parking périphérique
חניה אחרת או לא מסומנת|Other or unmarked parking|موقف آخر أو غير محدد|Другая или без обозначения|Autre parking ou non précisé
חניית נכים|Disabled parking|مواقف ذوي الإعاقة|Места для инвалидов|Places handicapés
מקלטים ומיגוניות|Shelters|الملاجئ|Убежища|Abris
רק בניינים|Buildings only|المباني فقط|Только здания|Bâtiments seuls
איזו מפה להציג|Which map to show|أي خريطة تُعرض|Какую карту показать|Quel plan afficher
הגדלת המפה|Zoom in|تكبير الخريطة|Приблизить|Zoom avant
הקטנת המפה|Zoom out|تصغير الخريطة|Отдалить|Zoom arrière
כל הקמפוס|Whole campus|الحرم كله|Весь кампус|Tout le campus
לוחצים על בניין כדי לראות את שמו ואת החניה הקרובה. גוררים כדי לזוז.|Press a building to see its name and the parking nearby. Drag to move.|اضغط على مبنى لرؤية اسمه والمواقف القريبة. اسحب للتحرك.|Нажмите на здание, чтобы увидеть название и парковку рядом. Перетаскивайте, чтобы двигаться.|Touchez un bâtiment pour voir son nom et les parkings proches. Glissez pour vous déplacer.
הבניין הזה נמצא מחוץ לקמפוס, ולכן הוא מופיע רק בגוגל מפות.|This building is outside the campus, so it is shown on Google Maps only.|هذا المبنى خارج الحرم، لذلك يظهر في خرائط جوجل فقط.|Это здание вне кампуса, поэтому оно есть только в Google Картах.|Ce bâtiment est hors du campus et n’apparaît que sur Google Maps.
נתוני החניה הם מהמפות הציבוריות של הטכניון, ועודכנו שם ב-2023. השילוט בשטח קובע.|Parking data comes from the Technion’s public maps, last updated there in 2023. The signs on site decide.|بيانات المواقف من خرائط التخنيون العامة، وحُدّثت هناك في 2023. اللافتات في الموقع هي المعتمدة.|Данные о парковках взяты из открытых карт Техниона, обновлённых в 2023 году. Верны знаки на месте.|Les données de parking viennent des plans publics du Technion, mis à jour en 2023. La signalisation sur place fait foi.
הציון בכל קורס, הממוצע והמצב האקדמי|The grade in every course, the average and the academic standing|العلامة في كل مساق والمعدل والوضع الأكاديمي|Оценки по курсам, средний балл и академический статус|La note de chaque cours, la moyenne et la situation académique
ממוצע מצטבר|Cumulative average|المعدل التراكمي|Общий средний балл|Moyenne cumulée
{0} נק"ז, מתוכם {1} עובר בינארי|{0} credits, {1} of them pass/fail|{0} نقاط، منها {1} ناجح دون علامة|{0} з. е., из них {1} с зачётом без оценки|{0} crédits, dont {1} validés sans note
חישוב של CrackPie: ממוצע משוקלל בנק"ז. ציון נכשל נספר, "עבר" לא, ובקורס שחזרו עליו קובע הציון האחרון.|Worked out by CrackPie: an average weighted by credits. A failing grade counts, a "pass" does not, and in a repeated course the last grade decides.|حساب من CrackPie: معدل موزون حسب النقاط. علامة الرسوب تُحسب، و"نجح" لا تُحسب، وفي مساق أُعيد تقرر العلامة الأخيرة.|Расчёт CrackPie: среднее, взвешенное по з. е. Неудовлетворительная оценка учитывается, «зачёт» нет, а в повторном курсе решает последняя оценка.|Calcul de CrackPie : moyenne pondérée par les crédits. Un échec compte, un « validé » non, et pour un cours repris la dernière note l’emporte.
ממוצע הסמסטר: {0}|Semester average: {0}|معدل الفصل: {0}|Средний балл семестра: {0}|Moyenne du semestre : {0}
מצטבר עד סופו: {0}|Cumulative to its end: {0}|التراكمي حتى نهايته: {0}|Общий к его концу: {0}|Cumulée à sa fin : {0}
לא נספר בממוצע: יש ציון מאוחר יותר|not in the average: there is a later grade|لا يُحسب في المعدل: توجد علامة أحدث|не входит в средний балл: есть более поздняя оценка|hors moyenne : il y a une note plus récente
מעלה את הממוצע ב-{0}|raises the average by {0}|يرفع المعدل بـ {0}|повышает средний балл на {0}|augmente la moyenne de {0}
מוריד את הממוצע ב-{0}|lowers the average by {0}|يخفض المعدل بـ {0}|снижает средний балл на {0}|baisse la moyenne de {0}
מצב אקדמי|Academic standing|الوضع الأكاديمي|Академический статус|Situation académique
לפי הציונים ב-SAP, המצב האקדמי עלול להיחשב לא תקין|By the grades in SAP, the standing may count as irregular|حسب العلامات في SAP، قد يُعتبر الوضع الأكاديمي غير سليم|По оценкам в SAP статус может считаться неудовлетворительным|D’après les notes dans SAP, la situation peut être jugée irrégulière
לא נמצאה בעיה במה שאפשר לבדוק לפי הציונים|No problem was found in what can be checked from the grades|لم توجد مشكلة فيما يمكن فحصه حسب العلامات|В том, что можно проверить по оценкам, проблем не найдено|Aucun problème dans ce qui peut être vérifié d’après les notes
כדאי לבדוק|Worth checking|يُستحسن الفحص|Стоит проверить|À vérifier
קורסים שהושלמו בהצלחה|Courses completed successfully|مساقات أُنجزت بنجاح|Успешно завершённые курсы|Cours réussis
נק"ז בשני הסמסטרים הראשונים|Credits in the first two semesters|النقاط في الفصلين الأولين|З. е. за первые два семестра|Crédits des deux premiers semestres
הסף: {0}|The minimum: {0}|الحد الأدنى: {0}|Минимум: {0}|Le minimum : {0}
מתחת לסף|Below the minimum|تحت الحد الأدنى|Ниже минимума|Sous le minimum
עומד בסף|Meets the minimum|يستوفي الحد الأدنى|Соответствует|Minimum atteint
זה חישוב של CrackPie ולא הודעה של הטכניון, וההחלטה היא של הפקולטה. לא נבדקים כאן החובות בפיזיקה, באנגלית ובעברית, משך הלימודים ותוכנית שנקבעה בסמסטר קודם. למי שפטור מאנגלית, או שאין לו אנגלית בשנה הראשונה, הסף בשני הסמסטרים הראשונים הוא 24 נק"ז.|This is worked out by CrackPie and is not a notice from the Technion. The faculty decides. The duties in physics, English and Hebrew, the length of the studies and a programme set in an earlier semester are not checked here. For students exempt from English, or without English in the first year, the minimum in the first two semesters is 24 credits.|هذا حساب من CrackPie وليس إشعارًا من التخنيون، والقرار بيد الكلية. لا تُفحص هنا واجبات الفيزياء والإنجليزية والعبرية ومدة الدراسة وبرنامج حُدّد في فصل سابق. لمن أُعفي من الإنجليزية، أو ليست لديه إنجليزية في السنة الأولى، الحد الأدنى في الفصلين الأولين هو 24 نقطة.|Это расчёт CrackPie, а не уведомление Техниона. Решает факультет. Здесь не проверяются требования по физике, английскому и ивриту, длительность учёбы и план, установленный в прошлом семестре. Для освобождённых от английского или без английского на первом курсе минимум за первые два семестра составляет 24 з. е.|C’est un calcul de CrackPie et non un avis du Technion. La faculté décide. Les obligations en physique, en anglais et en hébreu, la durée des études et un programme fixé lors d’un semestre précédent ne sont pas vérifiés ici. Pour qui est dispensé d’anglais, ou n’en a pas en première année, le minimum des deux premiers semestres est de 24 crédits.
איך זה עובד בטכניון|How it works at the Technion|كيف يعمل ذلك في التخنيون|Как это устроено в Технионе|Comment ça marche au Technion
כדאי לבדוק את המצב האקדמי|Your academic standing is worth checking|يُستحسن فحص وضعك الأكاديمي|Стоит проверить академический статус|Votre situation académique est à vérifier
לפי חישוב של CrackPie מהציונים ב-SAP. ההתראה מוצגת רק לך.|Worked out by CrackPie from the grades in SAP. Only you see this notice.|حسب حساب CrackPie من العلامات في SAP. يظهر هذا التنبيه لك فقط.|По расчёту CrackPie из оценок в SAP. Это уведомление видно только вам.|Calculé par CrackPie d’après les notes dans SAP. Vous seul voyez cet avis.
לפרטים|Details|للتفاصيل|Подробнее|Détails
התראה על המצב האקדמי|Notice about the academic standing|تنبيه بشأن الوضع الأكاديمي|Уведомление об академическом статусе|Avis sur la situation académique
כיתות פנויות|Free classrooms|قاعات شاغرة|Свободные аудитории|Salles libres
כיתות|Classrooms|قاعات|Аудитории|Salles
כיתות בלי שיעור או מבחן, לפי יום ושעה|Classrooms with no lesson or exam, by day and hour|قاعات بلا درس أو امتحان، حسب اليوم والساعة|Аудитории без занятий и экзаменов, по дню и часу|Salles sans cours ni examen, par jour et heure
כיתות שאין בהן שיעור או מבחן לפי SAP. הזמנה ב-BookMe, אירוע חד-פעמי או דלת נעולה לא רשומים שם, ואם מישהו צריך את הכיתה מפנים אותה.|Classrooms with no lesson or exam according to SAP. A booking on BookMe, a one-time event or a locked door are not written there, and whoever needs the room comes first.|قاعات ليس فيها درس أو امتحان حسب SAP. حجز في BookMe أو حدث لمرة واحدة أو باب مقفل غير مسجّلة هناك، وإذا احتاج أحد القاعة تُخلى له.|Аудитории без занятий и экзаменов по данным SAP. Бронирование в BookMe, разовое мероприятие или запертая дверь там не указаны, а если аудитория кому-то нужна, её освобождают.|Salles sans cours ni examen selon SAP. Une réservation sur BookMe, un événement ponctuel ou une porte fermée n’y figurent pas, et on laisse la salle à qui en a besoin.
מביא את הסמסטרים מ-SAP...|Getting the semesters from SAP...|يتم جلب الفصول من SAP...|Загружаю семестры из SAP...|Chargement des semestres depuis SAP...
מביא את השיעורים בכל הכיתות מ-SAP...|Getting the lessons in all the classrooms from SAP...|يتم جلب الدروس في كل القاعات من SAP...|Загружаю занятия во всех аудиториях из SAP...|Chargement des cours de toutes les salles depuis SAP...
בודק גם את המבחנים...|Checking the exams too...|يتم فحص الامتحانات أيضًا...|Проверяю и экзамены...|Vérification des examens...
לא הצלחתי לקבל את השיבוצים מ-SAP.|I could not get the room assignments from SAP.|تعذّر جلب توزيع القاعات من SAP.|Не удалось получить распределение аудиторий из SAP.|Impossible d’obtenir l’attribution des salles depuis SAP.
אין פעילות בטכניון ביום הזה.|The Technion is closed on this day.|لا نشاط في التخنيون في هذا اليوم.|В этот день Технион закрыт.|Le Technion est fermé ce jour-là.
אודיטוריום|Auditorium|قاعة محاضرات كبرى|Большой зал|Amphithéâtre
{0} מקומות|{0} seats|{0} مقاعد|{0} мест|{0} places
חדר {0}|Room {0}|غرفة {0}|Ауд. {0}|Salle {0}
פנויה עד {0}|Free until {0}|شاغرة حتى {0}|Свободна до {0}|Libre jusqu’à {0}
אין אחר כך שיעור או מבחן|No lesson or exam after that|لا درس أو امتحان بعد ذلك|Дальше нет занятий и экзаменов|Ni cours ni examen ensuite
חלק מהכיתות לא נבדקו עד הסוף, ולכן הן לא מופיעות כאן או שהן עלולות להיות תפוסות.|Some classrooms could not be fully checked, so they are missing here or may be taken.|لم تُفحص بعض القاعات بالكامل، ولذلك لا تظهر هنا أو قد تكون مشغولة.|Часть аудиторий проверена не до конца, поэтому их здесь нет или они могут быть заняты.|Certaines salles n’ont pas pu être entièrement vérifiées : elles manquent ici ou peuvent être occupées.
לא נמצאה כיתה פנויה. אפשר לנסות שעה אחרת, זמן קצר יותר או בניין אחר.|No free classroom was found. Try another hour, a shorter time or another building.|لم توجد قاعة شاغرة. يمكن تجربة ساعة أخرى أو مدة أقصر أو مبنى آخر.|Свободной аудитории не нашлось. Попробуйте другой час, меньшее время или другое здание.|Aucune salle libre. Essayez une autre heure, une durée plus courte ou un autre bâtiment.
באיזה בניין|Which building|في أي مبنى|В каком здании|Quel bâtiment
כל הבניינים|All buildings|كل المباني|Все здания|Tous les bâtiments
כמה מקומות|How many seats|كم مقعدًا|Сколько мест|Combien de places
{0} ומעלה|{0} or more|{0} فأكثر|{0} и больше|{0} ou plus
עוד ב-BookMe: לא חדרי לימוד|Also on BookMe: not study rooms|أيضًا في BookMe: ليست غرف دراسة|Ещё в BookMe: не комнаты для учёбы|Aussi sur BookMe : pas des salles d’étude
כאן מזמינים דברים אחרים, כמו חדר נגינה, פגישה או ציוד. לחלק מהם צריך הרשאה או אישור מהאחראים.|Here you book other things, such as a music room, a meeting or equipment. Some of them need a permission or an approval.|هنا تُحجز أشياء أخرى، مثل غرفة عزف أو لقاء أو معدات. بعضها يتطلب إذنًا أو موافقة من المسؤولين.|Здесь бронируют другое: музыкальную комнату, встречу или оборудование. Для части нужно разрешение или одобрение.|Ici on réserve autre chose : une salle de musique, un rendez-vous ou du matériel. Une partie exige une autorisation ou un accord.
חדרי נגינה|Music rooms|غرف عزف|Музыкальные комнаты|Salles de musique
פגישות ושירותים|Meetings and services|لقاءات وخدمات|Встречи и услуги|Rendez-vous et services
אימון וספורט|Training and sports|تدريب ورياضة|Тренировки и спорт|Entraînement et sport
אירועים|Events|فعاليات|Мероприятия|Événements
מעבדות, ציוד ועוד|Labs, equipment and more|مختبرات ومعدات وغيرها|Лаборатории, оборудование и прочее|Laboratoires, matériel et autres
פתיחת שאר ההזמנות|Open the other bookings|فتح بقية الحجوزات|Открыть остальное|Ouvrir les autres réservations
חזרה לחדרי הלימוד|Back to the study rooms|العودة إلى غرف الدراسة|Назад к комнатам для учёбы|Retour aux salles d’étude
מה להזמין|What to book|ماذا تحجز|Что забронировать|Que réserver
אין כאן מה להזמין ביום הזה.|There is nothing to book here on this day.|لا يوجد ما يُحجز هنا في هذا اليوم.|В этот день здесь нечего бронировать.|Rien à réserver ici ce jour-là.
לא הצלחתי לקרוא את הלוח הזה. אפשר להזמין אותו ב-BookMe עצמו.|I could not read this schedule. You can book it on BookMe itself.|تعذّرت قراءة هذا الجدول. يمكن الحجز في BookMe نفسه.|Не удалось прочитать это расписание. Забронировать можно в самом BookMe.|Impossible de lire ce planning. La réservation est possible sur BookMe même.
מביא את הלוח מ-BookMe...|Getting the schedule from BookMe...|يتم جلب الجدول من BookMe...|Загружаю расписание из BookMe...|Chargement du planning depuis BookMe...
ההזמנה נקלטה.|The booking was made.|تم الحجز.|Бронирование принято.|La réservation est faite.
הגעתי|I have arrived|وصلت|Я на месте|Je suis arrivé
נרשם שהגעת.|Your arrival was recorded.|سُجّل وصولك.|Ваш приход отмечен.|Votre arrivée est enregistrée.
פרויקטים|Projects|المشاريع|Проекты|Projets
פרויקטים שהמעבדות והפקולטות מציעות|Projects that labs and faculties offer|مشاريع تعرضها المختبرات والكليات|Проекты, которые предлагают лаборатории и факультеты|Projets proposés par les laboratoires et les facultés
פתיחת אתר המעבדות|Open the labs’ site|فتح موقع المختبرات|Открыть сайт лабораторий|Ouvrir le site des laboratoires
מעבדות הנדסת חשמל ומחשבים|Electrical and Computer Engineering labs|مختبرات الهندسة الكهربائية وهندسة الحاسوب|Лаборатории электротехники и компьютерной инженерии|Laboratoires de génie électrique et informatique
פרויקטים א', ב' ומיוחד במעבדות ההתמחות. כדי לקחת פרויקט כותבים למנחה, והמעבדה רושמת אותך.|Projects A, B and special in the specialization labs. To take a project, write to the supervisor, and the lab registers you.|مشاريع أ وب والمشروع الخاص في مختبرات التخصص. لأخذ مشروع تكتبون إلى المشرف، والمختبر يسجّلكم.|Проекты А, Б и специальный в лабораториях специализации. Чтобы взять проект, напишите руководителю, и лаборатория вас запишет.|Projets A, B et spécial dans les laboratoires de spécialisation. Pour prendre un projet, écrivez à l’encadrant, et le laboratoire vous inscrit.
איך זה עובד|How it works|كيف يعمل ذلك|Как это устроено|Comment ça marche
אתר המעבדות זמין רק מהרשת של הטכניון|The labs’ site is available only from the Technion network|موقع المختبرات متاح فقط من شبكة التخنيون|Сайт лабораторий доступен только из сети Техниона|Le site des laboratoires n’est accessible que depuis le réseau du Technion
מתחברים פעם אחת לאתר המעבדות|Sign in once to the labs’ site|تسجيل الدخول مرة واحدة إلى موقع المختبرات|Войдите один раз на сайт лабораторий|Connectez-vous une fois au site des laboratoires
ייפתח חלון קטן עם ההתחברות של הטכניון, והוא ייסגר לבד. אחר כך כל הפרויקטים מופיעים כאן.|A small window with the Technion sign-in will open, and close by itself. After that all the projects appear here.|ستُفتح نافذة صغيرة لتسجيل الدخول الخاص بالتخنيون، وتُغلق وحدها. بعدها تظهر كل المشاريع هنا.|Откроется небольшое окно со входом Техниона и закроется само. После этого все проекты появятся здесь.|Une petite fenêtre avec la connexion du Technion s’ouvrira et se fermera seule. Ensuite tous les projets apparaîtront ici.
התחברות לאתר המעבדות|Sign in to the labs’ site|تسجيل الدخول إلى موقع المختبرات|Войти на сайт лабораторий|Se connecter au site des laboratoires
לא הצלחתי לקרוא את הפרויקטים מאתר המעבדות.|Could not read the projects from the labs’ site.|تعذّرت قراءة المشاريع من موقع المختبرات.|Не удалось получить проекты с сайта лабораторий.|Impossible de lire les projets depuis le site des laboratoires.
מביא את הפרויקטים מאתר המעבדות...|Getting the projects from the labs’ site...|يتم جلب المشاريع من موقع المختبرات...|Получаю проекты с сайта лабораторий...|Récupération des projets depuis le site des laboratoires...
הפרויקטים נמצאים באתר המעבדות|The projects are on the labs’ site|المشاريع موجودة في موقع المختبرات|Проекты находятся на сайте лабораторий|Les projets se trouvent sur le site des laboratoires
האתר נפתח בלשונית חדשה, עם ההתחברות של הטכניון, ורק מהרשת של הטכניון או מה-VPN. במחשב, עם התוסף, הפרויקטים מופיעים כאן.|The site opens in a new tab, with the Technion sign-in, and only from the Technion network or the VPN. On a computer, with the extension, the projects appear here.|يُفتح الموقع في علامة تبويب جديدة، مع تسجيل الدخول الخاص بالتخنيون، وفقط من شبكة التخنيون أو عبر VPN. على الحاسوب، مع الإضافة، تظهر المشاريع هنا.|Сайт открывается в новой вкладке, со входом Техниона, и только из сети Техниона или через VPN. На компьютере, с расширением, проекты появляются здесь.|Le site s’ouvre dans un nouvel onglet, avec la connexion du Technion, et seulement depuis le réseau du Technion ou le VPN. Sur ordinateur, avec l’extension, les projets apparaissent ici.
חיפוש פרויקט|Search for a project|البحث عن مشروع|Поиск проекта|Rechercher un projet
נושא, מנחה או מספר|Subject, supervisor or number|موضوع أو مشرف أو رقم|Тема, руководитель или номер|Sujet, encadrant ou numéro
לפי מעבדה|By lab|حسب المختبر|По лаборатории|Par laboratoire
כל המעבדות|All the labs|كل المختبرات|Все лаборатории|Tous les laboratoires
פרויקט אחד|One project|مشروع واحد|Один проект|Un projet
{0} פרויקטים|{0} projects|{0} مشاريع|Проектов: {0}|{0} projets
אין פרויקט שמתאים לחיפוש.|No project matches the search.|لا يوجد مشروع يطابق البحث.|Нет проекта, подходящего под поиск.|Aucun projet ne correspond à la recherche.
אין כרגע פרויקטים מוצעים באתר.|No projects are offered on the site right now.|لا توجد حاليًا مشاريع معروضة في الموقع.|Сейчас на сайте нет предлагаемых проектов.|Aucun projet n’est proposé sur le site pour le moment.
הצגת עוד|Show more|عرض المزيد|Показать ещё|Afficher plus
אין תיאור לפרויקט הזה.|This project has no description.|لا يوجد وصف لهذا المشروع.|У этого проекта нет описания.|Ce projet n’a pas de description.
דרישות קדם|Prerequisites|المتطلبات السابقة|Предварительные требования|Prérequis
מנחה:|Supervisor:|المشرف:|Руководитель:|Encadrant :
מהנדסי המעבדה:|Lab engineers:|مهندسو المختبر:|Инженеры лаборатории:|Ingénieurs du laboratoire :
מביא את שאר הפרטים...|Getting the other details...|يتم جلب بقية التفاصيل...|Получаю остальные сведения...|Récupération des autres détails...
לא הצלחתי להביא את שאר הפרטים. הם מופיעים בעמוד הפרויקט.|Could not get the other details. They are on the project’s page.|تعذّر جلب بقية التفاصيل. وهي موجودة في صفحة المشروع.|Не удалось получить остальные сведения. Они есть на странице проекта.|Impossible de récupérer les autres détails. Ils figurent sur la page du projet.
מייל למהנדסי המעבדה|Email the lab engineers|بريد إلى مهندسي المختبر|Письмо инженерам лаборатории|E-mail aux ingénieurs du laboratoire
מייל למנחה|Email the supervisor|بريد إلى المشرف|Письмо руководителю|E-mail à l’encadrant
עמוד הפרויקט|Project page|صفحة المشروع|Страница проекта|Page du projet
עוד עמודי פרויקטים, לפי פקולטה|More project pages, by faculty|المزيد من صفحات المشاريع، حسب الكلية|Другие страницы проектов, по факультетам|Autres pages de projets, par faculté
אלה עמודים עם רשימה או הסבר, בלי מערכת לבחירת פרויקט. הם נפתחים בלשונית חדשה.|These are pages with a list or an explanation, with no system for choosing a project. They open in a new tab.|هذه صفحات فيها قائمة أو شرح، دون نظام لاختيار مشروع. تُفتح في علامة تبويب جديدة.|Это страницы со списком или объяснением, без системы выбора проекта. Они открываются в новой вкладке.|Ce sont des pages avec une liste ou une explication, sans système de choix de projet. Elles s’ouvrent dans un nouvel onglet.
פרויקטים מחקריים בהנחיית חברי סגל|Research projects guided by faculty members|مشاريع بحثية بإشراف أعضاء الهيئة التدريسية|Исследовательские проекты под руководством преподавателей|Projets de recherche encadrés par des enseignants
לכל מעבדה רשימה משלה|Each lab has its own list|لكل مختبر قائمة خاصة به|У каждой лаборатории свой список|Chaque laboratoire a sa propre liste
פרויקטי מחקר, גם לסטודנטים מפקולטות אחרות|Research projects, for students of other faculties too|مشاريع بحثية، لطلاب الكليات الأخرى أيضًا|Исследовательские проекты, в том числе для студентов других факультетов|Projets de recherche, aussi pour les étudiants d’autres facultés
נושאים לפרויקט גמר, לפי מנחה|Final project topics, by supervisor|مواضيع لمشروع التخرج، حسب المشرف|Темы выпускного проекта, по руководителям|Sujets de projet de fin d’études, par encadrant
פרויקט סטודנט חוקר, לפי מנחה|Student researcher project, by supervisor|مشروع الطالب الباحث، حسب المشرف|Проект «студент-исследователь», по руководителям|Projet étudiant-chercheur, par encadrant
פרויקטים מהשנים האחרונות, לרעיונות ולמנחים|Projects of recent years, for ideas and supervisors|مشاريع من السنوات الأخيرة، للأفكار والمشرفين|Проекты последних лет: идеи и руководители|Projets des dernières années, pour des idées et des encadrants
תנאים, הרשמה ודוגמאות לפרויקטים|Conditions, registration and examples of projects|الشروط والتسجيل وأمثلة لمشاريع|Условия, запись и примеры проектов|Conditions, inscription et exemples de projets
הנושאים נשלחים במייל ממזכירות לימודי הסמכה|The topics are sent by email from the undergraduate office|تُرسل المواضيع بالبريد من سكرتارية الدراسات الجامعية|Темы присылает по почте секретариат бакалавриата|Les sujets sont envoyés par e-mail par le secrétariat des études de premier cycle
לרשימה|To the list|إلى القائمة|К списку|Vers la liste
להסבר|To the explanation|إلى الشرح|К объяснению|Vers l’explication
פרויקטי מחקר|Research projects|مشاريع بحثية|Исследовательские проекты|Projets de recherche
פרויקטי תכן|Design projects|مشاريع تصميم|Проекты по проектированию|Projets de conception
גרפיקה וגאומטריה (CGGC)|Graphics and geometry (CGGC)|رسوميات وهندسة (CGGC)|Графика и геометрия (CGGC)|Graphisme et géométrie (CGGC)
עיבוד תמונה (GIP)|Image processing (GIP)|معالجة الصور (GIP)|Обработка изображений (GIP)|Traitement d’image (GIP)
רובוטיקה (CRL)|Robotics (CRL)|روبوتيكا (CRL)|Робототехника (CRL)|Robotique (CRL)
נתונים וידע (TD&K)|Data and knowledge (TD&K)|بيانات ومعرفة (TD&K)|Данные и знания (TD&K)|Données et connaissances (TD&K)
ראייה ולמידה (VISTA)|Vision and learning (VISTA)|رؤية وتعلّم (VISTA)|Зрение и обучение (VISTA)|Vision et apprentissage (VISTA)
סימולציה|Simulation|محاكاة|Симуляция|Simulation
סיום הסימולציה|End the simulation|إنهاء المحاكاة|Завершить симуляцию|Terminer la simulation
משנים ציונים ורואים מה קורה לממוצע. הציונים ב-SAP לא משתנים, ושום דבר לא נשמר ולא נשלח.|Change grades and see what happens to the average. The grades in SAP do not change, and nothing is saved or sent.|غيّروا العلامات وشاهدوا ما يحدث للمعدل. العلامات في SAP لا تتغير، ولا يُحفظ شيء ولا يُرسل.|Меняйте оценки и смотрите, что происходит со средним баллом. Оценки в SAP не меняются, ничего не сохраняется и не отправляется.|Modifiez des notes et voyez l’effet sur la moyenne. Les notes dans SAP ne changent pas, et rien n’est enregistré ni envoyé.
ממוצע בסימולציה|Average in the simulation|المعدل في المحاكاة|Средний балл в симуляции|Moyenne dans la simulation
עכשיו: {0}|Now: {0}|الآن: {0}|Сейчас: {0}|Actuellement : {0}
עלייה של {0}|up by {0}|ارتفاع بـ {0}|рост на {0}|hausse de {0}
ירידה של {0}|down by {0}|انخفاض بـ {0}|снижение на {0}|baisse de {0}
ציון|Grade|العلامة|Оценка|Note
בלי שינוי|no change|دون تغيير|без изменений|sans changement
איפוס הציונים|Reset the grades|إعادة ضبط العلامات|Сбросить оценки|Réinitialiser les notes
עובר בינארי|Pass/fail|ناجح دون علامة|Зачёт без оценки|Validé sans note
עובר בינארי: {0}|Pass/fail: {0}|ناجح دون علامة: {0}|Зачёт без оценки: {0}|Validé sans note : {0}
קורס שמסומן "עובר בינארי" לא נכנס לממוצע. לא נבדק כאן אם אפשר לקבל בו עובר בינארי.|A course marked “Pass/fail” does not enter the average. Whether it can be taken as pass/fail is not checked here.|المساق المحدد "ناجح دون علامة" لا يدخل في المعدل. لا يُفحص هنا ما إذا كان ذلك ممكنًا فيه.|Курс с отметкой «Зачёт без оценки» не входит в средний балл. Возможно ли это для курса, здесь не проверяется.|Un cours marqué « Validé sans note » n’entre pas dans la moyenne. La possibilité de le valider ainsi n’est pas vérifiée ici.
ציון בסימולציה: {0}|Grade in the simulation: {0}|العلامة في المحاكاة: {0}|Оценка в симуляции: {0}|Note dans la simulation : {0}
לאיזה ממוצע להגיע?|Which average to reach?|إلى أي معدل تريد الوصول؟|Какого среднего балла достичь?|Quelle moyenne atteindre ?
הממוצע הרצוי|The average you want|المعدل المطلوب|Желаемый средний балл|Moyenne souhaitée
הציון הגבוה ביותר בקורס שמשפרים|The highest grade in an improved course|أعلى علامة في مساق يتم تحسينه|Наивысшая оценка в улучшаемом курсе|Note maximale dans un cours amélioré
אין עדיין ציון שנספר בממוצע. אפשר לכתוב ציון צפוי בקורס שבלימודים.|There is no grade in the average yet. You can write an expected grade in a course in progress.|لا توجد بعد علامة تُحسب في المعدل. يمكن كتابة علامة متوقعة في مساق قيد الدراسة.|Пока нет оценок, входящих в средний балл. Можно вписать ожидаемую оценку в изучаемый курс.|Aucune note ne compte encore dans la moyenne. Vous pouvez écrire une note attendue dans un cours en cours.
הממוצע בסימולציה כבר מגיע לזה.|The average in the simulation already gets there.|المعدل في المحاكاة يبلغ ذلك بالفعل.|Средний балл в симуляции уже достигает этого.|La moyenne dans la simulation y arrive déjà.
גם אם כל הציונים יעלו ל-{0}, הממוצע יהיה {1}.|Even if every grade rises to {0}, the average will be {1}.|حتى لو ارتفعت كل العلامات إلى {0}، سيكون المعدل {1}.|Даже если все оценки поднимутся до {0}, средний балл будет {1}.|Même si toutes les notes montent à {0}, la moyenne sera {1}.
צריך לשפר לפחות {0} קורסים. זו דרך אחת:|At least {0} courses have to be improved. This is one way:|يجب تحسين {0} مساقات على الأقل. هذه إحدى الطرق:|Нужно улучшить как минимум {0} курс(а/ов). Вот один из способов:|Il faut améliorer au moins {0} cours. Voici une façon :
מספיק לשפר קורס אחד. כל אחד מאלה מספיק לבדו:|Improving one course is enough. Each of these is enough by itself:|يكفي تحسين مساق واحد. كل واحد من هذه يكفي وحده:|Достаточно улучшить один курс. Любого из этих хватит:|Améliorer un seul cours suffit. Chacun de ceux-ci suffit à lui seul :
מספיק לשפר קורס אחד:|Improving one course is enough:|يكفي تحسين مساق واحد:|Достаточно улучшить один курс:|Améliorer un seul cours suffit :
הצבה בסימולציה|Put in the simulation|إدخال في المحاكاة|Подставить в симуляцию|Mettre dans la simulation
הצבה בסימולציה: {0}|Put in the simulation: {0}|إدخال في المحاكاة: {0}|Подставить в симуляцию: {0}|Mettre dans la simulation : {0}
בקורס שחוזרים עליו קובע הציון האחרון. לא נבדק כאן אם אפשר לחזור על הקורס.|In a repeated course the last grade decides. Whether the course can be repeated is not checked here.|في المساق المُعاد تُعتمد العلامة الأخيرة. لا يُفحص هنا ما إذا كان يمكن إعادة المساق.|В повторном курсе решает последняя оценка. Можно ли пройти курс ещё раз, здесь не проверяется.|Dans un cours refait, la dernière note compte. La possibilité de refaire le cours n’est pas vérifiée ici.
קורסים מתקדמים|Graduate courses|مساقات متقدمة|Курсы магистратуры|Cours avancés
מחקר|Research|بحث|Исследование|Recherche
השלמות|Completion courses|مساقات استكمال|Дополнительные курсы|Compléments
{0} (לפי שם הקורס)|{0} (by the course name)|{0} (حسب اسم المساق)|{0} (по названию курса)|{0} (selon le nom du cours)
חזרה למספרים של הכללים|Back to the numbers of the rules|العودة إلى أرقام القواعد|Вернуть числа из правил|Revenir aux nombres du règlement
מה שהושלם מגיע מ-SAP. הנדרש הוא המינימום לפי הכללים של הטכניון, והפקולטה יכולה לדרוש יותר. אם שלך אחר, מתקנים את המספרים.|What is completed comes from SAP. What is required is the minimum by the rules of the Technion, and the faculty may ask for more. If yours is different, correct the numbers.|ما أُنجز يأتي من SAP. المطلوب هو الحد الأدنى حسب قواعد التخنيون، ويمكن للكلية أن تطلب أكثر. إذا كان لديك مختلفًا، صحّحوا الأرقام.|Пройденное берётся из SAP. Требуемое — это минимум по правилам Техниона, факультет может требовать больше. Если у вас иначе, исправьте числа.|Ce qui est validé vient de SAP. Ce qui est requis est le minimum selon le règlement du Technion, et la faculté peut demander plus. Si le vôtre est différent, corrigez les nombres.
המסלול|The track|المسار|Направление|Le parcours
מגיסטר|Master’s|ماجستير|Магистратура|Master
דוקטורט|PhD|دكتوراه|Докторантура|Doctorat
עם מחקר, אחרי תואר ראשון של 4 שנים|With research, after a 4-year first degree|مع بحث، بعد لقب أول مدته 4 سنوات|С исследованием, после 4-летней первой степени|Avec recherche, après un premier diplôme de 4 ans
עם מחקר, אחרי תואר ראשון של 3 שנים|With research, after a 3-year first degree|مع بحث، بعد لقب أول مدته 3 سنوات|С исследованием, после 3-летней первой степени|Avec recherche, après un premier diplôme de 3 ans
עם עבודת גמר|With a final paper|مع عمل نهائي|С выпускной работой|Avec un mémoire de fin d’études
ללא תזה, אחרי תואר ראשון של 4 שנים|Without a thesis, after a 4-year first degree|دون أطروحة، بعد لقب أول مدته 4 سنوات|Без диссертации, после 4-летней первой степени|Sans mémoire, après un premier diplôme de 4 ans
ללא תזה, אחרי תואר ראשון של 3 שנים|Without a thesis, after a 3-year first degree|دون أطروحة، بعد لقب أول مدته 3 سنوات|Без диссертации, после 3-летней первой степени|Sans mémoire, après un premier diplôme de 3 ans
מסלול רגיל|Regular track|مسار عادي|Обычное направление|Parcours ordinaire
מסלול ישיר, במעבר ממגיסטר|Direct track, moving on from a master’s|مسار مباشر، بالانتقال من الماجستير|Прямое направление, переход из магистратуры|Parcours direct, en passant du master
מסלול מיוחד, אחרי תואר ראשון של 4 שנים|Special track, after a 4-year first degree|مسار خاص، بعد لقب أول مدته 4 سنوات|Особое направление, после 4-летней первой степени|Parcours spécial, après un premier diplôme de 4 ans
מסלול מיוחד, אחרי תואר ראשון של 3 שנים|Special track, after a 3-year first degree|مسار خاص، بعد لقب أول مدته 3 سنوات|Особое направление, после 3-летней первой степени|Parcours spécial, après un premier diplôme de 3 ans
מה עוד נדרש|What else is required|ما المطلوب أيضًا|Что ещё требуется|Ce qui est encore requis
ממוצע של 75 לפחות, וציון של 65 לפחות בכל קורס|An average of at least 75, and at least 65 in every course|معدل 75 على الأقل، وعلامة 65 على الأقل في كل مساق|Средний балл не ниже 75 и не ниже 65 по каждому курсу|Une moyenne d’au moins 75, et au moins 65 dans chaque cours
הקורס "אתיקה של המחקר", לפני הגשת נושא המחקר|The course “Research ethics”, before submitting the research topic|مساق "أخلاقيات البحث"، قبل تقديم موضوع البحث|Курс «Этика исследований», до подачи темы исследования|Le cours « Éthique de la recherche », avant de déposer le sujet de recherche
הרצאה סמינריונית, הגשת החיבור ובחינת גמר|A seminar lecture, submitting the thesis and a final examination|محاضرة سمينار، وتقديم الأطروحة، وامتحان نهائي|Доклад на семинаре, подача работы и выпускной экзамен|Un exposé de séminaire, le dépôt du mémoire et un examen final
כתיבה מדעית באנגלית, בשלושת הסמסטרים הראשונים|Scientific writing in English, in the first three semesters|كتابة علمية بالإنجليزية، في الفصول الثلاثة الأولى|Научное письмо на английском, в первые три семестра|Rédaction scientifique en anglais, dans les trois premiers semestres
קורס פרויקט או סמינריון בתוך תוכנית הלימודים|A project or seminar course within the study plan|مساق مشروع أو سمينار ضمن البرنامج الدراسي|Курс-проект или семинар в учебном плане|Un cours de projet ou un séminaire dans le plan d’études
בחינת מועמדות, עד חודש אחרי הגשת התיאור התמציתי|A candidacy examination, within a month of submitting the research summary|امتحان ترشح، خلال شهر من تقديم الوصف الموجز|Кандидатский экзамен, в течение месяца после подачи краткого описания|Un examen de candidature, dans le mois qui suit le dépôt du résumé
תיאור תמציתי של המחקר, בתוך 11 חודשים מתחילת הלימודים|A summary of the research, within 11 months of starting|وصف موجز للبحث، خلال 11 شهرًا من بدء الدراسة|Краткое описание исследования, в течение 11 месяцев с начала учёбы|Un résumé de la recherche, dans les 11 mois suivant le début des études
תיאור תמציתי של המחקר, בתוך 5 חודשים מהמעבר|A summary of the research, within 5 months of moving on|وصف موجز للبحث، خلال 5 أشهر من الانتقال|Краткое описание исследования, в течение 5 месяцев после перехода|Un résumé de la recherche, dans les 5 mois suivant le passage
לפחות 15 נק"ז לפני בחינת המועמדות|At least 15 credits before the candidacy examination|15 نقطة على الأقل قبل امتحان الترشح|Не менее 15 з. е. до кандидатского экзамена|Au moins 15 crédits avant l’examen de candidature
לפחות 18 נק"ז לפני בחינת המועמדות|At least 18 credits before the candidacy examination|18 نقطة على الأقل قبل امتحان الترشح|Не менее 18 з. е. до кандидатского экзамена|Au moins 18 crédits avant l’examen de candidature
CrackPie לא יודע מה מהרשימה הזו כבר הושלם.|CrackPie does not know what in this list is already done.|لا يعرف CrackPie ما الذي أُنجز من هذه القائمة.|CrackPie не знает, что из этого списка уже выполнено.|CrackPie ne sait pas ce qui est déjà fait dans cette liste.
הדרישות באתר של בית הספר לתארים מתקדמים|The requirements on the graduate school’s site|المتطلبات في موقع كلية الدراسات العليا|Требования на сайте школы магистратуры и докторантуры|Les exigences sur le site de l’école doctorale
SAP לא מסווג קורסים של תואר מתקדם, ולכן הסיווג כאן הוא לפי שם הקורס. אם קורס נחשב לך אחרת, בוחרים כאן ולוחצים "שמור".|SAP does not classify courses of an advanced degree, so here it is by the name of the course. If a course counts differently for you, choose here and press “Save”.|لا يصنّف SAP مساقات اللقب المتقدم، لذلك التصنيف هنا حسب اسم المساق. إذا كان المساق يُحسب لك بشكل مختلف، اختاروا هنا واضغطوا "حفظ".|SAP не классифицирует курсы магистратуры и докторантуры, поэтому здесь это сделано по названию курса. Если курс засчитан вам иначе, выберите здесь и нажмите «Сохранить».|SAP ne classe pas les cours d’un diplôme avancé, donc le classement ici suit le nom du cours. Si un cours compte autrement pour vous, choisissez ici et appuyez sur « Enregistrer ».
הציון הנמוך ביותר שנספר|The lowest grade that counts|أدنى علامة محسوبة|Самая низкая учитываемая оценка|La note la plus basse qui compte
זה חישוב של CrackPie ולא הודעה של הטכניון, וההחלטה היא של בית הספר לתארים מתקדמים ושל הפקולטה. לא נבדקים כאן קורסי השלמה, אנגלית, לוחות זמנים והתקדמות המחקר.|This is a calculation of CrackPie and not a notice from the Technion, and the decision is of the graduate school and the faculty. Completion courses, English, deadlines and the progress of the research are not checked here.|هذا حساب من CrackPie وليس إشعارًا من التخنيون، والقرار لكلية الدراسات العليا وللكلية. لا تُفحص هنا مساقات الاستكمال والإنجليزية والمواعيد وتقدم البحث.|Это расчёт CrackPie, а не уведомление Техниона; решение принимают школа магистратуры и докторантуры и факультет. Дополнительные курсы, английский, сроки и ход исследования здесь не проверяются.|C’est un calcul de CrackPie et non un avis du Technion ; la décision revient à l’école doctorale et à la faculté. Les compléments, l’anglais, les délais et l’avancement de la recherche ne sont pas vérifiés ici.
סטודנט לתואר מתקדם|Graduate student|طالب لقب متقدم|Студент магистратуры или докторантуры|Étudiant en master ou doctorat
תואר מתקדם מזוהה לפי שם התוכנית או התואר ב-SAP. אם הזיהוי לא נכון, בוחרים כאן.|An advanced degree is recognised by the name of the programme or the degree in SAP. If this is wrong, choose here.|يُعرف اللقب المتقدم حسب اسم البرنامج أو اللقب في SAP. إذا كان التعرف خاطئًا، اختاروا هنا.|Магистратура и докторантура определяются по названию программы или степени в SAP. Если это неверно, выберите здесь.|Un diplôme avancé est reconnu par le nom du programme ou du diplôme dans SAP. Si c’est faux, choisissez ici.
סוג המשתמש|Type of user|نوع المستخدم|Тип пользователя|Type d’utilisateur
זיהוי אוטומטי: {0}|Automatic: {0}|تلقائي: {0}|Автоматически: {0}|Automatique : {0}
סטודנט|Student|طالب|Студент|Étudiant
צוות|Staff|طاقم|Сотрудник|Personnel
סטודנט וגם צוות|Student and staff|طالب وطاقم أيضًا|Студент и сотрудник|Étudiant et personnel
מי שיש לו ב-SAP משרה בטכניון ואין לו תוכנית לימודים מזוהה כצוות. לצוות מוצגים המסכים ש-SAP נותן לו, בלי רישום, ציונים ונק"ז.|Whoever has a job at the Technion in SAP and no programme of study is recognised as staff. Staff see the screens SAP gives them, without registration, grades and credits.|من لديه في SAP وظيفة في التخنيون وليس لديه برنامج دراسي يُعرَّف كطاقم. تُعرض للطاقم الشاشات التي يتيحها له SAP، دون التسجيل والعلامات والنقاط.|Тот, у кого в SAP есть должность в Технионе и нет учебной программы, считается сотрудником. Сотрудникам показаны экраны, которые даёт им SAP, без записи, оценок и зачётных единиц.|Toute personne qui a dans SAP un poste au Technion et pas de programme d’études est reconnue comme personnel. Le personnel voit les écrans que SAP lui donne, sans inscription, notes ni crédits.
מוצגים כאן המסכים של צוות הטכניון.|These are the screens for the staff of the Technion.|تُعرض هنا شاشات طاقم التخنيون.|Здесь показаны экраны для сотрудников Техниона.|Voici les écrans du personnel du Technion.
אני סטודנט|I am a student|أنا طالب|Я студент|Je suis étudiant
חיפוש: קורס או מסך|Search: a course or a screen|بحث: مساق أو شاشة|Поиск: курс или экран|Recherche : un cours ou un écran
`;
  const HEBREW = /[א-ת]/, order = ['he', 'en', 'ar', 'ru', 'fr'];
  const sap = (x) => globalThis.CrackPieTongue?.say(x);
  let lang = 'he', exact = new Map(), shapes = [], kept = new Map();

  function use(next) {
    lang = LANGS[next] ? next : 'he';
    exact = new Map(); shapes = []; kept = new Map();
    const at = order.indexOf(lang);
    if (!at) return;
    for (const line of WORDS.trim().split('\n')) {
      const words = line.split('|'), he = words[0], to = words[at];
      if (!he.includes('{0}')) { exact.set(he, to); continue; }
      // A number of things is a number, so that a name such as "תדפיס קורסים" is left whole.
      const counted = /^\{0\} (?:קורסים|הזמנות|תוצאות|נק"ז|בלימודים|ממוצעים|מקומות|בקשות)|^(?:רכב|מספר|קבוצה|חורף|אביב|קיץ|מתוך|נדרש:) \{0\}$/.test(he);
      const parts = he.split(/\{\d\}/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const hole = (before, after) => (before.endsWith('(') && after.startsWith('\\)') ? '((?:[^()]|\\([^()]*\\))+?)' : '(.+?)'); // what is in brackets ends with them, also in a list
      shapes.push({ size: parts.join('').length, to, re: new RegExp(`^${parts.reduce((all, x, i) => `${all}${counted && i === 1 ? '([+\\d][^א-ת]*?)' : hole(all, x)}${x}`)}$`, 's') });
    }
    shapes.sort((a, b) => b.size - a.size); // the most exact first
  }

  // A sentence that is not listed may be several that are: lines, sentences, or a list.
  const CUTS = [[/\n/, '\n'], ['\0', ' '], [/, /, ', '], [/ \+ /, ' + '], [/ \/ /, ' / '], [/: /, ': ']];
  const piece = (x) => (x.length > 1 ? t(x) : x); // a letter is a day only when it stands alone
  function phrase(text) {
    if (exact.has(text)) return exact.get(text);
    const own = sap(text);
    if (own !== undefined) return own;
    // Where two lines fit, the one whose holes are all known wins over the one that is only longer.
    const fits = shapes.map(({ re, to }) => ({ m: re.exec(text), to })).filter((x) => x.m);
    const known = ({ m }) => m.slice(1).every((x) => !HEBREW.test(x) || exact.has(x) || sap(x) !== undefined);
    const best = fits.find(known) || fits[0];
    if (best) {
      const { m, to } = best;
      return to.replace(/\{(\d)\}/g, (_, i) => piece(m[Number(i) + 1]));
    }
    for (const [cut, glue] of CUTS) {
      const parts = (cut === '\0' ? text.replace(/([.?!]) /g, '$1\0') : text).split(cut); // \0: after a sentence
      if (parts.length < 2) continue;
      const now = parts.map(piece);
      if (now.some((x, i) => x !== parts[i])) return now.join(glue);
    }
    return text;
  }
  function t(text) {
    if (lang === 'he' || !HEBREW.test(text)) return text;
    if (!kept.has(text)) {
      const [, before, body, after] = /^(\s*)(.*?)(\s*)$/s.exec(text), now = phrase(body);
      kept.set(text, (/^[,،.]/.test(now) && !/^[,.]/.test(body) ? '' : before) + now + after);
    }
    return kept.get(text);
  }

  // Everything that enters the interface passes here before it is painted. The Hebrew is remembered
  // beside what is shown, so changing the language needs no redraw and loses nothing that was typed.
  const NAMES = ['aria-label', 'title', 'placeholder', 'label'], texts = new WeakMap(), names = new WeakMap();
  function text(node) {
    const was = texts.get(node), he = was && was.now === node.data ? was.he : node.data, now = t(he);
    if (now !== node.data || was) texts.set(node, { he, now });
    if (now !== node.data) node.data = now;
  }
  function name(el, key) {
    const value = el.getAttribute(key);
    if (value === null) return;
    const all = names.get(el) || {}, was = all[key], he = was && was.now === value ? was.he : value, now = t(he);
    if (now !== value || was) names.set(el, { ...all, [key]: { he, now } });
    if (now !== value) el.setAttribute(key, now);
  }
  function walk(node) {
    if (node.nodeType === 3) return text(node);
    if (node.nodeType !== 1 && node.nodeType !== 11) return;
    if ((node.localName === 'option' || node.localName === 'button') && node.lang) return; // a language is offered by its own name
    if (node.nodeType === 1) for (const key of NAMES) name(node, key);
    for (const child of node.childNodes) walk(child);
  }
  function watch(root) {
    walk(root);
    new MutationObserver((list) => {
      if (lang === 'he') return;
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') text(m.target);
        else name(m.target, m.attributeName);
      }
    }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: NAMES });
  }

  return { LANGS, use, t, fresh: () => kept.clear(), walk, watch, lang: () => lang, locale: () => LANGS[lang][1], dir: () => (lang === 'he' || lang === 'ar' ? 'rtl' : 'ltr') };
})();
