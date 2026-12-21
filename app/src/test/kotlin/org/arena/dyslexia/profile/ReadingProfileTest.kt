package org.arena.dyslexia.profile

import org.junit.Assert.assertEquals
import org.junit.Test

class ReadingProfileTest {

    @Test
    fun defaultsAreAlreadySane() {
        val profile = ReadingProfile()
        assertEquals(profile, profile.sanitised())
    }

    @Test
    fun outOfRangeValuesAreClamped() {
        val wild = ReadingProfile(
            fontSizeSp = 200,
            lineSpacingMultiplier = 0.1f,
            voiceSpeed = 9f,
            rulerBandDp = 1,
        ).sanitised()

        assertEquals(ReadingProfile.MAX_FONT_SIZE_SP, wild.fontSizeSp)
        assertEquals(ReadingProfile.MIN_LINE_SPACING, wild.lineSpacingMultiplier, 0.0001f)
        assertEquals(ReadingProfile.MAX_VOICE_SPEED, wild.voiceSpeed, 0.0001f)
        assertEquals(ReadingProfile.MIN_RULER_BAND_DP, wild.rulerBandDp)
    }
}
