# SuperSap Web – ממשק אינטרנטי לסאפ של הטכניון

אתר (Node.js + Express) שמשמש כפרוקסי הפוך לפורטל הסאפ של הטכניון (`portalex.technion.ac.il`) עם ממשק בעברית, מימין לשמאל, במראה של תוסף SuperSap: סרגל עליון וסרגל צד מזכוכית, מטרים של נקודות זכות, מערכת שעות, חדרי בחינה, בקשות, נק"ז ומצב כהה.

האתר **לא** שומר סיסמאות ולא שומר סשנים בדיסק. ההתחברות נעשית מול הטכניון עצמו (SAML דרך Microsoft Entra ID) בדפדפן שמופעל על ידי השרת: המשתמש מזין באתר את כתובת המייל והסיסמה, השרת ממלא אותם בעמוד ההתחברות של Microsoft, מציג באתר את קוד ה-Number Matching של האימות הדו־שלבי, ממתין לאישור בטלפון ולוכד את עוגיות הסשן של סאפ. הסיסמה קיימת בזיכרון רק לפרק הזמן של ההתחברות הנוכחית, לא נרשמת ביומנים, לא נשמרת בשום מקום ונמחקת מיד לאחר המילוי בעמוד של Microsoft. עוגיות הסשן נשמרות מוצפנות (AES-256-GCM) בזיכרון בלבד.

## איך זה עובד

1. המשתמש מזין בעמוד הבית כתובת מייל טכניונית וסיסמה ולוחצים על **התחברות עם החשבון הטכניוני**. השדה נשלח לשרת ב־HTTPS (או ב־localhost בפיתוח) ומנוקה מהטופס מיד עם השליחה.
2. השרת מפעיל Chromium דרך `playwright-core` – עם חלון מקומית, וב־Render/הפקה במצב `headless` – ופותח את פורטל הטכניון.
3. הדפדפן מופנה ל־Microsoft Entra ID. השרת ממלא את כתובת המייל ואת הסיסמה בעמוד של Microsoft, לוחץ "הבא"/"כניסה", ומשחרר מיד את עותקי הסיסמה שלו. הסיסמה לא נשמרת על אובייקט ההתחברות, לא נרשמת ביומנים ולא נשלחת לשום מקום מלבד עמוד הכניסה של Microsoft.
4. אם Microsoft דורשת אימות דו־שלבי בשיטת Number Matching, השרת מזהה את המספר הדו־ספרתי (למשל `#idRichContext_DisplaySign`), מחזיר אותו דרך סטטוס ההתחברות והאתר מציג אותו גדול. המשתמש מאשר בטלפון ובוחר את המספר; השרת ממתין לאישור ולחזרה לפורטל.
5. השרת בודק מתוך עמוד הפורטל (`start_up` של סאפ) אם נוצר משתמש מחובר. אם אין עדיין סשן מול ה-ABAP, הוא טוען את ה-Fiori Launchpad בתוך iframe מוסתר בעמוד הפורטל – כפי שהטאב Campus בתוסף SuperSap עושה – כדי שהקוד של סאפ עצמו ייצור את הסשן. לאחר מכן הוא לוכד את כל עוגיות הסשן של `portalex.technion.ac.il`, סוגר את הדפדפן ב־`finally` ומצפין את העוגיות.
6. הדפדפן של המשתמש מקבל עוגייה `sap_token` (httpOnly) שממפה בשרת לסשן הסאפ המוצפן. מכאן כל בקשה של הממשק עוברת דרך הפרוקסי עם אותן עוגיות.

זמן ההמתנה המקסימלי להתחברות (כולל אימות דו־שלבי) הוא 100 שניות כברירת מחדל. במקביל מותרת התחברות Playwright אחת בלבד (mutex); בקשה נוספת מקבלת `429` עם הודעה ברורה. אפשר לבטל התחברות ממתינה, כולל בשלב האימות הדו־שלבי, וכפתור הביטול סוגר את הדפדפן ומשחרר את הנעילה.

## התקנה והרצה

דרישות: Node.js 18 ומעלה. מקומית אפשר להשתמש ב-Chrome או Edge המותקנים, או להתקין את Chromium המצורף של Playwright:

