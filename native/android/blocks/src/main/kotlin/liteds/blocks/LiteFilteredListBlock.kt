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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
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
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import liteds.components.LiteFilterChip
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTextField
import liteds.components.LiteTextFieldVariant
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One row of [LiteFilteredListBlock]. [group] is one of the filters in [LiteFilteredListContent]. */
public data class LiteCustomer(val id: String, val name: String, val city: String, val group: String)

/** The words of [LiteFilteredListBlock]. The defaults are an example: replace them with your own. */
public data class LiteFilteredListContent(
    val title: String = "Customers",
    val search: String = "Search customers",
    val clear: String = "Clear search",
    val all: String = "All",
    val filters: List<String> = listOf("Active", "Archived"),
    val count: (count: Int) -> String = { if (it == 1) "1 customer" else "$it customers" },
    val noResults: String = "Try another name or city.",
    val customers: List<LiteCustomer> = listOf(
        LiteCustomer("1", "Andi Pratama", "Jakarta", "Active"),
        LiteCustomer("2", "Budi Santoso", "Bandung", "Active"),
        LiteCustomer("3", "Citra Lestari", "Jakarta", "Archived"),
        LiteCustomer("4", "Dewi Anggraini", "Surabaya", "Active"),
        LiteCustomer("5", "Eko Saputra", "Jakarta", "Active"),
    ),
)

/**
 * A list with search and filter chips, showing how many items match. It filters as people type, and the chips stay in view
 * while the list scrolls.
 *
 * @param bottomBar the navigation bar of the app, as in [LiteAppShellBlock].
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteFilteredListBlock(
    onOpen: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    bottomBar: @Composable () -> Unit = {},
    content: LiteFilteredListContent = LiteFilteredListContent(),
) {
    var query by rememberSaveable { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf<String?>(null) }
    val found = content.customers.filter { customer ->
        (filter == null || customer.group == filter) &&
            (customer.name.contains(query.trim(), ignoreCase = true) || customer.city.contains(query.trim(), ignoreCase = true))
    }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteTextField(
                    query,
                    { query = it },
                    Modifier.fillMaxWidth(),
                    LiteTextFieldVariant.Filled,
                    label = { Text(content.search) },
                    leadingIcon = { Icon(LiteBlockIcons.Search, contentDescription = null) },
                    trailingIcon = if (query.isEmpty()) null else ({ LiteIconButton({ query = "" }) { Icon(LiteBlockIcons.Close, content.clear) } }),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                )
                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteFilterChip(filter == null, { filter = null }, { Text(content.all) })
                    content.filters.forEach { name -> LiteFilterChip(filter == name, { filter = name }, { Text(name) }) }
                }
                Text(
                    content.count(found.size),
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = LiteTheme.colors.fgMuted,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            LazyColumn(Modifier.weight(1f)) {
                items(found, key = { it.id }) { customer ->
                    LiteListItem(
                        { Text(customer.name) },
                        supporting = { Text(customer.city) },
                        leading = { Initial(customer.name) },
                        onClick = { onOpen(customer.id) },
                    )
                }
                if (found.isEmpty()) {
                    item { Text(content.noResults, Modifier.padding(LiteSpace.S4), color = LiteTheme.colors.fgMuted) }
                }
            }
        }
    }
}

/** The first letter in a circle. It only repeats the name, so TalkBack skips it. */
@Composable
private fun Initial(name: String) {
    val colors = LiteTheme.colors
    Box(Modifier.size(LiteSpace.S10).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(name.take(1), color = colors.link, style = MaterialTheme.typography.titleMedium)
    }
}
