package liteds.blocks

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteKeyValue
import liteds.components.LiteKeyValueList
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Where an order is. */
public enum class LitePurchaseState { OnTheWay, Delivered, SentBack }

/** What people can do with an order. */
public enum class LitePurchaseAction { Track, BuyAgain, SendBack, Invoice }

/** One order in [LiteOrdersBlock]. [items] are the products with what they cost. */
public data class LitePurchase(
    val number: String,
    val state: LitePurchaseState,
    val headline: String,
    val placed: String,
    val total: String,
    val paid: String,
    val address: String,
    val items: List<Pair<String, String>>,
)

/** The words of [LiteOrdersBlock]. The defaults are an example: replace them with your own. */
public data class LiteOrdersContent(
    val title: String = "Your orders",
    val back: String = "Back",
    val all: String = "All",
    val onTheWay: String = "On the way",
    val delivered: String = "Delivered",
    val sentBack: String = "Sent back",
    val number: (String) -> String = { "Order $it" },
    val orderNumber: String = "Order number",
    val placed: String = "Placed",
    val paid: String = "Paid with",
    val to: String = "Sent to",
    val track: String = "Track",
    val again: String = "Buy again",
    val sendBack: String = "Send back",
    val invoice: String = "Invoice",
    val nothing: String = "No orders here.",
    val orders: List<LitePurchase> = listOf(
        LitePurchase(
            "10482", LitePurchaseState.OnTheWay, "Arrives Tuesday", "24 December 2026", "$148.00", "Visa ending in 4242",
            "Jl. Melati 12, Bandung", listOf("Desk lamp" to "2 × $39.00", "Wool rug, small" to "$70.00"),
        ),
        LitePurchase(
            "10391", LitePurchaseState.Delivered, "Delivered on 11 December", "8 December 2026", "$120.00", "Bank transfer",
            "Jl. Melati 12, Bandung", listOf("Oak shelf" to "$120.00"),
        ),
        LitePurchase(
            "10117", LitePurchaseState.SentBack, "Money sent on 25 November", "14 November 2026", "$89.00", "Visa ending in 4242",
            "Pick-up point, Dago", listOf("Floor lamp" to "$89.00"),
        ),
    ),
)

/** Everything someone bought. Each order says where it is, and opens to its products and the next step. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteOrdersBlock(
    onAction: (orderNumber: String, action: LitePurchaseAction) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteOrdersContent = LiteOrdersContent(),
) {
    var filter by rememberSaveable { mutableIntStateOf(0) }
    var open by rememberSaveable { mutableStateOf(content.orders.firstOrNull()?.number) }
    val shown = content.orders.filter { filter == 0 || it.state == if (filter == 1) LitePurchaseState.OnTheWay else LitePurchaseState.Delivered }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            LiteSegmentedButtons(listOf(content.all, content.onTheWay, content.delivered), filter, { filter = it }, Modifier.fillMaxWidth())
            if (shown.isEmpty()) {
                Text(
                    content.nothing,
                    Modifier.fillMaxWidth().padding(vertical = LiteSpace.S10).semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.fgMuted,
                    textAlign = TextAlign.Center,
                )
            }
            shown.forEach { order ->
                key(order.number) {
                    OrderCard(order, content, open == order.number, { open = if (open == order.number) null else order.number }) {
                        onAction(order.number, it)
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun OrderCard(order: LitePurchase, content: LiteOrdersContent, isOpen: Boolean, onOpen: () -> Unit, onAction: (LitePurchaseAction) -> Unit) {
    val colors = LiteTheme.colors
    LiteCard(Modifier.fillMaxWidth(), LiteCardVariant.Outlined, contentPadding = PaddingValues(0.dp)) {
        Row(
            Modifier.toggleable(isOpen, role = Role.Button) { onOpen() }.padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S3),
            Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f)) {
                Text(order.headline, style = MaterialTheme.typography.titleMedium)
                Text("${content.number(order.number)} · ${order.total}", color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            }
            when (order.state) {
                LitePurchaseState.OnTheWay -> Pill(content.onTheWay, colors.link, colors.primarySubtle)
                LitePurchaseState.Delivered -> Pill(content.delivered, colors.success, colors.successSubtle)
                LitePurchaseState.SentBack -> Pill(content.sentBack, colors.fgMuted, colors.muted)
            }
            Icon(if (isOpen) LiteBlockIcons.ChevronUp else LiteBlockIcons.ChevronDown, contentDescription = null, tint = colors.fgMuted)
        }
        AnimatedVisibility(isOpen) {
            Column(Modifier.padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S3)) {
                Column(
                    Modifier.fillMaxWidth().background(colors.muted, MaterialTheme.shapes.small).padding(LiteSpace.S3),
                    Arrangement.spacedBy(LiteSpace.S2),
                ) {
                    order.items.forEach { (name, price) ->
                        Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, Arrangement.SpaceBetween) {
                            Text(name)
                            Text(price)
                        }
                    }
                }
                LiteKeyValueList(
                    listOf(
                        LiteKeyValue(content.orderNumber, order.number, copy = order.number),
                        LiteKeyValue(content.placed, order.placed),
                        LiteKeyValue(content.paid, order.paid),
                        LiteKeyValue(content.to, order.address),
                    ),
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    if (order.state == LitePurchaseState.OnTheWay) {
                        LiteButton({ onAction(LitePurchaseAction.Track) }) { Text(content.track) }
                    } else {
                        LiteButton({ onAction(LitePurchaseAction.BuyAgain) }) { Text(content.again) }
                    }
                    if (order.state == LitePurchaseState.Delivered) {
                        LiteButton({ onAction(LitePurchaseAction.SendBack) }, variant = LiteButtonVariant.Outlined) { Text(content.sendBack) }
                    }
                    LiteButton({ onAction(LitePurchaseAction.Invoice) }, variant = LiteButtonVariant.Text) { Text(content.invoice) }
                }
            }
        }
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