```bash
cd super-sap-web
npm install
npx playwright-core install chromium   # אופציונלי מקומית; חובה ב-Render/שרת בלי Chrome
cp .env.example .env
# עורכים את .env, בעיקר SESSION_SECRET ארוך ואקראי
npm start
```

האתר יהיה זמין בכתובת `http://localhost:3000`.

### הרצה ב-Render / שרת

ב-Render (או כל שרת Linux בלי דפדפן מותקן) צריך להתקין את Chromium בשלב ה-Build. ה-Build Command:

```bash
npm install && npx playwright-core install chromium
```

אם חסרות חבילות מערכת של Linux, אפשר להשתמש ב-`npx playwright-core install --with-deps chromium` (בסביבות עם הרשאות מתאימות). בלי שלב זה ההתחברות נכשלת עם `Executable doesn't exist at .../ms-playwright/chromium-.../chrome`.

ב-Render ברירת המחדל היא מצב `headless` עם הדגלים `--no-sandbox`, `--disable-setuid-sandbox`, `--disable-dev-shm-usage`, `--disable-gpu`, `--single-process` (הדגל `--single-process` מושמט אוטומטית ב-Windows כי Chrome שם מתנתק איתו). שימו לב: Render בחבילת 512MB עשוי להיות גבולי להרצת Chromium; אם ההתחברות נכשלת מחוסר זיכרון, אפשר להעלות את החבילה או להפעיל `LOGIN_MODE=agent`.

### משתני סביבה (`.env`)

| משתנה | ברירת מחדל | תיאור |
|--------|-------------|--------|
| `PORT` | `3000` | הפורט של האתר |
| `SAP_ORIGIN` | `https://portalex.technion.ac.il` | כתובת פורטל הסאפ |
| `SESSION_SECRET` | – (חובה לשנות) | סוד להצפנת עוגיות הסשן בשרת (AES-256-GCM). אין להשתמש בערך הדוגמה בהפקה |
| `LOGIN_URL` | `${SAP_ORIGIN}/` | דף הכניסה שנפתח בדפדפן ההתחברות |
| `TOKEN_TTL_HOURS` | `12` | תוקף הסשן באתר (שעות) |
| `HEADLESS` | `true` ב-Render/`NODE_ENV=production`, אחרת `false` | `true`/`false` עוקף את ברירת המחדל של מצב הדפדפן. לוגיקה מדויקת: `isProd = RENDER || NODE_ENV === 'production'`; `HEADLESS=true` → true, `HEADLESS=false` → false, אחרת `isProd` |
| `LOGIN_MODE` | `browser` | `browser` = דפדפן על השרת (headless בהפקה). `agent` = מצב גיבוי אופציונלי: האתר מציג קוד זיווג והמשתמש מריץ `npm run connect` במחשב שלו (`npm run connect -- <כתובת האתר> <קוד>`) |

## בדיקות

```bash
npm test        # 80 בדיקות יחידה ואינטגרציה
npm run test:ui # בדיקת ממשק בדפדפן Chrome במצב headless
```

- `npm test` מריץ את חבילת הבדיקות ב-`test/` עם `node --test`: הצפנה, ניהול סשנים, התחברות מול דפדפן מדומה (כולל זרימת מייל/סיסמה, MFA, סיסמה שגויה, CAPTCHA, דחיית MFA, timeout, ביטול וסגירה ב־`finally`), mutex להתחברות יחידה, לקוח סאפ מול `fetch` מדומה, נתוני תוכניות הלימודים (`programmes`), וכל נקודות הקצה של האתר. אין בו צורך בחיבור אמיתי לטכניון.
- `npm run test:ui` מרים את האתר עם התחברות ולקוח סאפ מדומים, מפעיל Chrome אמיתי דרך `playwright-core`, עובר על מסך הכניסה (כולל טופס סיסמה והצגת מספר MFA), כל המסכים בשלושה מצבים (בהיר/כהה), פתיחת כרטיסי קורסים, הוספה לתכנון, בחירת קבוצה, בקשת רישום, החלפת קבוצה, צפייה במסמך, חיפוש בקטלוג, התנתקות ומצב סוכן. הבדיקה נכשלת על כל שגיאת קונסולה או שגיאת רשת, ושומרת צילומי מסך ב-`.ui-check/`.

