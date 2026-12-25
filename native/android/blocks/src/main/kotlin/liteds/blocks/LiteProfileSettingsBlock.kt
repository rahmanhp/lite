package liteds.blocks

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteExposedDropdownMenu
import liteds.components.LiteIconButton
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** What other people see of someone, in [LiteProfileSettingsBlock]. */
public data class LiteProfile(val name: String, val role: String, val about: String, val timeZone: String)

/** The words of [LiteProfileSettingsBlock]. The defaults are an example: replace them with your own. */
public data class LiteProfileSettingsContent(
    val title: String = "Profile",
    val back: String = "Back",
    val lead: String = "This is what other people in your workspace see.",
    val changePhoto: String = "Change photo",
    val photoHint: String = "JPG or PNG, at least 200 by 200 pixels.",
    val name: String = "Name",
    val role: String = "Role",
    val about: String = "About",
    val aboutLeft: (characters: Int) -> String = { "$it characters left" },
    val timeZone: String = "Time zone",
    val timeZones: List<String> = listOf("Jakarta (GMT+7)", "Singapore (GMT+8)", "London (GMT+0)"),
    val unsaved: String = "You have unsaved changes.",
    val discard: String = "Discard",
    val save: String = "Save",
)

private const val ABOUT_LENGTH = 160

/**
 * Photo, name, role and time zone, with a save bar that appears only when something changed.
 *
 * @param profile what is saved now. Pass the new one after [onSave] and the bar goes away.
 */
@Composable
public fun LiteProfileSettingsBlock(
    profile: LiteProfile,
    onSave: (LiteProfile) -> Unit,
    onChangePhoto: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteProfileSettingsContent = LiteProfileSettingsContent(),
) {
    var name by rememberSaveable(profile) { mutableStateOf(profile.name) }
    var role by rememberSaveable(profile) { mutableStateOf(profile.role) }
    var about by rememberSaveable(profile) { mutableStateOf(profile.about) }
    var timeZone by rememberSaveable(profile) { mutableStateOf(profile.timeZone) }
    val draft = LiteProfile(name, role, about, timeZone)

    Scaffold(
        modifier = modifier,
        topBar = { BackBar(content.title, content.back, onBack) },
        bottomBar = {
            AnimatedVisibility(draft != profile) {
                Surface(color = LiteTheme.colors.surface) {
                    Row(
                        Modifier.fillMaxWidth().navigationBarsPadding().imePadding().padding(LiteSpace.S4, LiteSpace.S2),
                        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text(
                            content.unsaved,
                            Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
                            color = LiteTheme.colors.fgMuted,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                        LiteButton(
                            {
                                name = profile.name
                                role = profile.role
                                about = profile.about
                                timeZone = profile.timeZone
                            },
                            variant = LiteButtonVariant.Text,
                        ) { Text(content.discard) }
                        LiteButton({ onSave(draft) }, enabled = name.isNotBlank()) { Text(content.save) }
                    }
                }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.lead, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(LiteSpace.S16).background(LiteTheme.colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
                    Text(profile.name.take(1), color = LiteTheme.colors.link, style = MaterialTheme.typography.headlineSmall)
                }
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                    LiteButton(onChangePhoto, variant = LiteButtonVariant.Outlined) { Text(content.changePhoto) }
                    Text(content.photoHint, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                }
            }
            LiteTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(content.name) }, singleLine = true)
            LiteTextField(role, { role = it }, Modifier.fillMaxWidth(), label = { Text(content.role) }, singleLine = true)
            LiteTextField(
                about,
                { about = it.take(ABOUT_LENGTH) },
                Modifier.fillMaxWidth(),
                label = { Text(content.about) },
                supportingText = { Text(content.aboutLeft(ABOUT_LENGTH - about.length)) },
                minLines = 3,
            )
            LiteExposedDropdownMenu(
                content.timeZones,
                content.timeZones.indexOf(timeZone).takeIf { it >= 0 },
                { timeZone = content.timeZones[it] },
                content.timeZone,
                Modifier.fillMaxWidth(),
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}
