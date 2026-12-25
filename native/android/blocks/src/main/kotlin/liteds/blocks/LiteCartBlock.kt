package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import java.util.Locale
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteNumberInput
import liteds.components.LiteTextField
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One product in [LiteCartBlock]. [price] is for one of them. */
public data class LiteCartItem(
    val id: String,
    val name: String,
    val details: String,
    val price: Double,
    val amount: Int = 1,
    val icon: ImageVector = LiteBlockIcons.Cart,
)

/** The words of [LiteCartBlock]. The defaults are an example: replace them with your own. */
public data class LiteCartContent(
    val title: String = "Your cart",
    val back: String = "Back",
    val amount: String = "Amount",
    val each: String = "each",
    val remove: (name: String) -> String = { "Remove $it" },
    val removed: (name: String) -> String = { "$it was removed." },
    val undo: String = "Undo",
    val summary: String = "Summary",
    val subtotal: String = "Products",
    val delivery: String = "Delivery",
    val free: String = "Free",
    val freeFrom: (amount: String) -> String = { "$it more and delivery is free" },
    val discount: String = "Discount",
    val total: String = "Total",
    val code: String = "Discount code",
    val apply: String = "Apply",
    val wrong: String = "This code does not work. Check the spelling.",
    val checkout: String = "Go to checkout",
    val empty: String = "Your cart is empty",
    val emptyText: String = "Products you add will wait for you here.",
    val shop: String = "Back to the shop",
    val money: (Double) -> String = { "$" + String.format(Locale.US, "%,.2f", it) },
    val items: List<LiteCartItem> = listOf(
        LiteCartItem("lamp", "Desk lamp", "Black", 48.0, icon = LiteBlockIcons.Lamp),
        LiteCartItem("mug", "Stone mug", "Sand, 300 ml", 18.0, 2, LiteBlockIcons.Coffee),
        LiteCartItem("notebook", "Dotted notebook", "A5, 160 pages", 12.0, icon = LiteBlockIcons.Notebook),
    ),
)

