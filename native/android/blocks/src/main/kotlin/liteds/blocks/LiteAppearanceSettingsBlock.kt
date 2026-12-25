package liteds.blocks

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSwitch
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteBorder
import liteds.tokens.LiteColors
import liteds.tokens.LiteDarkColors
import liteds.tokens.LiteLightColors
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The themes people can choose in [LiteAppearanceSettingsBlock]. */
public enum class LiteThemeChoice { System, Light, Dark }

/** The words of [LiteAppearanceSettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteAppearanceSettingsContent(
    val title: String = "Appearance",
    val back: String = "Back",
    val theme: String = "Theme",
    val system: String = "System",
    val light: String = "Light",
    val dark: String = "Dark",
    val compact: String = "Compact lists",
    val compactDetails: String = "Fit more rows on the screen.",
    val preview: String = "Preview",
    val rows: List<Pair<String, String>> = listOf("Website redesign" to "Due 12 January", "Mobile app" to "Due 3 February"),
)

/**
 * Theme and density, with a preview that follows each choice. The size of the text stays with the system: people set it once for
 * all their apps.
 */
@Composable
public fun LiteAppearanceSettingsBlock(
    theme: LiteThemeChoice,
    onThemeChange: (LiteThemeChoice) -> Unit,
    compact: Boolean,
    onCompactChange: (Boolean) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteAppearanceSettingsContent = LiteAppearanceSettingsContent(),
) {
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            GroupTitle(content.theme)
            Row(
                Modifier.padding(LiteSpace.S4, LiteSpace.S2).selectableGroup(),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
            ) {
                ThemeCard(content.system, LiteThemeChoice.System, theme, onThemeChange, Modifier.weight(1f))
                ThemeCard(content.light, LiteThemeChoice.Light, theme, onThemeChange, Modifier.weight(1f))
                ThemeCard(content.dark, LiteThemeChoice.Dark, theme, onThemeChange, Modifier.weight(1f))
            }
            SwitchRow(content.compact, compact, onCompactChange, content.compactDetails)
            LiteCard(
                Modifier.padding(LiteSpace.S4).fillMaxWidth(),
                LiteCardVariant.Outlined,
                contentPadding = PaddingValues(LiteSpace.S4, LiteSpace.S3),
            ) {
                Text(content.preview, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.labelMedium)
                val space by animateDpAsState(if (compact) LiteSpace.S1 else LiteSpace.S3, label = "density")
                content.rows.forEach { (name, details) ->
                    Row(Modifier.fillMaxWidth().padding(vertical = space), Arrangement.SpaceBetween) {
                        Text(name)
                        Text(details, color = LiteTheme.colors.fgMuted)
                    }
                }
            }
        }
    }
}

@Composable
private fun ThemeCard(
    name: String,
    choice: LiteThemeChoice,
    selected: LiteThemeChoice,
    onSelect: (LiteThemeChoice) -> Unit,
    modifier: Modifier,
) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    val isSelected = choice == selected
    Column(
        modifier
            .clip(shape)
            .selectable(isSelected, role = Role.RadioButton) { onSelect(choice) }
            .border(if (isSelected) LiteBorder.Strong else LiteBorder.Default, if (isSelected) colors.primary else colors.line, shape)
            .padding(LiteSpace.S2),
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Row(Modifier.height(72.dp).clip(RoundedCornerShape(LiteRadius.Md)).border(LiteBorder.Default, colors.line, RoundedCornerShape(LiteRadius.Md))) {
            if (choice != LiteThemeChoice.Dark) ThemePicture(LiteLightColors, Modifier.weight(1f))
            if (choice != LiteThemeChoice.Light) ThemePicture(LiteDarkColors, Modifier.weight(1f))
        }
        Text(name, style = MaterialTheme.typography.labelLarge)
    }
}

/** A small screen in the colors of one theme. */
@Composable
private fun ThemePicture(colors: LiteColors, modifier: Modifier) {
    Column(modifier.fillMaxHeight().background(colors.bg).padding(LiteSpace.S2), Arrangement.spacedBy(LiteSpace.S1)) {
        Box(Modifier.fillMaxWidth(0.6f).height(6.dp).background(colors.fg, CircleShape))
        Box(Modifier.fillMaxWidth().height(6.dp).background(colors.lineStrong, CircleShape))
        Spacer(Modifier.weight(1f))
        Box(Modifier.fillMaxWidth(0.5f).height(LiteSpace.S3).background(colors.primary, RoundedCornerShape(LiteRadius.Sm)))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun GroupTitle(text: String) {
    Text(
        text,
        Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2).semantics { heading() },
        color = LiteTheme.colors.link,
        style = MaterialTheme.typography.titleSmall,
    )
}

/** The whole row is the switch, so it is easy to hit and TalkBack reads it once. */
@Composable
private fun SwitchRow(title: String, checked: Boolean, onCheckedChange: (Boolean) -> Unit, details: String) {
    LiteListItem(
        { Text(title) },
        Modifier.toggleable(checked, role = Role.Switch, onValueChange = onCheckedChange),
        supporting = { Text(details) },
        trailing = { LiteSwitch(checked, onCheckedChange = null, showCheck = true) },
    )
}
