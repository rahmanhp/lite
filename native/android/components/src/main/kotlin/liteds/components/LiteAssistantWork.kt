package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.DisableSelection
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.collapse
import androidx.compose.ui.semantics.expand
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** Makes the whole header a button that says if its details are open. */
@Composable
internal fun Modifier.disclosure(open: Boolean, onOpenChange: (Boolean) -> Unit): Modifier {
    val labels = LocalLiteChatLabels.current
    return clickable(onClickLabel = if (open) labels.collapse else labels.expand, role = Role.Button) { onOpenChange(!open) }
        .semantics {
            if (open) collapse { onOpenChange(false); true } else expand { onOpenChange(true); true }
        }
}

@Composable
internal fun Details(open: Boolean, modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    val time = LitePlatform.MotionSlow
    AnimatedVisibility(
        open,
        enter = expandVertically(tween(time)) + fadeIn(tween(time)),
        exit = shrinkVertically(tween(time)) + fadeOut(tween(time)),
    ) {
        Column(modifier, content = content)
    }
}

@Composable
internal fun Chevron(open: Boolean) {
    Icon(
        if (open) ChatIcons.ChevronUp else ChatIcons.ChevronDown,
        contentDescription = null,
        modifier = Modifier.size(LitePlatform.IconInline),
        tint = LiteTheme.colors.fgMuted,
    )
}

public enum class LiteReasoningStatus { Thinking, Done }

/**
 * What the assistant thinks before it replies. The steps close by themselves when it is done, unless people opened them.
 *
 * @param seconds how long it took, for the label once it is done.
 * @param content a clear summary of the thinking, one `Text` per step.
 */
@Composable
public fun LiteReasoning(
    status: LiteReasoningStatus,
    modifier: Modifier = Modifier,
    seconds: Int? = null,
    initiallyOpen: Boolean = false,
    content: @Composable ColumnScope.() -> Unit,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val thinking = status == LiteReasoningStatus.Thinking
    var open by rememberSaveable { mutableStateOf(initiallyOpen) }
    var chosen by rememberSaveable { mutableStateOf(false) }
    var thought by rememberSaveable { mutableStateOf(thinking) }
    LaunchedEffect(thinking) {
        if (thinking) thought = true else if (thought && !chosen) open = false
    }
    Column(modifier.fillMaxWidth()) {
        DisableSelection {
            Row(
                Modifier
                    .clip(RoundedCornerShape(LiteRadius.Md))
                    .disclosure(open) {
                        open = it
                        chosen = true
                    }
                    .heightIn(min = LitePlatform.SizeTarget),
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                if (thinking) {
                    Working()
                } else {
                    Icon(ChatIcons.Brain, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = colors.fgMuted)
                }
                Text(
                    if (thinking) labels.thinking else if (seconds == null) labels.thought else labels.thoughtFor(seconds),
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = colors.fgMuted,
                    style = MaterialTheme.typography.bodyLarge,
                )
                Chevron(open)
            }
        }
        Details(open) {
            Row(Modifier.padding(top = LiteSpace.S1).height(IntrinsicSize.Min)) {
                Box(Modifier.width(LiteBorder.Strong).fillMaxHeight().background(colors.line))
                WithText(MaterialTheme.typography.bodyMedium, colors.fgMuted) {
                    Column(
                        Modifier.weight(1f).padding(start = LiteSpace.S4),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        content = content,
                    )
                }
            }
        }
    }
}

public enum class LiteToolCallStatus { Running, Done, Error }

/**
 * One thing the assistant does with a tool.
 *
 * @param name what it does in plain words, such as "Search files".
 * @param details what it is doing, what came out, or what went wrong.
 * @param input the exact data, for people who want to check it. Opens under the card's header, with [output].
 * @param onRetry shows Try again after an error.
 */
