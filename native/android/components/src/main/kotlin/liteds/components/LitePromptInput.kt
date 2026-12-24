package liteds.components

import android.text.format.Formatter
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsFocusedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.input.TextFieldLineLimits
import androidx.compose.foundation.text.input.TextFieldState
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * Where people write to the assistant. Put it at the bottom of the screen with `Modifier.imePadding()`. The return key
 * starts a new line. Clear [state] yourself once the message is really sent, so nothing gets lost.
 *
 * @param state keep it with `rememberTextFieldState()`, so a draft survives a rotation.
 * @param files [LiteAttachment]s, above the text. Set [canSend] to false while one is uploading.
 * @param canSend by default, when there is text.
 * @param writing the assistant is writing: Send turns into Stop. People can already type the next message.
 * @param onAdd shows the plus button. Open the photo or document picker there.
 * @param toolbar more controls after the plus button, such as [LiteModelPicker] or [LiteContextMeter].
 * @param message says under the field why a message can't be sent.
 */
@Composable
public fun LitePromptInput(
    state: TextFieldState,
    onSend: () -> Unit,
    modifier: Modifier = Modifier,
    canSend: Boolean = state.text.isNotBlank(),
    writing: Boolean = false,
    onStop: () -> Unit = {},
    onAdd: (() -> Unit)? = null,
    placeholder: String? = null,
    message: String? = null,
    files: (@Composable RowScope.() -> Unit)? = null,
    toolbar: (@Composable RowScope.() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val interactionSource = remember { MutableInteractionSource() }
    val focused by interactionSource.collectIsFocusedAsState()
    val style = MaterialTheme.typography.bodyLarge
    Column(modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
        Surface(
            shape = RoundedCornerShape(LiteRadius.Xl),
            color = colors.bg,
            contentColor = colors.fg,
            border = BorderStroke(if (focused) LiteBorder.Strong else LiteBorder.Default, if (focused) colors.ring else colors.lineStrong),
        ) {
            Column(Modifier.padding(LiteSpace.S3), verticalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                if (files != null) {
                    Row(
                        Modifier.horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                        content = files,
                    )
                }
                BasicTextField(
                    state,
                    Modifier
                        .fillMaxWidth()
                        .padding(horizontal = LiteSpace.S1, vertical = LiteSpace.S1)
                        .semantics { contentDescription = labels.message },
                    textStyle = style.copy(color = colors.fg),
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                    lineLimits = TextFieldLineLimits.MultiLine(1, 8),
                    interactionSource = interactionSource,
                    cursorBrush = SolidColor(colors.link),
                    decorator = { field ->
                        Box {
                            if (state.text.isEmpty()) {
                                Text(placeholder ?: labels.placeholder, Modifier.clearAndSetSemantics {}, colors.fgSubtle, style = style)
                            }
                            field()
                        }
                    },
                )
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (onAdd != null) {
                        LiteIconButton(onAdd) { Icon(ChatIcons.Plus, labels.addFiles, Modifier.size(LitePlatform.IconNav)) }
                    }
                    Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) { toolbar?.invoke(this) }
                    IconButton(
                        if (writing) onStop else onSend,
                        enabled = writing || canSend,
                        colors = IconButtonDefaults.iconButtonColors(
                            containerColor = if (writing) colors.inverse else colors.primary,
                            contentColor = if (writing) colors.bg else colors.primaryFg,
                            disabledContainerColor = colors.muted,
                            disabledContentColor = colors.fgSubtle,
                        ),
                    ) {
                        Icon(
                            if (writing) ChatIcons.Stop else ChatIcons.ArrowUp,
                            if (writing) labels.stop else labels.send,
                            Modifier.size(LitePlatform.IconControl),
                        )
                    }
                }
            }
        }
        if (message != null) {
            Text(
                message,
                Modifier.padding(horizontal = LiteSpace.S1).semantics { liveRegion = LiveRegionMode.Polite },
                color = colors.fgMuted,
                style = MaterialTheme.typography.bodySmall,
            )
        }
    }
}

public enum class LiteAttachmentStatus { Ready, Uploading, Error }

/**
 * A file or image that goes with a message.
 *
 * @param type what it is, such as "PDF"; the end of the name when left out.
 * @param size in bytes.
 * @param progress of the upload, from 0 to 1.
 * @param error what went wrong, in place of the type and size.
 * @param thumbnail a small picture of an image or page; an icon of a file when left out.
 * @param onClick opens the file.
 * @param onRetry shows Try again after an error.
 * @param onRemove shows Remove. Leave it out once the message is sent.
 */
