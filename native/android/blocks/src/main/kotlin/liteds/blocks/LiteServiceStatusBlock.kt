package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteDataTone
import liteds.components.LiteIconButton
import liteds.components.LiteStatusIndicator
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** How a service works, in [LiteServiceStatusBlock]. */
public enum class LiteServiceState { Works, Slow, Down }

/** A service in [LiteServiceStatusBlock]. [days] has the days that were not good, counted back from today, which is 0. */
public data class LiteService(
    val name: String,
    val state: LiteServiceState,
    val uptime: String,
    val days: Map<Int, LiteServiceState> = emptyMap(),
)

/** The words of [LiteServiceStatusBlock]. The defaults are an example: replace them with your own. */
public data class LiteServiceStatusContent(
    val bar: String = "Status",
    val back: String = "Back",
    val title: String = "One service is slow",
    val lead: String = "Everything else works as it should. Checked one minute ago.",
    val follow: String = "Tell me when it is fixed",
    val following: String = "We will tell you",
    val works: String = "Works",
    val slow: String = "Slow",
    val down: String = "Down",
    val days: String = "Last 30 days",
    val today: String = "Today",
    val uptime: (String) -> String = { "$it up" },
    val summary: (slow: Int, down: Int) -> String = { slow, down -> "Last 30 days: $slow slow, $down with an outage" },
    val incident: String = "Uploads take longer than usual",
    val now: String = "Being fixed",
    /** A time with what happened, the newest first. */
    val updates: List<Pair<String, String>> = listOf(
        "10:42" to "We found the cause and are adding servers. Uploads are getting faster.",
        "10:15" to "Files over 50 MB can take several minutes. Nothing gets lost.",
        "10:02" to "We see slow uploads and are looking into it.",
    ),
    val services: List<LiteService> = listOf(
        LiteService("Website", LiteServiceState.Works, "100%"),
        LiteService("Sign-in", LiteServiceState.Works, "99.98%", mapOf(17 to LiteServiceState.Slow)),
        LiteService(
            "File uploads",
            LiteServiceState.Slow,
            "99.41%",
            mapOf(0 to LiteServiceState.Slow, 9 to LiteServiceState.Down, 10 to LiteServiceState.Slow),
        ),
        LiteService("Email", LiteServiceState.Works, "99.95%", mapOf(22 to LiteServiceState.Slow)),
    ),
)

/** Is it down, or is it me? The answer first, then the open problem with its updates, then every service. */
@Composable
public fun LiteServiceStatusBlock(
    isFollowing: Boolean,
    onFollowingChange: (Boolean) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteServiceStatusContent = LiteServiceStatusContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(modifier = modifier, topBar = { BackBar(content.bar, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(colors.warningSubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                    .padding(LiteSpace.S4),
            ) {
                Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                Text(content.lead, Modifier.padding(top = LiteSpace.S1, bottom = LiteSpace.S3))
                LiteButton(
                    { onFollowingChange(!isFollowing) },
                    Modifier.semantics { selected = isFollowing },
                    variant = LiteButtonVariant.Outlined,
                ) {
                    if (isFollowing) ButtonIcon(LiteBlockIcons.CheckCircle)
                    Text(if (isFollowing) content.following else content.follow)
                }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Pill(content.now, colors.warning, colors.warningSubtle)
                    Text(content.incident, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    content.updates.forEachIndexed { index, (time, text) ->
                        Row(Modifier.semantics(mergeDescendants = true) {}, Arrangement.spacedBy(LiteSpace.S3)) {
                            Text(time, Modifier.width(44.dp), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                            Text(text, color = if (index == 0) colors.fg else colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S6)) { content.services.forEach { ServiceRow(it, content) } }
            }
        }
    }
}

@Composable
private fun ServiceRow(service: LiteService, content: LiteServiceStatusContent) {
    val colors = LiteTheme.colors
    val color = { state: LiteServiceState ->
        when (state) {
            LiteServiceState.Works -> colors.success
            LiteServiceState.Slow -> colors.warning
            LiteServiceState.Down -> colors.danger
        }
    }
    Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(service.name, Modifier.weight(1f).semantics { heading() }, style = MaterialTheme.typography.titleSmall)
            when (service.state) {
                LiteServiceState.Works -> LiteStatusIndicator(content.works, tone = LiteDataTone.Green, small = true)
                LiteServiceState.Slow -> LiteStatusIndicator(content.slow, tone = LiteDataTone.Amber, pulse = true, small = true)
                LiteServiceState.Down -> LiteStatusIndicator(content.down, tone = LiteDataTone.Red, pulse = true, small = true)
            }
        }
        val count = { state: LiteServiceState -> service.days.values.count { it == state } }
        val summary = content.summary(count(LiteServiceState.Slow), count(LiteServiceState.Down))
        Row(Modifier.fillMaxWidth().height(LiteSpace.S8).clearAndSetSemantics { contentDescription = summary }, Arrangement.spacedBy(2.dp)) {
            for (day in 29 downTo 0) {
                val state = service.days[day] ?: LiteServiceState.Works
                Box(Modifier.weight(1f).fillMaxHeight().background(color(state), RoundedCornerShape(2.dp)))
            }
        }
        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
            listOf(content.days, content.uptime(service.uptime), content.today).forEach {
                Text(it, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

/** An icon in front of the text of a button. */
@Composable
private fun ButtonIcon(icon: ImageVector) {
    Icon(icon, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(18.dp))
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
