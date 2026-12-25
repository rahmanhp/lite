package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTopAppBar
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A saved way to pay, in [LitePaymentMethodsBlock]. */
public data class LitePaymentMethod(
    val id: String,
    val name: String,
    val details: String,
    val isBank: Boolean = false,
    val isExpiring: Boolean = false,
)

/** The words of [LitePaymentMethodsBlock]. The defaults are an example: replace them with your own. */
public data class LitePaymentMethodsContent(
    val title: String = "Payment methods",
    val back: String = "Back",
    val lead: String = "We charge the default one on the first of each month.",
    val methods: List<LitePaymentMethod> = listOf(
        LitePaymentMethod("card-1", "Card ending in 4242", "Expires 08/2028"),
        LitePaymentMethod("card-2", "Card ending in 1881", "Expires 01/2027", isExpiring = true),
        LitePaymentMethod("bank", "Bank account ending in 6789", "Takes 2 to 3 days to arrive", isBank = true),
    ),
    val default: String = "Default",
    val expiring: String = "Expires soon",
    val more: (name: String) -> String = { "Actions for $it" },
    val makeDefault: String = "Make default",
    val update: String = "Update",
    val remove: String = "Remove",
    val add: String = "Add method",
)

/**
 * Saved ways to pay: which one is charged, which one needs an update, and a menu for the rest. The default one can't be removed.
 *
 * @param methods what is saved now; start with the ones of [LitePaymentMethodsContent].
 * @param defaultId the one that is charged.
 */
@Composable
public fun LitePaymentMethodsBlock(
    methods: List<LitePaymentMethod>,
    defaultId: String,
    onMakeDefault: (id: String) -> Unit,
    onUpdate: (id: String) -> Unit,
    onRemove: (id: String) -> Unit,
    onAdd: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LitePaymentMethodsContent = LitePaymentMethodsContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                Text(
                    content.lead,
                    Modifier.padding(LiteSpace.S4, LiteSpace.S2),
                    color = colors.fgMuted,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            items(methods, key = { it.id }) { method ->
                val isDefault = method.id == defaultId
                LiteListItem(
                    { Text(method.name) },
                    supporting = {
                        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                            Text(method.details)
                            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                                if (isDefault) Pill(content.default, colors.fg, colors.muted)
                                if (method.isExpiring) Pill(content.expiring, colors.warning, colors.warningSubtle)
                            }
                        }
                    },
                    leading = { IconTile(if (method.isBank) LiteBlockIcons.Bank else LiteBlockIcons.Card) },
                    trailing = {
                        Actions(
                            content.more(method.name),
                            buildList {
                                add(content.update to { onUpdate(method.id) })
                                if (!isDefault) add(content.makeDefault to { onMakeDefault(method.id) })
                            },
                            if (isDefault) null else content.remove to { onRemove(method.id) },
                        )
                    },
                )
            }
            item {
                LiteButton(onAdd, Modifier.padding(LiteSpace.S4), LiteButtonVariant.Tonal) {
                    Icon(LiteBlockIcons.Add, contentDescription = null, Modifier.padding(end = LiteSpace.S2).size(LitePlatform.IconInline))
                    Text(content.add)
                }
            }
        }
    }
}

/** @param destructive the last action, in the danger color. */
@Composable
private fun Actions(label: String, actions: List<Pair<String, () -> Unit>>, destructive: Pair<String, () -> Unit>?) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteIconButton({ open = true }) { Icon(LiteBlockIcons.More, label) }
        LiteDropdownMenu(open, { open = false }) {
            (actions + listOfNotNull(destructive)).forEach { action ->
                LiteDropdownMenuItem(
                    { Text(action.first) },
                    {
                        open = false
                        action.second()
                    },
                    destructive = action == destructive,
                )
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
private fun IconTile(icon: ImageVector, color: Color = LiteTheme.colors.fgMuted, container: Color = LiteTheme.colors.muted) {
    Box(Modifier.size(LiteSpace.S10).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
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
