package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTab
import liteds.components.LiteTabRow
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A piece of work in [LiteUserProfileBlock]. */
public data class LiteWorkItem(val id: String, val title: String, val details: String)

/** The words of [LiteUserProfileBlock]. The defaults are an example: replace them with your own. */
public data class LiteUserProfileContent(
    val back: String = "Back",
    val name: String = "Ana Putri",
    val role: String = "Product designer at Lite Design",
    val about: String = "I design the parts of an app you never notice, and write about how they came to be.",
    val place: String = "Jakarta",
    val site: String = "ana.example.com",
    val joined: String = "Joined March 2025",
    val follow: String = "Follow",
    val following: String = "Following",
    val message: String = "Message",
    val numbers: List<Pair<String, String>> = listOf("Projects" to "24", "Followers" to "1,280", "Following" to "96"),
    val work: String = "Work",
    val more: String = "About",
    val items: List<LiteWorkItem> = listOf(
        LiteWorkItem("website", "Website redesign", "A calmer home page with one clear action."),
        LiteWorkItem("icons", "Icon set", "Forty icons drawn on one grid."),
    ),
    val skillsTitle: String = "Good at",
    val skills: List<String> = listOf("Interface design", "Writing", "Accessibility", "Prototyping"),
)

/** A public profile: who someone is, how to follow or reach them, and their work. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteUserProfileBlock(
    isFollowing: Boolean,
    onFollowingChange: (Boolean) -> Unit,
    onMessage: () -> Unit,
    onOpenSite: () -> Unit,
    onOpenWork: (id: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteUserProfileContent = LiteUserProfileContent(),
) {
    val colors = LiteTheme.colors
    var tab by rememberSaveable { mutableIntStateOf(0) }

    Scaffold(modifier = modifier, topBar = { BackBar("", content.back, onBack) }) { padding ->
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding)) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalAlignment = Alignment.CenterVertically) {
                    Initials(content.name, LiteSpace.S16)
                    Column {
                        Text(content.name, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                        Text(content.role, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                }
                Text(content.about)
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    IconText(LiteBlockIcons.Location, content.place)
                    IconText(LiteBlockIcons.Link, content.site, Modifier.clickable(role = Role.Button, onClick = onOpenSite), colors.link)
                    IconText(LiteBlockIcons.Calendar, content.joined)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S6)) {
                    content.numbers.forEach { (name, value) ->
                        Column(Modifier.semantics(mergeDescendants = true) {}) {
                            Text(value, style = MaterialTheme.typography.titleMedium)
                            Text(name, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteButton(
                        { onFollowingChange(!isFollowing) },
                        Modifier.weight(1f),
                        if (isFollowing) LiteButtonVariant.Tonal else LiteButtonVariant.Filled,
                    ) {
                        if (isFollowing) {
                            Icon(
                                LiteBlockIcons.Check,
                                contentDescription = null,
                                Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline),
                            )
                        }
                        Text(if (isFollowing) content.following else content.follow)
                    }
                    LiteButton(onMessage, Modifier.weight(1f), LiteButtonVariant.Outlined) { Text(content.message) }
                }
            }
            LiteTabRow(tab, Modifier.padding(top = LiteSpace.S4)) {
                listOf(content.work, content.more).forEachIndexed { i, name -> LiteTab(tab == i, { tab = i }, text = { Text(name) }) }
            }
            if (tab == 0) {
                content.items.forEach { item ->
                    LiteListItem({ Text(item.title) }, supporting = { Text(item.details) }, onClick = { onOpenWork(item.id) })
                }
            } else {
                Column(Modifier.padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    Text(content.skillsTitle, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        content.skills.forEach { Pill(it, colors.fg, colors.muted) }
                    }
                }
            }
        }
    }
}

@Composable
private fun IconText(icon: ImageVector, text: String, modifier: Modifier = Modifier, color: Color = LiteTheme.colors.fgMuted) {
    Row(modifier, Arrangement.spacedBy(LiteSpace.S1), Alignment.CenterVertically) {
        Icon(icon, contentDescription = null, Modifier.size(LitePlatform.IconInline), color)
        Text(text, color = color, style = MaterialTheme.typography.bodyMedium)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
    }
}

@Composable
private fun Pill(text: String, color: Color, container: Color) {
    Text(
        text,
        Modifier.background(container, CircleShape).padding(horizontal = LiteSpace.S2, vertical = 2.dp),
        color = color,
        style = MaterialTheme.typography.labelMedium,
    )
}
