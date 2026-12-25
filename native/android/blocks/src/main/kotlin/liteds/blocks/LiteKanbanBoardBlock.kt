package liteds.blocks

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import liteds.components.LiteDataTone
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChips
import liteds.components.LiteIconButton
import liteds.components.LiteKanban
import liteds.components.LiteKanbanCard
import liteds.components.LiteKanbanColumn
import liteds.components.LitePerson
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteKanbanBoardBlock]. The defaults are an example: replace them with your own. */
public data class LiteKanbanBoardContent(
    val title: String = "Website refresh",
    val progress: (done: Int, total: Int) -> String = { done, total -> "$done of $total done" },
    val back: String = "Back",
)

/** The example project of [LiteKanbanBoardBlock]. Keep your own board in your state and change it in `onMove`. */
public val LiteExampleBoard: List<LiteKanbanColumn> = run {
    val dina = LitePerson("dina", "Dina Kusuma")
    val bima = LitePerson("bima", "Bima Surya")
    val nadia = LitePerson("nadia", "Nadia Lestari")
    listOf(
        LiteKanbanColumn(
            "todo",
            "To do",
            listOf(
                LiteKanbanCard("photos", "Choose photos for the team page", label = "Content", tone = LiteDataTone.Amber, person = nadia, note = "12 Jan"),
                LiteKanbanCard("forms", "Test the forms with a screen reader", label = "Quality", tone = LiteDataTone.Cyan, person = bima),
            ),
        ),
        LiteKanbanColumn(
            "doing",
            "In progress",
            listOf(
                LiteKanbanCard("menu", "Menu for small phones", label = "Code", tone = LiteDataTone.Blue, person = bima, note = "6 Jan"),
                LiteKanbanCard("pricing", "Rewrite the pricing page", label = "Content", tone = LiteDataTone.Amber, person = dina, note = "8 Jan"),
            ),
            LiteDataTone.Blue,
            limit = 3,
        ),
        LiteKanbanColumn(
            "review",
            "Review",
            listOf(LiteKanbanCard("speed", "Load the first page in a second", label = "Code", tone = LiteDataTone.Blue, person = bima)),
            LiteDataTone.Amber,
        ),
        LiteKanbanColumn(
            "done",
            "Done",
            listOf(LiteKanbanCard("colors", "Agree on the colors", label = "Design", tone = LiteDataTone.Red, person = dina)),
            LiteDataTone.Green,
        ),
    )
}

/**
 * One project as a board. Cards move between columns, and one tap shows the tasks of one person.
 *
 * @param columns the whole board. The last column holds what is done.
 * @param onMove gets the card, its new column, and its place there once it has left its old one. Hidden cards of other people count.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteKanbanBoardBlock(
    columns: List<LiteKanbanColumn>,
    onMove: (cardId: String, columnId: String, index: Int) -> Unit,
    onAdd: (columnId: String) -> Unit,
    onOpen: (cardId: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteKanbanBoardContent = LiteKanbanBoardContent(),
) {
    var chosen by rememberSaveable { mutableStateOf<String?>(null) }
    val people = columns.flatMap { it.cards }.mapNotNull { it.person }.distinctBy { it.id }.sortedBy { it.name }
    val shown = { card: LiteKanbanCard -> chosen == null || card.person?.id == chosen }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                {
                    Column {
                        Text(content.title, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(
                            content.progress(columns.lastOrNull()?.cards?.size ?: 0, columns.sumOf { it.cards.size }),
                            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                            color = LiteTheme.colors.fgMuted,
                            style = MaterialTheme.typography.bodyMedium,
                        )
                    }
                },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            LiteFilterChips(Modifier.padding(horizontal = LiteSpace.S4)) {
                people.forEach { person ->
                    LiteFilterChip(
                        chosen == person.id,
                        { chosen = if (chosen == person.id) null else person.id },
                        { Text(person.name.substringBefore(" ")) },
                    )
                }
            }
            LiteKanban(
                columns.map { LiteKanbanColumn(it.id, it.title, it.cards.filter(shown), it.tone, it.limit) },
                { cardId, columnId, index ->
                    // The place among the cards in view, as a place among all cards of the column.
                    val all = columns.first { it.id == columnId }.cards.filter { it.id != cardId }
                    val next = all.filter(shown).getOrNull(index)
                    onMove(cardId, columnId, if (next == null) all.size else all.indexOf(next))
                },
                Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(start = LiteSpace.S4).padding(vertical = LiteSpace.S4),
                onAdd = onAdd,
                onOpen = { onOpen(it.id) },
            )
        }
    }
}
