package liteds.components

import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.test.assertHeightIsAtLeast
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.assertIsOn
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasClickAction
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import liteds.tokens.LiteDarkColors
import liteds.tokens.LiteLightColors
import liteds.tokens.LitePlatform
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@RunWith(RobolectricTestRunner::class)
class LiteComponentsTest {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun aLabelIsPartOfItsControl() {
        var checked by mutableStateOf(false)
        var on by mutableStateOf(false)
        var picked by mutableStateOf(0)
        compose.setContent {
            LiteMaterialTheme {
                androidx.compose.foundation.layout.Column {
                    LiteCheckbox(checked, { checked = it }, "Email me updates")
                    LiteSwitch(on, { on = it }, "Wi-Fi")
                    LiteRadioGroup(listOf("Light", "Dark"), picked, { picked = it })
                }
            }
        }
        compose.onNodeWithText("Email me updates").assertHeightIsAtLeast(LitePlatform.SizeTarget).performClick().assertIsOn()
        compose.onNodeWithText("Wi-Fi").assertHeightIsAtLeast(LitePlatform.SizeTarget).performClick().assertIsOn()
        compose.onNodeWithText("Dark").performClick().assertIsSelected()
        assertTrue(checked && on)
        assertEquals(1, picked)
    }

    @Test
    fun aDisabledButtonDoesNothing() {
        var clicks = 0
        compose.setContent { LiteMaterialTheme { LiteButton({ clicks++ }, enabled = false) { Text("Save") } } }
        compose.onNodeWithText("Save").assertIsNotEnabled().performClick()
        assertEquals(0, clicks)
    }

    @Test
    fun theExposedMenuPicksAnOption() {
        var picked by mutableStateOf<Int?>(null)
        compose.setContent {
            LiteMaterialTheme { LiteExposedDropdownMenu(listOf("English", "Bahasa Indonesia"), picked, { picked = it }, "Language") }
        }
        compose.onNodeWithText("Language").performClick()
        compose.onNode(hasClickAction() and androidx.compose.ui.test.hasText("Bahasa Indonesia")).performClick()
        compose.waitForIdle()
        assertEquals(1, picked)
    }

    @Test
    fun badgesStopAtTheirMaximum() {
        assertEquals("99", badgeText(99, 99))
        assertEquals("99+", badgeText(100, 99))
    }

    @Test
    fun textIsReadableInLightAndDark() {
        for ((colors, dark) in listOf(LiteLightColors to false, LiteDarkColors to true)) {
            val scheme = liteColorScheme(colors, dark)
            val pairs = mapOf(
                "primary" to (scheme.onPrimary to scheme.primary),
                "primaryContainer" to (scheme.onPrimaryContainer to scheme.primaryContainer),
                "secondary" to (scheme.onSecondary to scheme.secondary),
                "secondaryContainer" to (scheme.onSecondaryContainer to scheme.secondaryContainer),
                "tertiary" to (scheme.onTertiary to scheme.tertiary),
                "tertiaryContainer" to (scheme.onTertiaryContainer to scheme.tertiaryContainer),
                "surface" to (scheme.onSurface to scheme.surface),
                "surfaceVariant" to (scheme.onSurfaceVariant to scheme.surfaceVariant),
                "inverseSurface" to (scheme.inverseOnSurface to scheme.inverseSurface),
                "error" to (scheme.onError to scheme.error),
                "errorContainer" to (scheme.onErrorContainer to scheme.errorContainer),
            )
            for ((name, pair) in pairs) {
                val ratio = contrast(pair.first, pair.second)
                assertTrue("$name in ${if (dark) "Dark" else "Light"} is $ratio", ratio >= 4.5f)
            }
        }
    }

    private fun contrast(a: Color, b: Color): Float {
        val (low, high) = listOf(a.luminance(), b.luminance()).sorted()
        return (high + 0.05f) / (low + 0.05f)
    }
}
