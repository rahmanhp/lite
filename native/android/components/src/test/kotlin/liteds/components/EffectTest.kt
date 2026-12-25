package liteds.components

import android.provider.Settings
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.requiredWidth
import androidx.compose.foundation.layout.size
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertHasClickAction
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.unit.dp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment

@RunWith(RobolectricTestRunner::class)
class EffectTest {
    @get:Rule
    val compose = createComposeRule()

    private fun show(content: @Composable () -> Unit) = compose.setContent { LiteMaterialTheme { Column { content() } } }

    private fun calm() {
        Settings.Global.putFloat(RuntimeEnvironment.getApplication().contentResolver, Settings.Global.ANIMATOR_DURATION_SCALE, 0f)
    }

    @Test
    fun textEffectsAreReadAsPlainText() {
        show {
            LiteTextReveal("One two")
            LiteTextShimmer("Thinking")
            LiteTextScramble("Jakarta")
            LiteTextMorph("Saving")
            LiteGradientText("Light")
            LiteTypewriter(listOf("websites", "web apps"))
        }
        for (text in listOf("One two", "Thinking", "Jakarta", "Saving", "Light")) compose.onNodeWithText(text).assertExists()
        compose.onNodeWithContentDescription("websites, web apps").assertExists()
    }

    @Test
    fun marqueeStopsAndIsReadOnce() {
        show { LiteMarquee { Text("Palma") } }
        compose.onAllNodesWithText("Palma").assertCountEquals(1)
        compose.onNodeWithContentDescription("Pause the moving row").performClick()
        compose.onNodeWithContentDescription("Play the moving row").assertExists()
    }

    @Test
    fun marqueeScrollsByHandWithoutAnimations() {
        calm()
        show { LiteMarquee { Text("Palma") } }
        compose.onNodeWithText("Palma").assertIsDisplayed()
        compose.onNodeWithContentDescription("Pause the moving row").assertDoesNotExist()
    }

    @Test
    fun listShowsItemsOneByOne() {
        compose.mainClock.autoAdvance = false
        show { LiteAnimatedList(listOf("a", "b"), { it }, intervalMillis = 1000) { Text(it) } }
        compose.mainClock.advanceTimeBy(500)
        compose.onNodeWithText("a").assertExists()
        compose.onNodeWithText("b").assertDoesNotExist()
        compose.mainClock.advanceTimeBy(1500)
        compose.onNodeWithText("b").assertExists()
    }

    @Test
    fun listTakesNewItems() {
        var items by mutableStateOf(listOf("a"))
        show { LiteAnimatedList(items, { it }) { Text(it) } }
        items = items + "b"
        compose.waitForIdle()
        assertTrue(compose.onNodeWithText("b").getUnclippedBoundsInRoot().top < compose.onNodeWithText("a").getUnclippedBoundsInRoot().top)
    }

    @Test
    fun listAndConfettiAreCalmWithoutAnimations() {
        calm()
        lateinit var state: LiteConfettiState
        show {
            LiteAnimatedList(listOf("a", "b"), { it }, intervalMillis = 1000) { Text(it) }
            state = rememberLiteConfettiState()
            Box(Modifier.size(100.dp)) { LiteConfetti(state, Modifier.matchParentSize()) }
        }
        compose.onNodeWithText("b").assertIsDisplayed()
        state.fire()
        assertTrue(state.bursts.isEmpty())
    }

    @Test
    fun confettiEnds() {
        compose.mainClock.autoAdvance = false
        lateinit var state: LiteConfettiState
        show {
            state = rememberLiteConfettiState()
            LiteConfetti(state, Modifier.size(100.dp))
        }
        compose.runOnUiThread { state.fire(count = 3) }
        compose.waitForIdle()
        compose.mainClock.advanceTimeBy(500)
        assertFalse(state.bursts.isEmpty())
        compose.mainClock.advanceTimeBy(3000)
        assertTrue(state.bursts.isEmpty())
    }

    @Test
    fun bentoFillsTheHoles() {
        show {
            Box(Modifier.requiredWidth(800.dp)) {
                LiteBentoGrid(spacing = 0.dp, rowHeight = 200.dp) {
                    LiteBentoCard("Large", columns = 2, rows = 2)
                    LiteBentoCard("Wide", columns = 3)
                    LiteBentoCard("Small", onClick = {})
                }
            }
        }
        val large = compose.onNodeWithText("Large").getUnclippedBoundsInRoot()
        val wide = compose.onNodeWithText("Wide").getUnclippedBoundsInRoot()
        val small = compose.onNodeWithText("Small").getUnclippedBoundsInRoot()
        assertTrue(small.left > large.left && small.top < large.top)
        assertTrue(wide.top > large.top)
        compose.onNodeWithText("Small").assertHasClickAction()
    }

    @Test
    fun typewriterTypes() {
        compose.mainClock.autoAdvance = false
        show { LiteTypewriter(listOf("ab", "c"), letterMillis = 100, pauseMillis = 1000) }
        fun length() = compose.onNodeWithContentDescription("ab, c").getUnclippedBoundsInRoot().let { it.right - it.left }
        val empty = length()
        compose.mainClock.advanceTimeBy(600)
        assertTrue(length() > empty)
    }

    @Test
    fun globeSaysWhatItShows() {
        show { LiteGlobe("Our offices", places = listOf(LiteGlobePlace(-6.2f, 106.8f))) }
        compose.onNodeWithContentDescription("Our offices").assertExists()
    }

    @Test
    fun landIsWherePeopleKnowIt() {
        fun at(latitude: Double, longitude: Double) = Land.at(((90 - latitude) / 2.5).toInt(), ((longitude + 180) / 2.5).toInt())
        assertTrue(at(50.0, 100.0)) // Mongolia
        assertTrue(at(-10.0, -55.0)) // Brazil
        assertFalse(at(0.0, -150.0)) // Pacific Ocean
        assertFalse(at(-30.0, 80.0)) // Indian Ocean
    }

    @Test
    fun testimonialSaysTheRating() {
        show { LiteTestimonialCard("Calm pages.", LitePerson("d", "Dewi Anggraini", "Editor"), rating = 4) }
        compose.onNodeWithText("Calm pages.").assertExists()
        compose.onNodeWithContentDescription("4 out of 5", substring = true).assertExists()
        assertEquals(1, compose.onAllNodesWithText("Dewi Anggraini").fetchSemanticsNodes().size)
    }
}