## מבנה הפרויקט

```
super-sap-web/
├── server.js              # חיבור .env + createBrowserLogin + createApp, האזנה לפורט
├── lib/
│   ├── app.js             # createApp – כל ה-API, פרוקסי גולמי, קבצים סטטיים
│   ├── auth.js            # ניהול סשנים (token → עוגיות מוצפנות), עבודות התחברות, mutex
│   ├── crypto.js          # AES-256-GCM
│   ├── browser-login.js   # Playwright: התחברות מול הטכניון/Microsoft, MFA, לכידת עוגיות
│   ├── sap-client.js      # לקוח SAP: קריאות OData, פעולות רישום, CSRF
│   └── programmes.js      # דרישות נק"ז לפי קטלוג הטכניון
├── public/
│   ├── index.html         # שלד הממשק (מסך כניסה + מעטפת)
│   ├── overlay.css        # כל העיצוב, כולל מצב כהה ומסכים צרים
│   ├── fonts/             # גופן הכתב-יד "יעל לייבושור" ועוד
│   └── js/
│       ├── core.js        # עזרי DOM, העדפות, טעינת נתונים, חישוב נק"ז, RPC
│       ├── screens.js     # חלקי ממשק משותפים ופעולות מול SAP
│       ├── views.js       # תשעת המסכים
│       └── app.js         # שלד, התחברות, ניווט, ערכת נושא
├── scripts/
│   ├── ui-check.js        # בדיקת הממשק ב-Playwright
│   └── connect.js         # מחבר אופציונלי למצב LOGIN_MODE=agent
├── test/                  # בדיקות node --test
└── .env.example
```

## API

כל בקשה מאומתת יכולה לשאת `Authorization: Bearer <token>` או את העוגייה `sap_token`.

