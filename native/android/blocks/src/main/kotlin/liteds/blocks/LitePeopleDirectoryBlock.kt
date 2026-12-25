package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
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
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteFilterChip
import liteds.components.LiteFilterChipMenu
import liteds.components.LiteFilterChips
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteSearchInput
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Somebody in [LitePeopleDirectoryBlock]. [isHere] means in the office today. */
public data class LiteColleague(val id: String, val name: String, val role: String, val team: String, val city: String, val isHere: Boolean = false)

/** The words of [LitePeopleDirectoryBlock]. The defaults are an example: replace them with your own. */
public data class LitePeopleDirectoryContent(
    val title: String = "People",
    val search: String = "Name, role or city",
    val team: String = "Team",
    val city: String = "City",
    val today: String = "In the office today",
    val count: (count: Int) -> String = { if (it == 1) "1 person" else "$it people" },
    val office: String = "In the office",
    val mail: (name: String) -> String = { "Write to $it" },
    val none: String = "No one matches",
    val noneText: String = "Check the spelling, or remove a filter.",
    val clear: String = "Clear all",
    val people: List<LiteColleague> = listOf(
        LiteColleague("ana", "Ana Putri", "Product designer", "Design", "Jakarta", isHere = true),
        LiteColleague("bima", "Bima Surya", "Head of finance", "Finance", "Jakarta"),
        LiteColleague("citra", "Citra Lestari", "Engineer", "Engineering", "Bandung", isHere = true),
        LiteColleague("dina", "Dina Kusuma", "Support lead", "Support", "Surabaya", isHere = true),
        LiteColleague("eko", "Eko Wijaya", "Engineer", "Engineering", "Jakarta", isHere = true),
        LiteColleague("nadia", "Nadia Rahma", "Illustrator", "Design", "Bandung"),
    ),
)

/** Everyone in the company: search by name, role or city, and narrow it down by team, by city or by who is in today. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LitePeopleDirectoryBlock(
    onOpen: (personId: String) -> Unit,
    onMail: (personId: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LitePeopleDirectoryContent = LitePeopleDirectoryContent(),
    bottomBar: @Composable () -> Unit = {},
) {
    val teams = remember(content) { content.people.map { it.team }.distinct().sorted() }
    val cities = remember(content) { content.people.map { it.city }.distinct().sorted() }
    var query by rememberSaveable { mutableStateOf("") }
    var team by remember { mutableStateOf(emptySet<Int>()) }
    var city by remember { mutableStateOf(emptySet<Int>()) }
    var today by rememberSaveable { mutableStateOf(false) }
    val shown = content.people.filter { person ->
        listOf(person.name, person.role, person.city).any { it.contains(query.trim(), ignoreCase = true) } &&
            (team.isEmpty() || teams.indexOf(person.team) in team) &&
            (city.isEmpty() || cities.indexOf(person.city) in city) &&
            (!today || person.isHere)
    }
    val clear = {
        team = emptySet()
        city = emptySet()
        today = false
    }

    Scaffold(modifier = modifier, topBar = { LiteTopAppBar({ Text(content.title) }) }, bottomBar = bottomBar) { padding ->
        Column(Modifier.fillMaxSize().padding(padding)) {
            Column(Modifier.padding(horizontal = LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                LiteSearchInput(query, { query = it }, content.search, Modifier.fillMaxWidth())
                LiteFilterChips(onClear = if (team.isNotEmpty() || city.isNotEmpty() || today) clear else null) {
                    LiteFilterChipMenu(content.team, teams, team, { team = it })
                    LiteFilterChipMenu(content.city, cities, city, { city = it })
                    LiteFilterChip(today, { today = !today }, { Text(content.today) })
                }
                if (shown.isNotEmpty()) {
                    Text(
                        content.count(shown.size),
                        Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                        color = LiteTheme.colors.fgMuted,
                        style = MaterialTheme.typography.bodyMedium,
                    )
                }
            }
            if (shown.isEmpty()) {
                Nobody(content) {
                    query = ""
                    clear()
                }
            }
            LazyColumn(Modifier.weight(1f)) {
                items(shown, key = { it.id }) { person ->
                    LiteListItem(
                        { Text(person.name) },
                        supporting = { Text("${person.role}\n${person.team} · ${person.city}") },
                        leading = { Initials(person, content.office) },
                        trailing = { LiteIconButton({ onMail(person.id) }) { Icon(LiteBlockIcons.Envelope, content.mail(person.name)) } },
                        onClick = { onOpen(person.id) },
                    )
                }
            }
        }
    }
}

@Composable
private fun Nobody(content: LitePeopleDirectoryContent, onClear: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S10),
        Arrangement.spacedBy(LiteSpace.S1),
        Alignment.CenterHorizontally,
    ) {
        Icon(LiteBlockIcons.Search, contentDescription = null, tint = LiteTheme.colors.fgMuted)
        Text(content.none, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = MaterialTheme.typography.titleMedium)
        Text(content.noneText, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
        LiteButton(onClear, Modifier.padding(top = LiteSpace.S3), LiteButtonVariant.Outlined) { Text(content.clear) }
    }
}

/** The initials in a circle, with a green dot for people who are in. They only repeat the name, so TalkBack reads just the dot. */
@Composable
private fun Initials(person: LiteColleague, office: String) {
    val colors = LiteTheme.colors
    val initials = person.name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(LiteSpace.S10).clearAndSetSemantics { if (person.isHere) contentDescription = office }) {
        Box(Modifier.fillMaxSize().background(colors.primarySubtle, CircleShape), Alignment.Center) {
            Text(initials, color = colors.link, style = MaterialTheme.typography.titleSmall)
        }
        if (person.isHere) {
            Box(Modifier.align(Alignment.BottomEnd).size(12.dp).background(colors.bg, CircleShape).padding(2.dp).background(colors.success, CircleShape))
        }
    }
}
