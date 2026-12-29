# CampusFix

CampusFix is an Android app for UUM students. Students report broken things on campus and follow the repair. It has a login system, a map and a dashboard, with a PHP and MySQL backend.

## Install the APK

1. Copy the APK to the phone.
2. Open it and allow "Install unknown apps" when Android asks.
3. Open CampusFix and log in.

## Backend URL

Not online yet. Fill this in after hosting (M1-4).

- API: `[LIVE URL]/backend/api`
- Health check: `[LIVE URL]/backend/api/system/health.php`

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
| `insights/priority.php` | GET | id | priority score |
| `insights/advice.php` | POST | id | advice |

The report and insight endpoints come from the project plan. Check them again after those parts are merged.

## Database setup

1. Create a MySQL or MariaDB database named `campusfix`.
2. Import `database/schema.sql`, then `database/seed.sql`. The schema file drops the `users` and `reports` tables first.
3. Copy `backend/config.example.php` to `backend/config.php` and fill in the database details.
4. Set `dev_user_id` to `null` on a live server.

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

Not verified yet. The report screens are not merged.

1. Log in.
2. Create a report.
3. Search for it.
4. Edit it.
5. Delete it.

## Show a rejected submission

Not verified yet.

1. Create a report with the title `ab`.
2. See the error message.
3. See that the report list did not change.

## Credits

Ionic, Capacitor, Leaflet, OpenStreetMap, Chart.js, Open-Meteo, Manrope font (SIL Open Font License) and the AI service used for advice.

## Test account

Provided in the submission ZIP.

## Changes

Do not push to `main`. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.