@Composable
public fun LiteAttachment(
    name: String,
    modifier: Modifier = Modifier,
    type: String? = null,
    size: Long? = null,
    status: LiteAttachmentStatus = LiteAttachmentStatus.Ready,
    progress: Float? = null,
    error: String? = null,
    thumbnail: (@Composable () -> Unit)? = null,
    onClick: (() -> Unit)? = null,
    onRetry: (() -> Unit)? = null,
    onRemove: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val context = LocalContext.current
    val failed = status == LiteAttachmentStatus.Error
    val details = when (status) {
        LiteAttachmentStatus.Uploading -> listOfNotNull(labels.uploading, progress?.let(::percent)).joinToString(" ")
        LiteAttachmentStatus.Error -> error ?: labels.uploadFailed
        LiteAttachmentStatus.Ready -> listOfNotNull(
            type ?: name.substringAfterLast('.', "").uppercase().ifEmpty { null },
            size?.let { Formatter.formatShortFileSize(context, it) },
        ).joinToString(" · ").ifEmpty { null }
    }
    Surface(
        modifier.width(260.dp),
        shape = RoundedCornerShape(LitePlatform.RadiusCard),
        color = colors.bg,
        contentColor = colors.fg,
        border = BorderStroke(LiteBorder.Default, if (failed) colors.danger else colors.line),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Row(
                Modifier
                    .weight(1f)
                    .then(if (onClick == null) Modifier else Modifier.clickable(role = Role.Button, onClick = onClick))
                    .padding(LiteSpace.S2)
                    .semantics(mergeDescendants = true) {
                        // Every percent would be too much; the start, the end and an error are enough.
                        if (status != LiteAttachmentStatus.Uploading) liveRegion = LiveRegionMode.Polite
                    },
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                when {
                    status == LiteAttachmentStatus.Uploading -> IconTile(null, size = 44.dp)
                    failed -> IconTile(ChatIcons.WarningCircle, size = 44.dp, container = colors.dangerSubtle, tint = colors.danger)
                    thumbnail != null -> Box(Modifier.size(44.dp).clip(RoundedCornerShape(LiteRadius.Md)), Alignment.Center) { thumbnail() }
                    else -> IconTile(ChatIcons.FileText, size = 44.dp)
                }
                NameAndDetails(
                    name,
                    details,
                    Modifier.weight(1f),
                    if (failed) colors.danger else colors.fgMuted,
                    nameLines = 1,
                    // Keeps the end of the name, such as .pdf, in view.
                    nameOverflow = TextOverflow.MiddleEllipsis,
                )
            }
            if (failed && onRetry != null) {
                LiteIconButton(onRetry, Modifier.width(LiteSpace.S10)) {
                    Icon(ChatIcons.Retry, labels.retry, Modifier.size(LitePlatform.IconInline))
                }
            }
            if (onRemove != null) {
                LiteIconButton(onRemove, Modifier.width(LiteSpace.S10)) {
                    Icon(ChatIcons.Cancel, labels.remove(name), Modifier.size(LitePlatform.IconInline))
                }
            }
        }
    }
}

private fun percent(fraction: Float): String = NumberFormat.getPercentInstance().format(fraction.coerceIn(0f, 1f))

public enum class LiteSuggestionsLayout {
    /** Chips that wrap, above the text field. */
    Row,

    /** Rows with a line between them, for an empty conversation. */
    List,
}

/** Short prompts to start with or to go on. Each starts with a verb and can be sent as it is. */
@Composable
public fun LiteSuggestions(
    suggestions: List<String>,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
    layout: LiteSuggestionsLayout = LiteSuggestionsLayout.Row,
) {
    if (layout == LiteSuggestionsLayout.Row) {
        FlowRow(modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
            for (text in suggestions) LiteSuggestionChip({ onSelect(text) }, { Text(text) })
        }
        return
    }
    Column(modifier.fillMaxWidth()) {
        suggestions.forEachIndexed { index, text ->
            if (index > 0) LiteHorizontalDivider()
            Row(
                Modifier
                    .fillMaxWidth()
                    .clickable(role = Role.Button) { onSelect(text) }
                    .heightIn(min = 52.dp)
                    .padding(horizontal = LiteSpace.S1, vertical = LiteSpace.S2),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(ChatIcons.ArrowRight, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = LiteTheme.colors.fgMuted)
                Text(text, color = LiteTheme.colors.fg, style = MaterialTheme.typography.bodyLarge)
            }
        }
    }
}

/** A model people can choose: say in [description] what it is good at. */
@Immutable
public class LiteModel(public val id: String, public val name: String, public val description: String? = null)

