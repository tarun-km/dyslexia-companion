package org.arena.dyslexia.ruler

import org.junit.Assert.assertEquals
import org.junit.Test

class RulerGeometryTest {

    @Test
    fun bandIsCentredOnFocus() {
        val layout = RulerGeometry.layout(screenHeightPx = 1000, focusFraction = 0.5f, bandHeightPx = 100)
        assertEquals(Rect(450, 550), layout.clearBand)
        assertEquals(Rect(0, 450), layout.dimAbove)
        assertEquals(Rect(550, 1000), layout.dimBelow)
    }

    @Test
    fun bandStaysOnScreenAtTop() {
        val layout = RulerGeometry.layout(1000, 0f, 100)
        assertEquals(Rect(0, 100), layout.clearBand)
        assertEquals(0, layout.dimAbove.height)
    }

    @Test
    fun bandStaysOnScreenAtBottom() {
        val layout = RulerGeometry.layout(1000, 1f, 100)
        assertEquals(Rect(900, 1000), layout.clearBand)
        assertEquals(0, layout.dimBelow.height)
    }

    @Test
    fun oversizedBandFillsScreen() {
        val layout = RulerGeometry.layout(800, 0.3f, 5000)
        assertEquals(Rect(0, 800), layout.clearBand)
    }

    @Test
    fun outOfRangeFocusIsClamped() {
        assertEquals(RulerGeometry.layout(1000, 0f, 100), RulerGeometry.layout(1000, -4f, 100))
        assertEquals(RulerGeometry.layout(1000, 1f, 100), RulerGeometry.layout(1000, 9f, 100))
    }

    @Test
    fun moveFocusStaysInRange() {
        assertEquals(1f, RulerGeometry.moveFocus(0.9f, 0.5f), 0.0001f)
        assertEquals(0f, RulerGeometry.moveFocus(0.1f, -0.5f), 0.0001f)
        assertEquals(0.5f, RulerGeometry.moveFocus(0.25f, 0.25f), 0.0001f)
    }
}
