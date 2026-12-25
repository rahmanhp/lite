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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteHorizontalDivider
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteModalBottomSheet
import liteds.components.LiteTopAppBar
import liteds.components.LiteTopAppBarVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** How a record of [LiteRecordPanelBlock] is doing. */
public enum class LiteRecordStatus { Active, Trial, Paused }

/** One record of [LiteRecordPanelBlock]; [facts] and [activity] show once it is open. */
public data class LiteRecord(
    val id: String,
    val name: String,
    val email: String,
    val status: LiteRecordStatus,
    val facts: List<Pair<String, String>>,
    val activity: List<String>,
)

/** The words of [LiteRecordPanelBlock]. The defaults are an example: replace them with your own. */
public data class LiteRecordPanelContent(
    val title: String = "Customers",
    val status: String = "Status",
    val statuses: Map<LiteRecordStatus, String> =
        mapOf(LiteRecordStatus.Active to "Active", LiteRecordStatus.Trial to "Trial", LiteRecordStatus.Paused to "Paused"),
    val activity: String = "Latest activity",
    val position: (at: Int, total: Int) -> String = { at, total -> "$at of $total" },
    val previous: String = "Previous customer",
    val next: String = "Next customer",
    val message: String = "Send message",
    val edit: String = "Edit",
    val records: List<LiteRecord> = listOf(
        LiteRecord(
            "biru",
            "Studio Biru",
            "hello@example.com",
            LiteRecordStatus.Active,
            listOf("Plan" to "Team, 12 seats", "Owner" to "Ana Putri", "Customer since" to "March 2025"),
            listOf("Paid the December invoice, yesterday", "Added 2 seats, 12 December"),
        ),
        LiteRecord(
            "kopi",
            "Kopi Nusantara",
            "team@example.com",
            LiteRecordStatus.Trial,
            listOf("Plan" to "Team, 5 seats", "Owner" to "Dina Kusuma", "Customer since" to "December 2026"),
            listOf("Invited 3 people, today", "Started a trial, 20 December"),
        ),
        LiteRecord(
            "rute",
            "Rute Timur",
            "ops@example.com",
            LiteRecordStatus.Paused,
            listOf("Plan" to "Free", "Owner" to "Bima Surya", "Customer since" to "June 2024"),
            listOf("Paused the plan, 1 December", "Asked for an invoice, 28 November"),
        ),
    ),
)

/**
 * A list that opens each record in a sheet, with buttons to go to the previous and next one without closing it.
 *
 * @param initialId the record that is open first.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteRecordPanelBlock(
    onMessage: (id: String) -> Unit,
    onEdit: (id: String) -> Unit,
    modifier: Modifier = Modifier,
    initialId: String? = null,
    content: LiteRecordPanelContent = LiteRecordPanelContent(),
) {
    var openId by rememberSaveable { mutableStateOf(initialId) }
    val at = content.records.indexOfFirst { it.id == openId }

    Scaffold(modifier = modifier, topBar = { TitleBar(content.title) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            items(content.records, key = { it.id }) { record ->
                LiteListItem(
                    { Text(record.name) },
                    supporting = { Text(record.email) },
                    leading = { Initials(record.name) },
                    trailing = { Status(record.status, content) },
                    onClick = { openId = record.id },
                )
            }
        }
    }
    if (at >= 0) {
        LiteModalBottomSheet({ openId = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
            RecordDetails(content.records[at], at, content, { openId = content.records[it].id }, onMessage, onEdit)
        }
    }
}

@Composable
private fun RecordDetails(
    record: LiteRecord,
    at: Int,
    content: LiteRecordPanelContent,
    onGo: (Int) -> Unit,
    onMessage: (String) -> Unit,
    onEdit: (String) -> Unit,
) {
    val muted = LiteTheme.colors.fgMuted
    Column(Modifier.verticalScroll(rememberScrollState()).padding(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(record.name, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
                Text(record.email, color = muted, style = MaterialTheme.typography.bodyMedium)
            }
            LiteIconButton({ onGo(at - 1) }, enabled = at > 0) { Icon(LiteBlockIcons.ChevronUp, content.previous) }
            LiteIconButton({ onGo(at + 1) }, enabled = at < content.records.lastIndex) { Icon(LiteBlockIcons.ChevronDown, content.next) }
        }
        Text(
            content.position(at + 1, content.records.size),
            Modifier.semantics { liveRegion = LiveRegionMode.Polite },
            color = muted,
            style = MaterialTheme.typography.bodySmall,
        )
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Fact(content.status) { Status(record.status, content) }
            record.facts.forEach { (name, value) -> Fact(name) { Text(value) } }
        }
        LiteHorizontalDivider()
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            Text(content.activity, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleSmall)
            record.activity.forEach { Text(it, color = muted, style = MaterialTheme.typography.bodyMedium) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            LiteButton({ onEdit(record.id) }, Modifier.weight(1f), LiteButtonVariant.Outlined) { Text(content.edit) }
            LiteButton({ onMessage(record.id) }, Modifier.weight(1f)) { Text(content.message) }
        }
    }
}

/** A name and its value on one line; TalkBack reads them together. */
@Composable
private fun Fact(name: String, value: @Composable () -> Unit) {
    Row(Modifier.fillMaxWidth().semantics(mergeDescendants = true) {}, verticalAlignment = Alignment.CenterVertically) {
        Text(name, Modifier.weight(1f), color = LiteTheme.colors.fgMuted)
        value()
    }
}

@Composable
private fun Status(status: LiteRecordStatus, content: LiteRecordPanelContent) {
    val colors = LiteTheme.colors
    val text = content.statuses[status] ?: status.name
    when (status) {
        LiteRecordStatus.Active -> Pill(text, colors.success, colors.successSubtle)
        LiteRecordStatus.Trial -> Pill(text, colors.fg, colors.muted)
        LiteRecordStatus.Paused -> Pill(text, colors.warning, colors.warningSubtle)
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun TitleBar(title: String) {
    LiteTopAppBar({ Text(title) }, variant = LiteTopAppBarVariant.Large)
}

/** The initials in a circle. They only repeat the name, so TalkBack skips them. */
@Composable
private fun Initials(name: String, size: Dp = LiteSpace.S10) {
    val colors = LiteTheme.colors
    val initials = name.split(" ").filter { it.isNotEmpty() }.take(2).joinToString("") { it.take(1) }
    Box(Modifier.size(size).background(colors.primarySubtle, CircleShape).clearAndSetSemantics {}, Alignment.Center) {
        Text(
            initials,
            color = colors.link,
            style = if (size > LiteSpace.S12) MaterialTheme.typography.titleLarge else MaterialTheme.typography.titleSmall,
        )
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