/** The model that answers. Opens a sheet with all [models]. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteModelPicker(
    models: List<LiteModel>,
    selectedId: String,
    onSelect: (String) -> Unit,
    modifier: Modifier = Modifier,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val current = models.firstOrNull { it.id == selectedId }?.name.orEmpty()
    var open by rememberSaveable { mutableStateOf(false) }
    Row(
        modifier
            .clip(RoundedCornerShape(LiteRadius.Lg))
            .clickable(role = Role.DropdownList) { open = true }
            .heightIn(min = LitePlatform.SizeTarget)
            .padding(horizontal = LiteSpace.S3)
            .semantics(mergeDescendants = true) { contentDescription = "${labels.model}, $current" },
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            current,
            Modifier.weight(1f, fill = false).clearAndSetSemantics {},
            color = colors.fg,
            style = MaterialTheme.typography.labelLarge,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
        )
        Icon(ChatIcons.ChevronDown, contentDescription = null, modifier = Modifier.size(LitePlatform.IconInline), tint = colors.fgMuted)
    }
    if (!open) return
    val sheet = rememberModalBottomSheetState()
    val scope = rememberCoroutineScope()
    LiteModalBottomSheet({ open = false }, sheetState = sheet) {
        Column(Modifier.selectableGroup().padding(horizontal = LiteSpace.S2).padding(bottom = LiteSpace.S2)) {
            for (model in models) {
                val on = model.id == selectedId
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(LiteRadius.Lg))
                        .background(if (on) colors.muted else Color.Transparent)
                        .selectable(on, role = Role.RadioButton) {
                            onSelect(model.id)
                            scope.launch { sheet.hide() }.invokeOnCompletion { open = false }
                        }
                        .heightIn(min = LitePlatform.SizeTarget)
                        .padding(horizontal = LiteSpace.S3, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    NameAndDetails(model.name, model.description, Modifier.weight(1f))
                    if (on) Icon(CheckIcon, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = colors.link)
                }
            }
        }
    }
}

public enum class LiteContextMeterVariant {
    /** A small ring with the percentage, for the toolbar of [LitePromptInput]. */
    Ring,

    /** A bar with the amounts, for a sheet or a settings screen. */
    Bar,
}

/** How much of the memory of a conversation is used, in tokens. Turns to a warning at 80% and to danger when it is full. */
@Composable
public fun LiteContextMeter(
    used: Long,
    total: Long,
    modifier: Modifier = Modifier,
    variant: LiteContextMeterVariant = LiteContextMeterVariant.Ring,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val fraction = contextFraction(used, total)
    val color = when {
        fraction >= 1f -> colors.danger
        fraction >= 0.8f -> colors.warning
        else -> colors.primary
    }
    val meter = Modifier.clearAndSetSemantics {
        contentDescription = labels.context
        stateDescription = percent(fraction)
        progressBarRangeInfo = ProgressBarRangeInfo(fraction, 0f..1f)
    }
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        if (variant == LiteContextMeterVariant.Ring) {
            Row(
                meter.heightIn(min = 28.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CircularProgressIndicator(
                    { fraction },
                    Modifier.size(LiteSpace.S5),
                    color = color,
                    strokeWidth = 3.dp,
                    trackColor = colors.lineStrong,
                    strokeCap = StrokeCap.Butt,
                    gapSize = 0.dp,
                )
                Text(percent(fraction), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
        } else {
            Column(meter.widthIn(max = 320.dp).weight(1f, fill = false), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Row(Modifier.fillMaxWidth()) {
                    Text(labels.context, Modifier.weight(1f), color = colors.fg, style = MaterialTheme.typography.bodySmall)
                    Text(
                        labels.contextAmount(shortCount(used), shortCount(total)),
                        color = colors.fgMuted,
                        style = MaterialTheme.typography.bodySmall,
                    )
                }
                LinearProgressIndicator(
                    { fraction },
                    Modifier.fillMaxWidth().clip(CircleShape),
                    color = color,
                    trackColor = colors.lineStrong,
                    gapSize = 0.dp,
                    drawStopIndicator = {},
                )
            }
        }
        // Read once when it gets high and once when it is full, not on every message.
        if (fraction >= 0.8f) Announcement(if (fraction >= 1f) labels.contextFull else labels.contextHigh)
    }
}

internal fun contextFraction(used: Long, total: Long): Float = if (total <= 0) 0f else (used.toFloat() / total).coerceIn(0f, 1f)

/** 64000 as "64k" and 1200000 as "1.2M". */
internal fun shortCount(count: Long): String {
    val (value, unit) = when {
        count >= 1_000_000 -> count / 1_000_000.0 to "M"
        count >= 1_000 -> count / 1_000.0 to "k"
        else -> count.toDouble() to ""
    }
    return NumberFormat.getNumberInstance().apply { maximumFractionDigits = if (value < 10) 1 else 0 }.format(value) + unit
}
