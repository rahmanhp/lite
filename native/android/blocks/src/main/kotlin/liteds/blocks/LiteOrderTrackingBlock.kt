package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteKeyValue
import liteds.components.LiteKeyValueList
import liteds.components.LiteTimeline
import liteds.components.LiteTimelineItem
import liteds.components.LiteTimelineState
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words and the example parcel of [LiteOrderTrackingBlock]. Replace them with your own. */
public data class LiteOrderTrackingContent(
    val bar: String = "Your parcel",
    val back: String = "Back",
    val title: String = "Arrives today, 14:00 to 15:00",
    val lead: String = "The driver is four stops away.",
    val route: String = "Way of the parcel",
    val steps: List<LiteTimelineItem> = listOf(
        LiteTimelineItem("Order placed", "Mon, 9:12", "We sent the receipt by email."),
        LiteTimelineItem("Packed", "Mon, 15:40", "Three items in one box."),
        LiteTimelineItem("With the driver", "Today, 8:05", "Left the center in Bandung.", LiteTimelineState.Current),
        LiteTimelineItem("At your door", "14:00 to 15:00", state = LiteTimelineState.Upcoming),
    ),
    val details: String = "Delivery",
    val facts: List<LiteKeyValue> = listOf(
        LiteKeyValue("Order number", "10482", copy = "10482"),
        LiteKeyValue("Address", "Jl. Melati 12, Bandung"),
        LiteKeyValue("Note for the driver", "Ring twice"),
        LiteKeyValue("Parcel", "1 box, 4.2 kg"),
    ),
    val change: String = "Not home? You can still change this until 13:00.",
    val neighbor: String = "Leave it with a neighbor",
    val otherDay: String = "Choose another day",
)

/**
 * Where a parcel is: the time first, then its way so far, and what people can still change.
 *
 * @param canChange shows the two ways to change the delivery.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteOrderTrackingBlock(
    onNeighbor: () -> Unit,
    onOtherDay: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    canChange: Boolean = true,
    content: LiteOrderTrackingContent = LiteOrderTrackingContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.bar) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Row(
                Modifier.fillMaxWidth().background(colors.primarySubtle, MaterialTheme.shapes.large).padding(LiteSpace.S4),
                Arrangement.spacedBy(LiteSpace.S4),
                Alignment.CenterVertically,
            ) {
                Box(Modifier.size(LiteSpace.S12).background(colors.primary, CircleShape), Alignment.Center) {
                    Icon(LiteBlockIcons.Package, contentDescription = null, tint = colors.primaryFg)
                }
                Column(Modifier.weight(1f)) {
                    Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                    Text(content.lead, color = colors.fgMuted)
                }
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Text(content.route, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                LiteTimeline(content.steps, Modifier.padding(top = LiteSpace.S3))
            }
            LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
                Text(content.details, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                LiteKeyValueList(content.facts, Modifier.padding(top = LiteSpace.S2))
            }
            if (canChange) {
                Column {
                    Text(content.change, Modifier.padding(bottom = LiteSpace.S2), color = colors.fgMuted)
                    LiteButton(onNeighbor, Modifier.fillMaxWidth(), LiteButtonVariant.Outlined) { Text(content.neighbor) }
                    LiteButton(onOtherDay, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.otherDay) }
                }
            }
        }
    }
}
