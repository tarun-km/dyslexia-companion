package org.arena.dyslexia.profile

/**
 * The learner's reading preferences (LRN-010). Stored only on the device.
 * Every value is clamped to a safe range, so a corrupt or hand-edited value cannot break the ruler.
 */
data class ReadingProfile(
    val fontSizeSp: Int = DEFAULT_FONT_SIZE_SP,
    val lineSpacingMultiplier: Float = DEFAULT_LINE_SPACING,
    /** ARGB tint colour for the clear band. */
    val tintArgb: Int = DEFAULT_TINT_ARGB,
    /** Speech rate, 1.0 is normal. */
    val voiceSpeed: Float = DEFAULT_VOICE_SPEED,
    /** Height of the clear band in dp. */
    val rulerBandDp: Int = DEFAULT_RULER_BAND_DP,
) {
    fun sanitised(): ReadingProfile = ReadingProfile(
        fontSizeSp = fontSizeSp.coerceIn(MIN_FONT_SIZE_SP, MAX_FONT_SIZE_SP),
        lineSpacingMultiplier = lineSpacingMultiplier.coerceIn(MIN_LINE_SPACING, MAX_LINE_SPACING),
        tintArgb = tintArgb,
        voiceSpeed = voiceSpeed.coerceIn(MIN_VOICE_SPEED, MAX_VOICE_SPEED),
        rulerBandDp = rulerBandDp.coerceIn(MIN_RULER_BAND_DP, MAX_RULER_BAND_DP),
    )

    companion object {
        const val MIN_FONT_SIZE_SP = 14
        const val MAX_FONT_SIZE_SP = 32
        const val DEFAULT_FONT_SIZE_SP = 20

        const val MIN_LINE_SPACING = 1.2f
        const val MAX_LINE_SPACING = 2.5f
        const val DEFAULT_LINE_SPACING = 1.5f

        const val MIN_VOICE_SPEED = 0.5f
        const val MAX_VOICE_SPEED = 1.5f
        const val DEFAULT_VOICE_SPEED = 1.0f

        const val MIN_RULER_BAND_DP = 48
        const val MAX_RULER_BAND_DP = 160
        const val DEFAULT_RULER_BAND_DP = 72

        /** Soft yellow, 25% opacity. */
        const val DEFAULT_TINT_ARGB = 0x40FFEB3B
    }
}
