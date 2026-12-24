package liteds.components

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.TextUnit
import liteds.tokens.LiteColors
import liteds.tokens.LiteDarkColors
import liteds.tokens.LiteLightColors
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteTheme

/**
 * Wrap the app in this once. It gives the Lite components their colors, shapes and type, and does the same for every
 * Material 3 component you use next to them. Follows the system's Light and Dark unless [dark] is set.
 *
 * @param fontFamily the font of all text, such as Lite Sans; the system font when left out.
 */
@Composable
public fun LiteMaterialTheme(
    dark: Boolean = isSystemInDarkTheme(),
    fontFamily: FontFamily? = null,
    content: @Composable () -> Unit,
) {
    val colorScheme = remember(dark) { liteColorScheme(if (dark) LiteDarkColors else LiteLightColors, dark) }
    val typography = remember(fontFamily) { liteTypography(fontFamily) }
    LiteTheme(dark) {
        MaterialTheme(colorScheme = colorScheme, shapes = LiteShapes, typography = typography, content = content)
    }
}

/** The Lite [colors] as a Material 3 color scheme. [LiteMaterialTheme] uses it; call it only to build your own theme. */
public fun liteColorScheme(colors: LiteColors, dark: Boolean): ColorScheme {
    val base = if (dark) darkColorScheme() else lightColorScheme()
    return base.copy(
        primary = colors.primary,
        onPrimary = colors.primaryFg,
        primaryContainer = colors.primarySubtle,
        onPrimaryContainer = colors.link,
        inversePrimary = colors.primarySubtle,
        secondary = colors.fgMuted,
        onSecondary = colors.bg,
        secondaryContainer = colors.primarySubtle,
        onSecondaryContainer = colors.link,
        tertiary = colors.info,
        onTertiary = colors.bg,
        tertiaryContainer = colors.infoSubtle,
        onTertiaryContainer = colors.info,
        background = colors.bg,
        onBackground = colors.fg,
        surface = colors.bg,
        onSurface = colors.fg,
        surfaceVariant = colors.muted,
        onSurfaceVariant = colors.fgMuted,
        // Material tints raised surfaces with this color; the surface's own color means no tint.
        surfaceTint = colors.bg,
        inverseSurface = colors.inverse,
        inverseOnSurface = colors.bg,
        error = colors.danger,
        onError = colors.bg,
        errorContainer = colors.dangerSubtle,
        onErrorContainer = colors.danger,
        outline = colors.lineStrong,
        outlineVariant = colors.line,
        scrim = colors.materialScrim.copy(alpha = 1f),
        surfaceBright = colors.bg,
        surfaceDim = colors.muted,
        surfaceContainer = colors.surface,
        surfaceContainerHigh = colors.surface,
        surfaceContainerHighest = colors.muted,
        surfaceContainerLow = colors.surface,
        surfaceContainerLowest = colors.bg,
    )
}

/** The Lite corners as Material 3 shapes. */
public val LiteShapes: Shapes = Shapes(
    extraSmall = RoundedCornerShape(LiteRadius.Sm),
    small = RoundedCornerShape(LiteRadius.Md),
    medium = RoundedCornerShape(LitePlatform.RadiusCard),
    large = RoundedCornerShape(LiteRadius.Xl),
    extraLarge = RoundedCornerShape(LitePlatform.RadiusSheet),
)

/** Material 3 type at the Lite sizes for Android. */
internal fun liteTypography(fontFamily: FontFamily?): Typography {
    val base = Typography()
    fun TextStyle.lite(size: TextUnit = fontSize) =
        copy(fontSize = size, fontFamily = fontFamily ?: this.fontFamily)
    return Typography(
        displayLarge = base.displayLarge.lite(),
        displayMedium = base.displayMedium.lite(),
        displaySmall = base.displaySmall.lite(LitePlatform.TypeDisplay),
        headlineLarge = base.headlineLarge.lite(),
        headlineMedium = base.headlineMedium.lite(LitePlatform.TypeH1),
        headlineSmall = base.headlineSmall.lite(LitePlatform.TypeH2),
        titleLarge = base.titleLarge.lite(),
        titleMedium = base.titleMedium.lite(LitePlatform.TypeBody),
        titleSmall = base.titleSmall.lite(LitePlatform.TypeBodySm),
        bodyLarge = base.bodyLarge.lite(LitePlatform.TypeBody),
        bodyMedium = base.bodyMedium.lite(LitePlatform.TypeBodySm),
        bodySmall = base.bodySmall.lite(LitePlatform.TypeCaption),
        labelLarge = base.labelLarge.lite(LitePlatform.TypeBodySm),
        labelMedium = base.labelMedium.lite(LitePlatform.TypeCaption),
        labelSmall = base.labelSmall.lite(),
    )
}