@Composable
public fun LiteToolCall(
    name: String,
    modifier: Modifier = Modifier,
    status: LiteToolCallStatus = LiteToolCallStatus.Running,
    details: String? = null,
    input: String? = null,
    output: String? = null,
    initiallyOpen: Boolean = false,
    onRetry: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val error = status == LiteToolCallStatus.Error
    val hasMore = input != null || output != null
    var open by rememberSaveable { mutableStateOf(initiallyOpen) }
    ChatCard(modifier) {
        DisableSelection {
            Row(
                Modifier.fillMaxWidth().then(if (hasMore) Modifier.disclosure(open) { open = it } else Modifier),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Row(
                    Modifier
                        .weight(1f)
                        .padding(horizontal = 14.dp, vertical = LiteSpace.S3)
                        .semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconTile(
                        when (status) {
                            LiteToolCallStatus.Running -> null
                            LiteToolCallStatus.Done -> ChatIcons.Wrench
                            LiteToolCallStatus.Error -> ChatIcons.WarningCircle
                        },
                        container = if (error) colors.dangerSubtle else colors.muted,
                        tint = if (error) colors.danger else colors.fgMuted,
                    )
                    NameAndDetails(name, details, Modifier.weight(1f), if (error) colors.danger else colors.fgMuted)
                }
                if (error && onRetry != null) {
                    LiteButton(onRetry, Modifier.padding(end = 14.dp), variant = LiteButtonVariant.Outlined) { Text(labels.retry) }
                }
                if (hasMore) Box(Modifier.padding(end = 14.dp)) { Chevron(open) }
            }
        }
        if (hasMore) {
            Details(open && hasMore, Modifier.padding(start = 14.dp, end = 14.dp, bottom = LiteSpace.S3)) {
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    if (input != null) RawData(labels.input, input)
                    if (output != null) RawData(labels.output, output)
                }
            }
        }
    }
}

@Composable
private fun RawData(label: String, text: String) {
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
        Text(label, color = LiteTheme.colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        Box(
            Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(LiteRadius.Md))
                .background(LiteTheme.colors.surface)
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 10.dp, vertical = LiteSpace.S2),
        ) {
            SelectionContainer {
                Text(text, color = LiteTheme.colors.fg, style = MaterialTheme.typography.bodyMedium.copy(fontFamily = FontFamily.Monospace))
            }
        }
    }
}

public enum class LiteApprovalStatus {
    /** The assistant stops until there is an answer. */
    Waiting,
    Approved,
    Denied,
}

public enum class LiteApprovalScope { Once, Always }

/**
 * Asks for a yes before the assistant does something that matters. The buttons go away once [status] has the answer.
 *
 * @param title the action as a short question, such as "Send this email?".
 * @param details who or what it touches, and if it can be undone.
 * @param result what was chosen, such as "Allowed once, at 9:41".
 * @param allowAlways false for actions that need a yes every time, such as a payment.
 */
@Composable
public fun LiteApproval(
    title: String,
    onAllow: (LiteApprovalScope) -> Unit,
    onDeny: () -> Unit,
    modifier: Modifier = Modifier,
    details: String? = null,
    status: LiteApprovalStatus = LiteApprovalStatus.Waiting,
    result: String? = null,
    allowAlways: Boolean = true,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val waiting = status == LiteApprovalStatus.Waiting
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Column(CardPadding, verticalArrangement = Arrangement.spacedBy(LiteSpace.S4)) {
            Row(
                Modifier.fillMaxWidth().semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
                verticalAlignment = if (waiting) Alignment.Top else Alignment.CenterVertically,
            ) {
                when (status) {
                    LiteApprovalStatus.Waiting -> IconTile(ChatIcons.ShieldCheck, container = colors.warningSubtle, tint = colors.warning)
                    LiteApprovalStatus.Approved -> IconTile(CheckIcon, container = colors.successSubtle, tint = colors.success)
                    LiteApprovalStatus.Denied -> IconTile(ChatIcons.Cancel)
                }
                NameAndDetails(
                    title,
                    when (status) {
                        LiteApprovalStatus.Waiting -> details
                        LiteApprovalStatus.Approved -> result ?: labels.allowed
                        LiteApprovalStatus.Denied -> result ?: labels.notAllowed
                    },
                    Modifier.weight(1f),
                )
            }
            if (waiting) {
                Column {
                    LiteButton({ onAllow(LiteApprovalScope.Once) }, Modifier.fillMaxWidth()) { Text(labels.allowOnce) }
                    if (allowAlways) {
                        LiteButton({ onAllow(LiteApprovalScope.Always) }, Modifier.fillMaxWidth(), LiteButtonVariant.Outlined) {
                            Text(labels.alwaysAllow)
                        }
                    }
                    LiteButton(onDeny, Modifier.fillMaxWidth(), LiteButtonVariant.Text) { Text(labels.doNotAllow) }
                }
            }
        }
    }
}

