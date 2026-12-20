package dev.lumo

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class JourneyTest {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()
    private fun press(text: String) {
        val target = compose.onNodeWithText(text, substring = true)
        if (text != "Home") target.performScrollTo()
        target.assertIsDisplayed().performClick()
    }
    @Test fun profileToReview() {
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Get started").fetchSemanticsNodes().isNotEmpty() }
        compose.onNode(hasSetTextAction()).performTextInput("Ana")
        press("Get started")
        press("Start lesson")
        press("How do I get to the ferry terminal?")
        press("Check answer")
        press("Save expression")
        press("Continue")
        press("Home")
        press("Resume lesson")
        press("Walk straight for")
        press("Check answer")
        press("Continue")
        compose.onNode(hasSetTextAction()).performTextInput("left")
        press("Check answer")
        press("Finish lesson")
        press("Review expressions")
        press("Reveal expression")
        press("Good")
        compose.onNodeWithText("Saved · Next review: 1 day").assertExists()
        press("Home")
        compose.onNodeWithText("At the coffee shop").assertExists()
        compose.onNodeWithText("Me").performClick()
        compose.onNodeWithText("Reviews: 1").assertExists()
        compose.onNodeWithText("Correct responses: 3 of 3").assertExists()
    }
}
