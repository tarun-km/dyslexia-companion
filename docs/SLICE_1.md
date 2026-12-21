# Slice 1: reading ruler core and reading profile (LRN-015, LRN-010)

What is here:

- `ruler/RulerGeometry.kt`: pure layout maths for the line-focus ruler (clear band plus dimmed areas above and below). No Android types.
- `profile/ReadingProfile.kt`: the learner's reading preferences with range clamping. Stored on device only (storage not yet wired).
- JVM unit tests for both.

Not yet here (next slices): the AccessibilityService overlay that draws the ruler over any app, the one-time setup wizard, storage, scan-and-listen (OCR and TTS), and the spelling-assist keyboard.

Run the tests with Android Studio (or `./gradlew :app:testDebugUnitTest`). This slice was written without an Android SDK on the authoring machine, so it has not been compiled or run yet.
