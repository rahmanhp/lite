package liteds.tokens

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ProvidableCompositionLocal
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.staticCompositionLocalOf

/** The colors of the closest [LiteTheme]; Light when there is none. */
public val LocalLiteColors: ProvidableCompositionLocal<LiteColors> = staticCompositionLocalOf { LiteLightColors }

/** Gives [content] the Lite colors, Light or Dark with the system unless [dark] is set. Read them with [LiteTheme.colors]. */
@Composable
public fun LiteTheme(
    dark: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    CompositionLocalProvider(LocalLiteColors provides if (dark) LiteDarkColors else LiteLightColors, content = content)
}

public object LiteTheme {
    /** The Lite colors of the current theme. */
    public val colors: LiteColors
        @Composable
        @ReadOnlyComposable
        get() = LocalLiteColors.current
}
