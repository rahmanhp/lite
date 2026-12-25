package liteds.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.unit.dp
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters

/** Draws the effects in Light and Dark to build/gallery, to look at. Effects without an end are drawn a moment after they start. */
@RunWith(ParameterizedRobolectricTestRunner::class)
class EffectGalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    private fun draw(name: String, content: @Composable ColumnScope.() -> Unit) = compose.drawToGallery("effect-$name", dark) { OnBackground { content() } }

    /** Text takes the color of what it is on, as in an app with a Surface or a Scaffold. */
    @Composable
    private fun OnBackground(content: @Composable () -> Unit) = CompositionLocalProvider(LocalContentColor provides LiteTheme.colors.fg, content)

    /** One moment while everything moves. */
    private fun drawMoving(name: String, milliseconds: Long = 900, content: @Composable ColumnScope.() -> Unit) {
        compose.mainClock.autoAdvance = false
        compose.drawToGallery("effect-$name", dark, null, { OnBackground { content() } }) { compose.mainClock.advanceTimeBy(milliseconds) }
    }

    @Composable
    private fun Chip(text: String, modifier: Modifier = Modifier) {
        Box(modifier.clip(CircleShape).background(LiteTheme.colors.bg).border(1.dp, LiteTheme.colors.line, CircleShape).padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2)) { Body(text) }
    }

    @Composable
    private fun Texts() {
        LiteTextReveal("Good design is quiet. It helps, and then it gets out of the way.", style = MaterialTheme.typography.headlineSmall)
        LiteTextReveal("Every page starts empty. Then come the words, a little space, one color.", progress = { 0.5f })
        LiteTextShimmer("Thinking about it", style = MaterialTheme.typography.titleLarge)
        LiteTextScramble("Doors open at 9:00", style = MaterialTheme.typography.titleLarge)
        LiteTextMorph("Saving", style = MaterialTheme.typography.titleLarge)
        LiteTypewriter(listOf("websites.", "web apps."), style = MaterialTheme.typography.titleLarge)
        for (tone in LiteGradientTone.entries) LiteGradientText("Design that feels light", tone = tone, style = MaterialTheme.typography.headlineMedium)
    }

    @Test
    fun text() = draw("text") { Texts() }

    @Test
    fun textMoving() = drawMoving("text-moving", 400) { Texts() }

    @Test
    fun rows() = drawMoving("rows") {
        LiteMarquee(Modifier.fillMaxWidth(), durationMillis = 10_000) { for (name in listOf("Studio Kita", "Kopi Pagi", "Langit Labs", "Rumah Buku", "Palma", "Toko Senja")) Chip(name) }
        LiteAnimatedList(listOf("New order", "Payment received", "New review", "Order sent"), { it }, intervalMillis = 300) {
            ChatCard { Body(it, Modifier.padding(LiteSpace.S3)) }
        }
        LiteBlurFade { ChatCard { Body("Pick the parts you need.", Modifier.padding(LiteSpace.S4)) } }
        LiteAnimatedBeam(
            listOf(
                LiteBeam("files", "hub", 24.dp), LiteBeam("messages", "hub", durationMillis = 2000), LiteBeam("calendar", "hub", (-24).dp, reverse = true), LiteBeam("hub", "you"),
            ),
            Modifier.fillMaxWidth(),
        ) {
            Row(Modifier.fillMaxWidth(), Arrangement.SpaceBetween, Alignment.CenterVertically) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                    Chip("Files", Modifier.beamEnd("files"))
                    Chip("Messages", Modifier.beamEnd("messages"))
                    Chip("Calendar", Modifier.beamEnd("calendar"))
                }
                Chip("Lite", Modifier.beamEnd("hub"))
                Chip("You", Modifier.beamEnd("you"))
            }
        }
        Box(Modifier.fillMaxWidth().liteBorderBeam()) { ChatCard { Body("For teams that ship every week.", Modifier.padding(LiteSpace.S5)) } }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            LiteShimmerButton({}) { Text("Start for free") }
            LiteShimmerButton({}, Modifier.weight(1f)) { Text("Upgrade") }
        }
    }

    @Test
    fun orbit() = drawMoving("orbit") {
        LiteOrbitingCircles(center = { Chip("Lite") }) {
            Ring(radius = 0.24f) { listOf("Colors", "Type").forEach { Chip(it) } }
            Ring(radius = 0.42f, reverse = true) { listOf("Code", "Pictures", "Icons", "Motion").forEach { Chip(it) } }
        }
        LiteGlobe(
            "Offices in Jakarta, Tokyo and Berlin", Modifier.size(320.dp),
            listOf(Jakarta, Tokyo, Berlin), listOf(LiteGlobeArc(Jakarta, Tokyo), LiteGlobeArc(Jakarta, Berlin)),
        )
    }

    @Composable
    private fun Stage(background: @Composable (Modifier) -> Unit) {
        Box(Modifier.fillMaxWidth().height(140.dp).clip(RoundedCornerShape(12.dp)).border(1.dp, LiteTheme.colors.line, RoundedCornerShape(12.dp)), Alignment.Center) {
            background(Modifier.matchParentSize())
            Title("A quiet background")
        }
    }

    @Test
    fun backgrounds() = drawMoving("backgrounds", 1300) {
        Stage { LiteDotPattern(it, shines = true) }
        Stage { LiteGridPattern(it, squares = listOf(LiteGridSquare(2, 1), LiteGridSquare(5, 2)), pulses = true) }
        Stage { LiteGridPattern(it, dashed = true, fade = LiteFade.Bottom) }
        Stage { LiteParticles(it) }
        Box(Modifier.fillMaxWidth().height(180.dp).liteProgressiveBlur()) {
            Column { for (city in listOf("Bandung", "Bogor", "Denpasar", "Jakarta", "Makassar", "Malang", "Medan")) Body(city) }
        }
    }

    @Test
    fun confetti() = drawMoving("confetti", 700) {
        val state = rememberLiteConfettiState()
        LaunchedEffect(Unit) { state.fire() }
        Box(Modifier.fillMaxSize()) { LiteConfetti(state, Modifier.matchParentSize()) }
    }

    @Test
    fun landing() = draw("landing") {
        LiteBentoGrid(rowHeight = 180.dp) {
            LiteBentoCard("Light and dark", description = "Both themes come from the same tokens.") { LiteDotPattern(Modifier.matchParentSize()) }
            LiteBentoCard("Works with a keyboard", description = "Every control, in the order you expect.", icon = ChatIcons.Sparkle, onClick = {})
        }
        val ayu = LitePerson("a", "Ayu Pratama", "Designer, Studio Kita")
        LiteTestimonialCard("We changed one color and every page followed.", ayu, rating = 5)
        LiteTestimonialCard("Our shop looks like it was made by a team of ten. We are two.", ayu, size = LiteTestimonialSize.Large)
    }

    private companion object {
        val Jakarta = LiteGlobePlace(-6.2f, 106.8f)
        val Tokyo = LiteGlobePlace(35.7f, 139.7f)
        val Berlin = LiteGlobePlace(52.5f, 13.4f)

        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
