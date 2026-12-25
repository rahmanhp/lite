package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.components.LiteUsageMeter
import liteds.components.LiteUsagePart
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LitePlanUsageBlock]. The defaults are an example: replace them with your own. */
public data class LitePlanUsageContent(
    val title: String = "Plan and usage",
    val back: String = "Back",
    val plan: String = "Team",
    val current: String = "Your plan",
    val price: String = "$96 a month",
    val details: String = "8 people, $12 each. Next payment on 12 January 2027.",
    val change: String = "Change plan",
    val cancel: String = "Cancel plan",
    val usage: String = "Used this month",
    val usageNote: String = "The counts start again on 1 January.",
    val storage: String = "Storage",
    val storageParts: List<LiteUsagePart> = listOf(LiteUsagePart("Files", 148.0), LiteUsagePart("Backups", 64.0)),
    val storageLimit: Double = 500.0,
    val storageAmount: (Double) -> String = { "${NumberFormat.getInstance().format(it)} GB" },
    val seats: String = "People",
    val seatsUsed: Double = 8.0,
    val seatsLimit: Double = 10.0,
    val seatsNote: String = "Two more people fit in this plan.",
    val invite: String = "Invite",
    val exports: String = "Exports",
    val exportsUsed: Double = 100.0,
    val exportsLimit: Double = 100.0,
    val exportsNote: String = "Exports are used up until 1 January.",
    val more: String = "Get more",
    val next: String = "Business gives you more room",
    val nextText: String = "2 TB of storage, no limit on exports and single sign-on, for $18 per person.",
    val compare: String = "Compare plans",
)

/** The plan, its price and the next payment, with everything that has a limit under it. */
@Composable
public fun LitePlanUsageBlock(
    onChangePlan: () -> Unit,
    onCancelPlan: () -> Unit,
    onInvite: () -> Unit,
    onMoreExports: () -> Unit,
    onCompare: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LitePlanUsageContent = LitePlanUsageContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
        ) {
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                    Text(content.plan, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineSmall)
                    Pill(content.current, colors.link, colors.primarySubtle)
                }
                Text(content.price, Modifier.padding(top = LiteSpace.S1), style = MaterialTheme.typography.titleMedium)
                Text(content.details, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                Row(Modifier.padding(top = LiteSpace.S3), Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteButton(onChangePlan, variant = LiteButtonVariant.Tonal) { Text(content.change) }
                    LiteButton(onCancelPlan, variant = LiteButtonVariant.Text) { Text(content.cancel) }
                }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S6)) {
                    Column {
                        Text(content.usage, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                        Text(content.usageNote, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    }
                    LiteUsageMeter(
                        content.storage,
                        content.storageParts.sumOf { it.value },
                        content.storageLimit,
                        parts = content.storageParts,
                        format = content.storageAmount,
                    )
                    LiteUsageMeter(content.seats, content.seatsUsed, content.seatsLimit, note = content.seatsNote) {
                        LiteButton(onInvite, variant = LiteButtonVariant.Outlined) { Text(content.invite) }
                    }
                    LiteUsageMeter(content.exports, content.exportsUsed, content.exportsLimit, note = content.exportsNote) {
                        LiteButton(onMoreExports, variant = LiteButtonVariant.Outlined) { Text(content.more) }
                    }
                }
            }
            Column(
                Modifier
                    .fillMaxWidth()
                    .background(colors.primarySubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                    .padding(LiteSpace.S4),
            ) {
                Text(content.next, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                Text(content.nextText, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                LiteButton(onCompare, Modifier.padding(top = LiteSpace.S3)) { Text(content.compare) }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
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
