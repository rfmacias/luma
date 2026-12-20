package dev.lumo

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

abstract class ComposeJourney {
    @get:Rule val compose = createAndroidComposeRule<MainActivity>()
    protected fun press(text: String) {
        val target = compose.onNodeWithText(text, substring = true)
        if (text != "Home") target.performScrollTo()
        target.assertIsDisplayed().performClick()
    }
}

@RunWith(RobolectricTestRunner::class)
class WritingJourneyTest : ComposeJourney() {
    @Test fun writingWithHintAndRetry() {
        compose.waitUntil(10_000) { compose.onAllNodesWithText("Get started").fetchSemanticsNodes().isNotEmpty() }
        press("Get started")
        compose.onNodeWithText("Learn").performClick()
        compose.onAllNodesWithText("Practice writing")[0].performScrollTo().performClick()
        press("Show a hint")
        compose.onNode(hasSetTextAction()).performTextInput("where")
        press("Check reply")
        press("Try again")
        compose.onNode(hasSetTextAction()).performTextInput("How can I get to the library?")
        press("Check reply")
        press("Next situation")
        compose.onNode(hasSetTextAction()).performTextInput("Turn right at the bank.")
        press("Check reply")
        press("See results")
        compose.onNodeWithText("1 of 2 matched on your first try without a hint.").assertExists()
    }
}

@RunWith(RobolectricTestRunner::class)
class JourneyTest : ComposeJourney() {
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
        press("Try a new situation")
        press("Show a hint")
        compose.onNode(hasSetTextAction()).performTextInput("Where?")
        press("Check reply")
        press("Try again")
        compose.onNode(hasSetTextAction()).performTextInput("How can I get to the museum?")
        press("Check reply")
        compose.onNodeWithText("Matched with practice").assertExists()
        press("Rate my recall")
        press("Good")
        compose.onNodeWithText("Saved · Next review: 1 day").assertExists()
        press("Home")
        compose.onNodeWithText("At the coffee shop").assertExists()
        compose.onNodeWithText("Me").performClick()
        compose.onNodeWithText("Reviews: 1").assertExists()
        compose.onNodeWithText("Correct responses: 3 of 3").assertExists()
    }
}

@RunWith(RobolectricTestRunner::class)
class ReadingJourneyTest : ComposeJourney() {
    @Test fun findEvidence() {
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Get started").fetchSemanticsNodes().isNotEmpty() }
        press("Get started")
        press("Reading · City signs")
        press("Show a hint")
        press("Visitor center:")
        press("Left")
        press("Check both")
        compose.onNodeWithText("Right answer. Check the line again.").assertExists()
        press("Try again")
        val pairs = listOf("Ferry tickets:" to "Left", "Ferry entrance:" to "One block",
            "Small coffee:" to "A small coffee", "To-go orders:" to "At the window",
            "Bus 3 to downtown:" to "Bus 3", "Bus 8 to the park: 9:40 AM" to "9:40 AM")
        pairs.forEachIndexed { index, (line, answer) ->
            press(line)
            compose.onNodeWithText(answer).performScrollTo().performClick()
            press("Check both")
            compose.onNodeWithText("Both match!").assertExists()
            press(if (index == pairs.lastIndex) "See results" else "Next question")
        }
        compose.onNodeWithText("5 of 6 tasks.", substring = true).assertExists()
        press("Done")
        compose.onNodeWithText("Getting around town").assertExists()
    }
}

@RunWith(RobolectricTestRunner::class)
class ListeningJourneyTest : ComposeJourney() {
    @Test fun transcriptAndRetry() {
        compose.waitUntil(15_000) { compose.onAllNodesWithText("Get started").fetchSemanticsNodes().isNotEmpty() }
        press("Get started")
        press("Listening · City life")
        press("Left")
        compose.onNodeWithText("Check answer").assertIsNotEnabled()
        press("Show transcript")
        press("Hide transcript")
        press("Check answer")
        compose.onNodeWithText("Listen again.").assertExists()
        press("Try again")
        val answers = listOf("Right", "Two blocks", "Small", "By the window", "Two stops from now", "8:50")
        answers.forEachIndexed { index, answer ->
            if (index > 0) press("Show transcript")
            compose.onNodeWithText(answer).performScrollTo().performClick()
            press("Check answer")
            compose.onNodeWithText("That’s right!").assertExists()
            press(if (index == answers.lastIndex) "See results" else "Next clip")
        }
        compose.onNodeWithText("0 of 6 correct", substring = true).assertExists()
        press("Done")
        compose.onNodeWithText("Getting around town").assertExists()
    }
}
