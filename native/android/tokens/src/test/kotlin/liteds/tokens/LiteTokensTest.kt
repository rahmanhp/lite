package liteds.tokens

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import org.junit.Assert.assertEquals
import org.junit.Test

class LiteTokensTest {
    @Test
    fun colorsHaveLightAndDark() {
        assertEquals(Color(0xFF1955FF), LitePrimitives.Blue600)
        assertEquals(Color(0xFFFFFFFF), LiteLightColors.bg)
        assertEquals(Color(0xFF0A0A0A), LiteDarkColors.bg)
        assertEquals(0.6f, LiteDarkColors.materialScrim.alpha, 0.01f)
    }

    @Test
    fun valuesAreForAndroid() {
        assertEquals(16.dp, LiteSpace.S4)
        assertEquals(48.dp, LitePlatform.SizeTarget)
        assertEquals(16.sp, LitePlatform.TypeBody)
    }

    @Test
    fun springsHaveDampingAndStiffness() {
        assertEquals(1f, LiteSpring.SnappyDampingRatio, 0f)
        assertEquals(438.6f, LiteSpring.SnappyStiffness, 0f)
        assertEquals(0.85f, LiteSpring.GentleDampingRatio, 0f)
        assertEquals(1500, LitePlatform.MotionLoop)
    }
}
