# FAYNX STREAMX native Android app

This is a native Android application built with Kotlin and Jetpack Compose. Home, browse, search, movie/TV details, seasons/episodes, and account screens are native UI; it does not load the FAYNX website as its app interface. Playback opens the authorized Nxsha player in a restricted Android WebView because the provider supplies an embed player rather than a direct video stream.

## Local API configuration

Create `android/local.properties` (it is ignored by Git) and add the public client keys used by the website:

```properties
sdk.dir=C:\\Users\\YOUR_WINDOWS_USER\\AppData\\Local\\Android\\Sdk
TMDB_API_KEY=your_tmdb_api_key
FIREBASE_API_KEY=your_firebase_web_api_key
```

The TMDB and Firebase API keys are client identifiers, not server credentials. Never put Firebase service-account keys or other private credentials in this file or the app.

## Build and test

Install Android Studio, Android SDK Platform 36, and JDK 17 or newer. From the repository root:

```powershell
.\android\gradlew.bat -p android assembleDebug
.\android\gradlew.bat -p android testDebugUnitTest
```

The test APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. Android 7.0 (API 24) or newer is required.

## Current native features

- Trending and popular movie/TV catalogs with filters and paging.
- Search across movies and TV, native title details, and TV season/episode selection.
- Playback via the authorized provider's embedded player.
- Firebase email/password sign-in, account creation, password reset, and encrypted refresh-token storage.

Google/GitHub/phone sign-in, watch parties, redemption codes, ads, and the admin dashboard are not yet part of the native app. The existing website remains unchanged.

## Release signing

The generated debug APK is for testing only. Before distributing a release, create and securely back up your own signing key in Android Studio, then use **Build > Generate Signed Bundle / APK**. Do not commit the keystore or its passwords. Keep using the same signing key for app updates.

TMDB data and images are supplied by TMDB. This product is not endorsed or certified by TMDB.
