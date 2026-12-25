package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.util.Locale
import kotlin.math.roundToInt
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteDropdownMenu
import liteds.components.LiteDropdownMenuItem
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChipMenu
import liteds.components.LiteFilterChips
import liteds.components.LiteRating
import liteds.components.LiteSearchInput
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Something for sale in [LiteProductCatalogBlock]. [before] is the old price of a product on sale. */
public data class LiteProduct(
    val id: String,
    val name: String,
    val kind: String,
    val price: Double,
    val rating: Float,
    val reviews: Int,
    val before: Double? = null,
    val inStock: Boolean = true,
    val icon: ImageVector = LiteBlockIcons.Cart,
)

/** The words of [LiteProductCatalogBlock]. The defaults are an example: replace them with your own. */
public data class LiteProductCatalogContent(
    val title: String = "Everything for your desk",
    val search: String = "Search products",
    val kind: String = "Kind",
    val sale: String = "On sale",
    val stock: String = "In stock",
    val sort: String = "Sort by",
    val popular: String = "Most popular",
    val low: String = "Lowest price",
    val high: String = "Highest price",
    val count: (count: Int) -> String = { if (it == 1) "1 product" else "$it products" },
    val add: String = "Add",
    val addName: (name: String) -> String = { "Add $it to the cart" },
    val added: (count: Int) -> String = { "In cart: $it" },
    val gone: String = "Sold out",
    val was: (price: String) -> String = { "Before $it" },
    val reviews: (count: Int) -> String = { if (it == 1) "1 review" else "$it reviews" },
    val none: String = "Nothing matches. Try another word or remove a filter.",
    val money: (Double) -> String = { "$" + String.format(Locale.US, "%,.0f", it) },
    val products: List<LiteProduct> = listOf(
        LiteProduct("lamp", "Desk lamp", "Light", 48.0, 4.6f, 212, before = 64.0, icon = LiteBlockIcons.Lamp),
        LiteProduct("chair", "Reading chair", "Furniture", 240.0, 4.8f, 96, icon = LiteBlockIcons.Armchair),
        LiteProduct("mug", "Stone mug", "Kitchen", 18.0, 4.4f, 341, icon = LiteBlockIcons.Coffee),
        LiteProduct("notebook", "Dotted notebook", "Paper", 12.0, 4.7f, 508, icon = LiteBlockIcons.Notebook),
        LiteProduct("bag", "Day backpack", "Bags", 86.0, 4.3f, 74, before = 110.0, icon = LiteBlockIcons.Backpack),
        LiteProduct("pen", "Brass pen", "Paper", 34.0, 4.9f, 58, inStock = false, icon = LiteBlockIcons.Pen),
    ),
)

