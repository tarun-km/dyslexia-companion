# Android skeleton (`app/`)

- `ruler/RulerGeometry.kt`: layout maths for a clear reading band with dimmed areas above and below.
- `profile/ReadingProfile.kt`: reading preferences, kept within safe ranges.
- Eight unit tests. They compile and pass (28 December 2026, Gradle 8.11.1, JDK 21, compile SDK 35).

There is no screen, no overlay service and no Gradle wrapper yet, so this is not an installable app. The working product is the web app in [`web/`](../web).

To run the tests, open the folder in Android Studio, or with Gradle 8.11 and JDK 17 or 21 installed: `gradle :app:testDebugUnitTest`.