/**
 * A cart with the full price before checkout: change amounts, undo a removal, and see how far free delivery is.
 *
 * @param discount the part of the price that a code takes off, such as 0.1.
 * @param onCode checks a code and sets [discount]; false shows that the code does not work.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteCartBlock(
    items: List<LiteCartItem>,
    onItemsChange: (List<LiteCartItem>) -> Unit,
    onCheckout: () -> Unit,
    onShop: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    discount: Double = 0.0,
    onCode: (code: String) -> Boolean = { false },
    delivery: Double = 8.0,
    freeAbove: Double = 120.0,
    content: LiteCartContent = LiteCartContent(),
    picture: @Composable (LiteCartItem) -> Unit = { Icon(it.icon, contentDescription = null, tint = LiteTheme.colors.fgMuted) },
) {
    var removed by remember { mutableStateOf<Pair<Int, LiteCartItem>?>(null) }
    val subtotal = items.sumOf { it.price * it.amount }
    val shipping = if (subtotal >= freeAbove) 0.0 else delivery

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            if (items.isNotEmpty()) {
                LiteButton(onCheckout, Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth()) { Text(content.checkout) }
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S4),
        ) {
            removed?.let { (index, item) ->
                Row(
                    Modifier.fillMaxWidth().background(LiteTheme.colors.muted, MaterialTheme.shapes.small).padding(start = LiteSpace.S4),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(content.removed(item.name), Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite })
                    LiteButton(
                        {
                            onItemsChange(items.take(index) + item + items.drop(index))
                            removed = null
                        },
                        variant = LiteButtonVariant.Text,
                    ) { Text(content.undo) }
                }
            }
            if (items.isEmpty()) {
                Empty(content, onShop)
            } else {
                items.forEachIndexed { index, item ->
                    CartRow(
                        item,
                        content,
                        picture,
                        { amount -> onItemsChange(items.map { if (it.id == item.id) it.copy(amount = amount) else it }) },
                    ) {
                        removed = index to item
                        onItemsChange(items - item)
                    }
                    LiteHorizontalDivider()
                }
                Text(content.summary, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                Line(content.subtotal, content.money(subtotal))
                if (discount > 0) Line(content.discount, "−${content.money(subtotal * discount)}")
                Line(content.delivery, if (shipping == 0.0) content.free else content.money(shipping))
                if (shipping > 0) {
                    Text(
                        content.freeFrom(content.money(freeAbove - subtotal)),
                        color = LiteTheme.colors.fgMuted,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
                Code(content, onCode)
                LiteHorizontalDivider()
                Line(content.total, content.money(subtotal * (1 - discount) + shipping), isTotal = true)
            }
        }
    }
}

@Composable
private fun CartRow(
    item: LiteCartItem,
    content: LiteCartContent,
    picture: @Composable (LiteCartItem) -> Unit,
    onAmount: (Int) -> Unit,
    onRemove: () -> Unit,
) {
    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
        Box(Modifier.size(56.dp).background(LiteTheme.colors.muted, MaterialTheme.shapes.small), Alignment.Center) { picture(item) }
        Column(Modifier.weight(1f)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                Text(item.name, Modifier.weight(1f), style = MaterialTheme.typography.titleSmall)
                Text(content.money(item.price * item.amount), style = MaterialTheme.typography.titleSmall)
            }
            Text(
                "${item.details} · ${content.money(item.price)} ${content.each}",
                color = LiteTheme.colors.fgMuted,
                style = MaterialTheme.typography.bodyMedium,
            )
            Row(Modifier.padding(top = LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                LiteNumberInput(
                    item.amount.toDouble(), { it?.let { amount -> onAmount(amount.toInt()) } }, content.amount, Modifier.width(176.dp),
                    min = 1.0, max = 20.0,
                )
                Spacer(Modifier.weight(1f))
                LiteIconButton(onRemove) { Icon(LiteBlockIcons.Trash, content.remove(item.name)) }
            }
        }
    }
}

@Composable
private fun Line(name: String, amount: String, isTotal: Boolean = false) {
    val style = if (isTotal) MaterialTheme.typography.titleMedium else MaterialTheme.typography.bodyLarge
    Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, Arrangement.SpaceBetween) {
        Text(name, color = if (isTotal) Color.Unspecified else LiteTheme.colors.fgMuted, style = style)
        Text(amount, style = style)
    }
}

@Composable
private fun Code(content: LiteCartContent, onCode: (String) -> Boolean) {
    var code by rememberSaveable { mutableStateOf("") }
    var wrong by rememberSaveable { mutableStateOf(false) }
    val apply = { if (code.isNotBlank()) wrong = !onCode(code.trim().uppercase(Locale.ROOT)) }
    Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
        LiteTextField(
            code,
            {
                code = it
                wrong = false
            },
            Modifier.weight(1f),
            label = { Text(content.code) },
            supportingText = if (wrong) ({ Text(content.wrong) }) else null,
            isError = wrong,
            singleLine = true,
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.Characters, imeAction = ImeAction.Done),
            keyboardActions = KeyboardActions { apply() },
        )
        LiteButton(apply, variant = LiteButtonVariant.Outlined, enabled = code.isNotBlank()) { Text(content.apply) }
    }
}

@Composable
private fun Empty(content: LiteCartContent, onShop: () -> Unit) {
    Column(Modifier.fillMaxWidth().padding(vertical = LiteSpace.S10), Arrangement.spacedBy(LiteSpace.S1), Alignment.CenterHorizontally) {
        Icon(LiteBlockIcons.Cart, contentDescription = null, Modifier.size(40.dp), LiteTheme.colors.fgMuted)
        Text(content.empty, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
        Text(content.emptyText, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
        LiteButton(onShop, Modifier.padding(top = LiteSpace.S3)) { Text(content.shop) }
    }
}