/**
 * A shop page: search, filters and an order that work together, with the price and the score on every card.
 *
 * @param cart how many of each product are in the cart, by id.
 * @param picture your own picture of a product; the example shows its icon.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteProductCatalogBlock(
    cart: Map<String, Int>,
    onAdd: (productId: String) -> Unit,
    onOpen: (productId: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteProductCatalogContent = LiteProductCatalogContent(),
    picture: @Composable (LiteProduct) -> Unit = { Icon(it.icon, contentDescription = null, Modifier.size(40.dp), LiteTheme.colors.fgMuted) },
    bottomBar: @Composable () -> Unit = {},
) {
    val kinds = remember(content) { content.products.map { it.kind }.distinct().sorted() }
    var query by rememberSaveable { mutableStateOf("") }
    var kind by remember { mutableStateOf(emptySet<Int>()) }
    var sale by rememberSaveable { mutableStateOf(false) }
    var stock by rememberSaveable { mutableStateOf(false) }
    var sort by rememberSaveable { mutableIntStateOf(0) }
    val found = content.products.filter { product ->
        (product.name.contains(query.trim(), ignoreCase = true) || product.kind.contains(query.trim(), ignoreCase = true)) &&
            (kind.isEmpty() || kinds.indexOf(product.kind) in kind) &&
            (!sale || product.before != null) &&
            (!stock || product.inStock)
    }
    val shown = when (sort) {
        1 -> found.sortedBy { it.price }
        2 -> found.sortedByDescending { it.price }
        else -> found.sortedByDescending { it.reviews }
    }
    val clear = {
        kind = emptySet()
        sale = false
        stock = false
    }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        LazyVerticalGrid(
            GridCells.Adaptive(160.dp),
            Modifier.fillMaxSize().padding(padding),
            contentPadding = PaddingValues(LiteSpace.S4),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
            horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteSearchInput(query, { query = it }, content.search, Modifier.fillMaxWidth())
                    LiteFilterChips(onClear = if (kind.isNotEmpty() || sale || stock) clear else null) {
                        LiteFilterChipMenu(content.kind, kinds, kind, { kind = it })
                        LiteFilterChip(sale, { sale = !sale }, { Text(content.sale) })
                        LiteFilterChip(stock, { stock = !stock }, { Text(content.stock) })
                    }
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            if (shown.isEmpty()) content.none else content.count(shown.size),
                            Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite },
                            color = LiteTheme.colors.fgMuted,
                        )
                        SortMenu(listOf(content.popular, content.low, content.high), sort, content.sort) { sort = it }
                    }
                }
            }
            items(shown, key = { it.id }) { product -> ProductCard(product, cart[product.id] ?: 0, content, picture, onAdd, onOpen) }
        }
    }
}

@Composable
private fun ProductCard(
    product: LiteProduct,
    amount: Int,
    content: LiteProductCatalogContent,
    picture: @Composable (LiteProduct) -> Unit,
    onAdd: (String) -> Unit,
    onOpen: (String) -> Unit,
) {
    val colors = LiteTheme.colors
    LiteCard(variant = LiteCardVariant.Outlined, onClick = { onOpen(product.id) }, contentPadding = PaddingValues(LiteSpace.S3)) {
        Box(Modifier.fillMaxWidth().height(112.dp).background(colors.muted, MaterialTheme.shapes.small), Alignment.Center) {
            picture(product)
            if (product.before != null) {
                Text(
                    "−${((1 - product.price / product.before) * 100).roundToInt()}%",
                    Modifier
                        .align(Alignment.TopStart)
                        .padding(LiteSpace.S2)
                        .background(colors.dangerSubtle, CircleShape)
                        .padding(horizontal = LiteSpace.S2, vertical = 2.dp),
                    color = colors.danger,
                    style = MaterialTheme.typography.labelMedium,
                )
            }
        }
        Text(product.name, Modifier.padding(top = LiteSpace.S3), maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.titleSmall)
        LiteRating(product.rating, size = 16.dp)
        Text(content.reviews(product.reviews), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        Row(Modifier.padding(top = LiteSpace.S2), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            Text(content.money(product.price), style = MaterialTheme.typography.titleMedium)
            if (product.before != null) {
                val old = content.money(product.before)
                Text(
                    old,
                    Modifier.semantics { contentDescription = content.was(old) },
                    color = colors.fgMuted,
                    textDecoration = TextDecoration.LineThrough,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
        }
        if (product.inStock) {
            LiteButton(
                { onAdd(product.id) },
                Modifier.fillMaxWidth().padding(top = LiteSpace.S2).semantics { contentDescription = content.addName(product.name) },
                LiteButtonVariant.Tonal,
            ) { Text(if (amount > 0) content.added(amount) else content.add) }
        } else {
            Box(Modifier.fillMaxWidth().padding(top = LiteSpace.S2).heightIn(min = 48.dp), Alignment.Center) {
                Text(content.gone, color = colors.fgMuted)
            }
        }
    }
}

/** A button with the order of the list. */
@Composable
private fun SortMenu(options: List<String>, selected: Int, label: String, onSelect: (Int) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        LiteButton({ open = true }, Modifier.semantics { contentDescription = "$label: ${options[selected]}" }, LiteButtonVariant.Text) {
            Text(options[selected])
            Icon(LiteBlockIcons.ChevronDown, contentDescription = null, Modifier.padding(start = LiteSpace.S1).size(18.dp))
        }
        LiteDropdownMenu(open, { open = false }) {
            options.forEachIndexed { index, option ->
                LiteDropdownMenuItem(
                    { Text(option) },
                    {
                        open = false
                        onSelect(index)
                    },
                )
            }
        }
    }
}
