# CampusFix

CampusFix is an Android app for UUM students. Students report broken things on campus and follow the repair. It has a login system, a map and a dashboard, with a PHP and MySQL backend.

## Install the APK

1. Copy the APK to the phone.
2. Open it and allow "Install unknown apps" when Android asks.
3. Open CampusFix and log in.

## Backend URL

- API: `https://mobilewebprog.alwaysdata.net/campusfix/backend/api`
- Health check: `https://mobilewebprog.alwaysdata.net/campusfix/backend/api/system/health.php`

## Endpoints

| Endpoint | Method | Send | Returns in `data` |
|---|---|---|---|
| `auth/register.php` | POST | full_name, email, password, security_question, security_answer | id |
| `auth/login.php` | POST | email, password | session_id, user |
| `auth/me.php` | GET | nothing | user |
| `auth/logout.php` | POST | nothing | null |
| `auth/question.php` | POST | email | question |
| `auth/reset.php` | POST | email, answer, new_password | null |
| `reports/list.php` | GET | optional q, status, category, severity, mine=1 | reports |
| `reports/get.php` | GET | id | report |
| `reports/create.php` | POST | title, description, category, building, severity, latitude, longitude | id |
| `reports/update.php` | POST | id, the create fields, status | id |
| `reports/delete.php` | POST | id | null |
| `reports/photo.php` | POST form-data | id, photo | photo_path |
| `insights/map.php` | GET | nothing | reports |
| `insights/summary.php` | GET | nothing | dashboard figures |
| `insights/priority.php` | GET | id | report, priority |
| `insights/advice.php` | POST | id | advice |

Every endpoint above needs a login except `register`, `login`, `question` and `reset`. Send the `session_id` from login in the `X-Session-Id` header.

## Database setup

1. Create a MySQL or MariaDB database named `campusfix`.
2. Import `database/schema.sql`, then `database/seed.sql`. The schema file drops the `users` and `reports` tables first.
3. Copy `backend/config.example.php` to `backend/config.php` and fill in the database details.
4. Set `dev_user_id` to `null` on a live server.
5. For the AI advice, set `ai_key` to a Google Gemini API key and `ai_model` to a Gemini model name. Without them the rest of the app still works.

## Run locally on XAMPP

1. Copy the project folder into `htdocs`.
2. Start Apache and MySQL.
3. Set up the database as above.
4. Open `http://localhost/mobile-web-final/www/`.

Demo accounts for a local setup: `demo@campusfix.test` and `aina@campusfix.test`, password `Demo@1234`.

## Build the APK from source

You need Node.js 24 or newer, the Android SDK and JDK 21 or newer.
Set the `ANDROID_HOME` environment variable to the SDK folder, or put `sdk.dir=<SDK folder>` in `android/local.properties`.
On Windows, use `gradlew.bat` in place of `./gradlew`.

```bash
npm install
npx cap sync android
cd android
./gradlew assembleDebug
```

The APK is `android/app/build/outputs/apk/debug/app-debug.apk`. Set `LIVE_API_BASE` in `www/js/config.js` before you build.

## Test a database operation

1. Log in. The Reports screen opens.
2. Tap **+**. Enter the title `Leaking ceiling test`, a description of at least 10 characters, a category, a severity and a building. Tap **Save report**. The report is at the top of the list.
3. Type `Leaking ceiling` in **Search reports**. The list shows the new report.
4. Open the report and tap **Edit**. Change the status to **In progress** and tap **Save report**. The list shows the new status.
5. Open the report again, tap **Delete** and confirm. The report is gone from the list.

**Edit** and **Delete** only show on your own reports.

## Show a rejected submission

1. Tap **+** and enter the title `ab`. Fill in the other fields correctly.
2. Tap **Save report**. The message "Title must be between 5 and 120 characters." shows under the title.
3. Go back to the Reports screen. The list did not change.

## Credits

Ionic, Capacitor, Leaflet, OpenStreetMap, Chart.js, Open-Meteo, Manrope font (SIL Open Font License) and Google Gemini for the AI advice.

## Test account

Provided in the submission ZIP.

## Changes

Do not push to `main`. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.
