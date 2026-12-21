package org.arena.dyslexia.ruler

/**
 * Pure geometry for the reading ruler (LRN-015). No Android types, so it can be unit-tested on the JVM.
 *
 * The ruler keeps a clear band of text at [focusFraction] of the screen height and dims everything above and below it.
 */
data class Rect(val top: Int, val bottom: Int) {
    val height: Int get() = bottom - top
}

data class RulerLayout(
    /** Clear band the learner reads through. */
    val clearBand: Rect,
    /** Dimmed area above the clear band (may be empty). */
    val dimAbove: Rect,
    /** Dimmed area below the clear band (may be empty). */
    val dimBelow: Rect,
)

object RulerGeometry {

    /**
     * @param screenHeightPx height of the usable screen in pixels
     * @param focusFraction  where the band is centred, 0.0 (top) to 1.0 (bottom); clamped
     * @param bandHeightPx   wanted height of the clear band in pixels; clamped to the screen
     */
    fun layout(screenHeightPx: Int, focusFraction: Float, bandHeightPx: Int): RulerLayout {
        require(screenHeightPx > 0) { "screenHeightPx must be positive" }
        val band = bandHeightPx.coerceIn(1, screenHeightPx)
        val fraction = focusFraction.coerceIn(0f, 1f)
        val centre = (fraction * screenHeightPx).toInt()

        // Keep the whole band on screen.
        val top = (centre - band / 2).coerceIn(0, screenHeightPx - band)
        val bottom = top + band

        return RulerLayout(
            clearBand = Rect(top, bottom),
            dimAbove = Rect(0, top),
            dimBelow = Rect(bottom, screenHeightPx),
        )
    }

    /** Moves the focus by [deltaFraction] of the screen, keeping it within 0..1. */
    fun moveFocus(currentFraction: Float, deltaFraction: Float): Float =
        (currentFraction + deltaFraction).coerceIn(0f, 1f)
}
