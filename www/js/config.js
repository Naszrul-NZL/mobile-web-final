// The live HTTPS address of backend/api (M1-4).
const LIVE_API_BASE = 'https://mobilewebprog.alwaysdata.net/campusfix/backend/api';

const IS_NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

// APK -> live backend. Browser on XAMPP -> the backend folder beside www/.
const API_BASE = IS_NATIVE ? LIVE_API_BASE : new URL('../backend/api', location.href).href;