/**
 * A question from the assistant with ready answers. After the answer only the question and what was chosen stay.
 *
 * @param answers two to four, with the one you recommend first.
 * @param multiple more than one answer can be on.
 * @param answered the answers of a question that was answered before; empty when it was skipped.
 * @param onSkip shows Skip, which lets the assistant choose.
 */
@Composable
public fun LiteClarifyingQuestion(
    question: String,
    answers: List<String>,
    onSend: (List<String>) -> Unit,
    modifier: Modifier = Modifier,
    multiple: Boolean = false,
    answered: List<String>? = null,
    onSkip: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    var chosen by rememberSaveable { mutableStateOf(listOf<Int>()) }
    var sent by rememberSaveable { mutableStateOf<List<String>?>(null) }
    val result = answered ?: sent
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Column(CardPadding, verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Text(question, Modifier.semantics { heading() }, color = colors.fg, style = MaterialTheme.typography.titleMedium)
            if (result != null) {
                Row(
                    Modifier.semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite },
                    horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (result.isNotEmpty()) {
                        Icon(CheckIcon, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = colors.success)
                    }
                    Text(
                        result.joinToString().ifEmpty { labels.skipped },
                        color = colors.fgMuted,
                        style = MaterialTheme.typography.bodyLarge,
                    )
                }
                return@Column
            }
            Column(
                if (multiple) Modifier else Modifier.selectableGroup(),
                verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            ) {
                answers.forEachIndexed { index, answer ->
                    val on = index in chosen
                    DisableSelection {
                        Answer(
                            answer,
                            on,
                            if (multiple) {
                                Modifier.toggleable(on, role = Role.Checkbox) { chosen = if (it) chosen + index else chosen - index }
                            } else {
                                Modifier.selectable(on, role = Role.RadioButton) { chosen = listOf(index) }
                            },
                        )
                    }
                }
            }
            Row(Modifier.fillMaxWidth()) {
                if (onSkip != null) {
                    LiteButton({ sent = emptyList(); onSkip() }, variant = LiteButtonVariant.Text) { Text(labels.skip) }
                }
                Spacer(Modifier.weight(1f))
                LiteButton(
                    {
                        // In the order of the answers, not of the taps.
                        val picked = chosen.sorted().map(answers::get)
                        sent = picked
                        onSend(picked)
                    },
                    enabled = chosen.isNotEmpty(),
                ) { Text(labels.send) }
            }
        }
    }
}

@Composable
private fun Answer(text: String, on: Boolean, choice: Modifier) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LiteRadius.Lg)
    Row(
        Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(if (on) colors.primarySubtle else colors.bg)
            .border(BorderStroke(LiteBorder.Default, if (on) colors.link else colors.line), shape)
            .then(choice)
            .heightIn(min = LitePlatform.SizeTarget)
            .padding(horizontal = 14.dp, vertical = LiteSpace.S2),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(text, Modifier.weight(1f), color = colors.fg, style = MaterialTheme.typography.bodyLarge)
        if (on) Icon(CheckIcon, contentDescription = null, modifier = Modifier.size(LitePlatform.IconControl), tint = colors.link)
    }
}