| Method | נתיב | תיאור |
|--------|------|--------|
| `GET` | `/api/health` | `{ ok: true }` |
| `GET` | `/api/auth/config` | `{ loginMode: "browser" \| "agent", passwordTimeoutMs }` (עם `Cache-Control: no-store`) |
| `POST` | `/api/auth/login/start` | במצב `browser`: `{ email, password }` פותח עבודת התחברות זמנית ומחזיר `{ loginId, mode: "password" }`; בלי פרטים פותח התחברות אינטראקטיבית (למקומי) ומחזיר `{ loginId, mode: "browser" }`. במצב `agent`: מחזיר `{ loginId, mode: "agent", code, expiresIn }`. אם יש כבר התחברות פעילה מחזיר `429` עם `{ error, busy: true }` |
| `GET` | `/api/auth/login/status?loginId=…` | `{ state: "pending" \| "mfa" \| "ready" \| "error" \| "cancelled" \| "unknown" }`; בשלב `mfa` גם `mfaNumber` (מספר בן 1–2 ספרות); כשה-state הוא `ready` גם `token`, `user`, ומוגדרת עוגיית `sap_token` |
| `POST` | `/api/auth/login/cancel` | `{ loginId }` – מבטל התחברות ממתינה (גם בשלב MFA) וסוגר את הדפדפן |
| `GET` | `/api/auth/me` | `{ user, expiresIn }` או 401 |
| `POST` | `/api/auth/logout` | מוחק את הסשן בשרת ואת העוגייה |
| `POST` | `/api/sap/rpc` | `{ fn, args }` – פעולה מהרשימה הלבנה, מחזיר `{ ok: true, result }` |
| `POST` | `/api/sap/wake` | מפעיל את הסשן מול סאפ |
| `ALL` | `/api/sap/raw/<נתיב בסאפ>` | פרוקסי גולמי לאותו `SAP_ORIGIN` (מסמכים, `$value` וכו'). בכתיבה נטען אוטומטית טוקן CSRF מ-SAP |

פעולות ה-RPC המותרות (`fn`): `semesters`, `courses`, `groups`, `exams`, `examTimes`, `myExams`, `rooms`, `grades`, `registered`, `places`, `pinned`, `windows`, `requests`, `request`, `credits`, `studentName`, `plan`, `checkRegister`, `register`, `cancel`, `switchGroup`, `pin`, `unpin`, `decide`, `forget`, וכן `required` (מחושב לפי קטלוג התוכנית).

שגיאה בסאפ מחזירה 400 עם `{ error, sap: true }`; פג תוקף סשן מחזיר 401 עם `sessionExpired: true` ומנקה את הסשן.

### מצב סוכן (אופציונלי)

אם מגדירים `LOGIN_MODE=agent`, השרת לא מפעיל דפדפן כלל. במקום זאת הוא מציג קוד זיווג חד־פעמי, והמשתמש מריץ במחשב שלו:

```bash
npm run connect -- https://<כתובת-האתר> <קוד>
```

המחבר פותח דפדפן על המחשב המקומי, המשתמש מתחבר ידנית מול הטכניון (הסיסמה לא עוברת דרך השרת), והמחבר שולח לשרת רק את עוגיות הסשן שנלכדו. ה-endpoints של המצב: `/api/auth/agent/verify`, `/api/auth/agent/complete`, `/api/auth/agent/fail`.

## אבטחה – מה חשוב לדעת

1. **הסיסמה זמנית בלבד.** היא מתקבלת ב-`POST /api/auth/login/start`, קיימת בזיכרון רק למשך מילוי הטופס בעמוד Microsoft, אינה נשמרת על רישום ההתחברות או בדיסק, אינה נרשמת ביומנים (גם לא בגוף בקשה בשגיאת שרת), ומשוחררת מיד לאחר המילוי. ב-UI השדה מנוקה מיד עם השליחה.
2. **חובה HTTPS בהפקה.** הסיסמה עוברת מהדפדפן לשרת בבקשת ה-API, ולכן ב-Render/שרת ציבורי חייבים HTTPS (Render מספק זאת כברירת מחדל). ב-localhost אפשר HTTP.
3. **העוגיות מוצפנות** ב-AES-256-GCM בזיכרון השרת עם מפתח שנגזר מ-`SESSION_SECRET` (HKDF). העוגיות עצמן לא נשמרות בדיסק, ו-`Cookie`, `Set-Cookie`, `Authorization`, סיסמאות וטוקנים לא נרשמים ביומנים.
4. **הסשנים בזיכרון.** הפעלה מחדש של השרת מאפסת את כולם; בהפקה אפשר להחליף את האחסון ב-Redis/DB.
5. **התחברות יחידה במקביל.** רק עבודת Playwright אחת רצה בכל רגע (בין אם הוזנה סיסמה או נפתח חלון אינטראקטיבי), כדי לא להעמיס על השרת/זיכרון.
6. **רשימה לבנה.** ה-RPC לא מעביר נתיבים חופשיים לסאפ; רק הפעולות שהממשק צריך. הפרוקסי הגולמי מוגבל לאותו `SAP_ORIGIN` ומסנן כותרות כמו `set-cookie`.
7. **CSRF.** פעולות כתיבה (`register`, `cancel`, `switchGroup`, `pin`, `decide` וכו') וכתיבות בפרוקסי הגולמי טוענות טוקן CSRF טרי מ-SAP.

## מה דורש התחברות אמיתית

- אישור אמיתי של בקשת Microsoft Authenticator בטלפון (Number Matching) לא ניתן לאוטומציה בבדיקות; כל שאר הזרימה מכוסה בבדיקות עם דפדפן/סאפ מדומים. בדיקה חיה דורשת סריקה ידנית של קוד ה-MFA ואישור בטלפון.
- CAPTCHA של Microsoft, סיסמה שגויה, דחיית בקשת MFA, שיטת אימות שאינה Number Matching (כמו קוד OTP) ופג תוקף זמן מוחזרים כשגיאות ברורות בעברית.

## קרדיט

מבוסס על ההיגיון וכללי העיצוב של תוסף [SuperSap](https://github.com/technion/supersap) (לא רשמי של הטכניון). גופן "יעל לייבושור" מתוך אות.חיים – מיזם הנצחה בכתב ידם.
