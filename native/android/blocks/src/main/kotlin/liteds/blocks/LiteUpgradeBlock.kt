package liteds.blocks

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteIconButton
import liteds.components.LiteSegmentedButtons
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One way to pay in [LiteUpgradeBlock]. Say in [price] how often it is charged. */
public data class LiteUpgradeOption(val id: String, val name: String, val price: String)

/** The words of [LiteUpgradeBlock]. The defaults are an example: replace them with your own. */
public data class LiteUpgradeContent(
    val title: String = "Lite Pro",
    val back: String = "Back",
    val heading: String = "Do more with Lite Pro",
    val options: List<LiteUpgradeOption> = listOf(
        LiteUpgradeOption("monthly", "Monthly", "Rp49.000 / month"),
        LiteUpgradeOption("yearly", "Yearly", "Rp490.000 / year"),
    ),
    val features: List<String> = listOf("Unlimited projects", "Shared team spaces", "Version history for 1 year", "Priority support"),
    val cancel: String = "Cancel anytime in Google Play.",
    val start: String = "Start free trial",
    val restore: String = "Restore purchase",
)

/**
 * What the paid plan adds, with its price and a way to restore a purchase. Buy with the Play Billing Library in [onStart] and
 * take the prices from it, so they are right for each country.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteUpgradeBlock(
    onStart: (optionId: String) -> Unit,
    onRestore: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteUpgradeContent = LiteUpgradeContent(),
) {
    var selected by rememberSaveable { mutableIntStateOf(0) }
    val option = content.options[selected]
    val colors = LiteTheme.colors

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            Column(Modifier.navigationBarsPadding().padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteButton({ onStart(option.id) }, Modifier.fillMaxWidth()) { Text(content.start) }
                LiteButton(onRestore, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(content.restore) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            Text(content.heading, Modifier.semantics { heading() }, style = MaterialTheme.typography.headlineMedium)
            LiteSegmentedButtons(content.options.map { it.name }, selected, { selected = it }, Modifier.fillMaxWidth())
            LiteCard(Modifier.fillMaxWidth()) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    content.features.forEach { feature ->
                        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                            Icon(LiteBlockIcons.Check, contentDescription = null, Modifier.size(LitePlatform.IconInline), colors.link)
                            Text(feature)
                        }
                    }
                }
            }
            Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(option.price, style = MaterialTheme.typography.titleLarge)
                Text(content.cancel, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}
