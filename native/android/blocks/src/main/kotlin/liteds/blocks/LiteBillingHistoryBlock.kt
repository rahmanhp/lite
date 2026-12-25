package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteFilterChip
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** How an invoice of [LiteBillingHistoryBlock] ended. */
public enum class LiteInvoiceStatus { Paid, Failed, Refunded }

/** An invoice in [LiteBillingHistoryBlock]. Write [amount] the way your readers do, such as "$144.00". */
public data class LiteInvoice(
    val id: String,
    val year: String,
    val date: String,
    val details: String,
    val amount: String,
    val status: LiteInvoiceStatus = LiteInvoiceStatus.Paid,
)

/** The words of [LiteBillingHistoryBlock]. The defaults are an example: replace them with your own. */
public data class LiteBillingHistoryContent(
    val title: String = "Billing history",
    val back: String = "Back",
    val next: String = "Next payment: $144.00 on 1 January 2027",
    val statuses: Map<LiteInvoiceStatus, String> =
        mapOf(LiteInvoiceStatus.Paid to "Paid", LiteInvoiceStatus.Failed to "Failed", LiteInvoiceStatus.Refunded to "Refunded"),
    val download: (date: String) -> String = { "Download the invoice of $it" },
    val retry: String = "Pay now",
    val retryFor: (date: String) -> String = { "Pay now, invoice of $it" },
    val invoices: List<LiteInvoice> = listOf(
        LiteInvoice("2612", "2026", "1 December 2026", "Team, 12 seats", "$144.00", LiteInvoiceStatus.Failed),
        LiteInvoice("2611", "2026", "1 November 2026", "Team, 12 seats", "$144.00"),
        LiteInvoice("2610", "2026", "1 October 2026", "Team, 10 seats", "$120.00"),
        LiteInvoice("2512", "2025", "1 December 2025", "Team, 8 seats", "$96.00", LiteInvoiceStatus.Refunded),
        LiteInvoice("2511", "2025", "1 November 2025", "Team, 8 seats", "$96.00"),
    ),
)

/** Past invoices by year with a download for each, the next payment, and a way to pay one that failed. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteBillingHistoryBlock(
    onDownload: (id: String) -> Unit,
    onRetry: (id: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteBillingHistoryContent = LiteBillingHistoryContent(),
) {
    val years = content.invoices.map { it.year }.distinct()
    var year by rememberSaveable { mutableStateOf(years.firstOrNull()) }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                Column(Modifier.padding(LiteSpace.S4, LiteSpace.S2), verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    Text(content.next, color = LiteTheme.colors.fgMuted)
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                        years.forEach { name -> LiteFilterChip(name == year, { year = name }, { Text(name) }) }
                    }
                }
            }
            items(content.invoices.filter { it.year == year }, key = { it.id }) { invoice ->
                LiteListItem(
                    { Text(invoice.date) },
                    supporting = {
                        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                            Text("${invoice.details} · ${invoice.amount}")
                            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                                Status(invoice.status, content)
                                if (invoice.status == LiteInvoiceStatus.Failed) {
                                    val label = content.retryFor(invoice.date)
                                    LiteButton(
                                        { onRetry(invoice.id) },
                                        Modifier.semantics { contentDescription = label },
                                        LiteButtonVariant.Tonal,
                                    ) { Text(content.retry) }
                                }
                            }
                        }
                    },
                    trailing = { LiteIconButton({ onDownload(invoice.id) }) { Icon(LiteBlockIcons.Download, content.download(invoice.date)) } },
                )
            }
        }
    }
}

@Composable
private fun Status(status: LiteInvoiceStatus, content: LiteBillingHistoryContent) {
    val colors = LiteTheme.colors
    val text = content.statuses[status] ?: status.name
    when (status) {
        LiteInvoiceStatus.Paid -> Pill(text, colors.success, colors.successSubtle)
        LiteInvoiceStatus.Failed -> Pill(text, colors.danger, colors.dangerSubtle)
        LiteInvoiceStatus.Refunded -> Pill(text, colors.fg, colors.muted)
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
