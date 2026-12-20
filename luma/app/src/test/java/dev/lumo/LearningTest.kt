package dev.lumo

import org.junit.Assert.*
import org.junit.Test

class LearningTest {
    @Test fun punctuatedChoice() { assertTrue(matches("To go, please.", listOf("To go, please."))) }
    @Test fun normalize() { assertTrue(matches("  LEFT. ", listOf("left"))) }
    @Test fun rejectOtherDirection() { assertFalse(matches("right", listOf("left"))) }
    @Test fun allowAlternatives() { assertTrue(matches("ok", listOf("okay", "OK"))) }
    @Test fun againIsImmediate() { assertEquals(123L, dueAt(123L, "Again")) }
    @Test fun intervals() {
        assertEquals(listOf(0L, 600000L, 86400000L, 259200000L), delays.keys.map { dueAt(0L, it) })
    }
}
