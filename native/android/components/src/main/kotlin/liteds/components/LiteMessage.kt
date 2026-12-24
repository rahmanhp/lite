package liteds.components

import android.content.ClipData
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.StartOffset
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.keyframes
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.InlineTextContent
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.ClipEntry
import androidx.compose.ui.platform.LocalClipboard
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.Placeholder
import androidx.compose.ui.text.PlaceholderVerticalAlign
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

public enum class LiteMessageFrom {
    /** The person, in a bubble at the end side. */
    User,

    /** The assistant, over the full width, because replies are long. */
    Assistant,
}

public enum class LiteMessageStatus {
    Done,

    /** The text still grows. */
    Writing,

    /** The reply stopped. The text that did arrive stays. */
    Error,
}

/**
 * One turn in a conversation. For lists, code and tables, use the one with a content slot.
 *
 * @param error what went wrong, shown while [status] is [LiteMessageStatus.Error].
 * @param onRetry shows Try again after an error.
 * @param actions a row under a finished reply, such as [LiteMessageActions].
 */
@Composable
public fun LiteMessage(
    text: String,
    modifier: Modifier = Modifier,
    from: LiteMessageFrom = LiteMessageFrom.Assistant,
    status: LiteMessageStatus = LiteMessageStatus.Done,
    error: String? = null,
    onRetry: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
) {
    LiteMessage(AnnotatedString(text), modifier, from, status, error, onRetry, actions)
}

/** In one row that wraps. The first icon, not its touch target, lines up with the text. */
@Composable
private fun Actions(content: @Composable () -> Unit) {
    FlowRow(Modifier.offset(x = -(LitePlatform.SizeTarget - LitePlatform.IconControl) / 2)) { content() }
}

/** One turn in a conversation, with links and styles in its [text], such as from Markdown. */
@Composable
public fun LiteMessage(
    text: AnnotatedString,
    modifier: Modifier = Modifier,
    from: LiteMessageFrom = LiteMessageFrom.Assistant,
    status: LiteMessageStatus = LiteMessageStatus.Done,
    error: String? = null,
    onRetry: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
) {
    LiteMessage(modifier, from, status, error, onRetry, actions, cursorInContent = true) {
        if (status == LiteMessageStatus.Writing) {
            val color = LiteTheme.colors.fg
            val cursor = InlineTextContent(Placeholder(14.sp, 8.sp, PlaceholderVerticalAlign.TextCenter)) {
                Box(Modifier.padding(start = 6.dp).size(LiteSpace.S2).clip(CircleShape).background(color))
            }
            Text(
                buildAnnotatedString {
                    append(text)
                    // The space is what screen readers get for the dot.
                    appendInlineContent("cursor", " ")
                },
                inlineContent = mapOf("cursor" to cursor),
            )
        } else if (text.isNotEmpty()) {
            Text(text)
        }
    }
}

/** One turn in a conversation, with your own [content]: paragraphs, code, tables or files. */
@Composable
public fun LiteMessage(
    modifier: Modifier = Modifier,
    from: LiteMessageFrom = LiteMessageFrom.Assistant,
    status: LiteMessageStatus = LiteMessageStatus.Done,
    error: String? = null,
    onRetry: (() -> Unit)? = null,
    actions: (@Composable () -> Unit)? = null,
    content: @Composable () -> Unit,
) {
    LiteMessage(modifier, from, status, error, onRetry, actions, cursorInContent = false, content)
}

@Composable
private fun LiteMessage(
    modifier: Modifier,
    from: LiteMessageFrom,
    status: LiteMessageStatus,
    error: String?,
    onRetry: (() -> Unit)?,
    actions: (@Composable () -> Unit)?,
    cursorInContent: Boolean,
    content: @Composable () -> Unit,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteChatLabels.current
    val body = MaterialTheme.typography.bodyLarge
    val failure: @Composable () -> Unit = {
        if (status == LiteMessageStatus.Error) {
            if (error != null) {
                Text(
                    error,
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    color = colors.danger,
                    style = MaterialTheme.typography.bodyMedium,
                )
            }
            if (onRetry != null) LiteButton(onRetry, variant = LiteButtonVariant.Outlined) { Text(labels.retry) }
        }
    }
    if (from == LiteMessageFrom.User) {
        Column(
            modifier.fillMaxWidth().semantics { isTraversalGroup = true },
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
            horizontalAlignment = Alignment.End,
        ) {
            // The empty part keeps a bubble at 80% of the width at most.
            Row(Modifier.fillMaxWidth(0.8f), horizontalArrangement = Arrangement.End) {
                // Lets people who use TalkBack jump from question to question.
                Box(Modifier.size(1.dp).semantics { contentDescription = labels.you; heading() })
                Column(
                    Modifier
                        .clip(RoundedCornerShape(LiteRadius.Xl))
                        .background(colors.muted)
                        .padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
                ) {
                    WithText(body, colors.fg) { SelectionContainer { Column { content() } } }
                }
            }
            failure()
            if (status == LiteMessageStatus.Done && actions != null) Actions(actions)
        }
        return
    }
    Row(
        modifier.fillMaxWidth().semantics { isTraversalGroup = true },
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
    ) {
        AssistantMark()
        Column(
            Modifier.weight(1f).padding(top = 2.dp).semantics {
                // Read once the reply is complete, not word by word.
                if (status == LiteMessageStatus.Writing) stateDescription = labels.writing else liveRegion = LiveRegionMode.Polite
            },
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S2),
        ) {
            WithText(body, colors.fg) {
                SelectionContainer { Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) { content() } }
            }
            if (status == LiteMessageStatus.Writing && !cursorInContent) {
                Box(Modifier.size(LiteSpace.S2).clip(CircleShape).background(colors.fg))
            }
            failure()
            if (status == LiteMessageStatus.Done && actions != null) Actions(actions)
        }
    }
}

/** Three moving dots, for the wait before the first words of a reply. [label] adds a word next to them. */
@Composable
public fun LiteTypingIndicator(modifier: Modifier = Modifier, label: String? = null) {
    val colors = LiteTheme.colors
    val name = label ?: LocalLiteChatLabels.current.typing
    val transition = rememberInfiniteTransition(label = "typing")
    Row(
        modifier
            .clip(RoundedCornerShape(LiteRadius.Xl))
            .background(colors.muted)
            .heightIn(min = LiteSpace.S10)
            .padding(horizontal = LiteSpace.S4)
            .semantics(mergeDescendants = true) {
                liveRegion = LiveRegionMode.Polite
                contentDescription = name
            },
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Row(horizontalArrangement = Arrangement.spacedBy(5.dp)) {
            repeat(3) { dot ->
                val rise by transition.animateFloat(
                    initialValue = 0f,
                    targetValue = 0f,
                    animationSpec = infiniteRepeatable(
                        keyframes {
                            durationMillis = LitePlatform.MotionLoop
                            0f at 0
                            1f at LitePlatform.MotionLoop / 5 using LinearEasing
                            0f at LitePlatform.MotionLoop * 2 / 5
                        },
                        RepeatMode.Restart,
                        StartOffset(dot * LitePlatform.MotionLoop / 10),
                    ),
                    label = "dot",
                )
                Box(
                    Modifier
                        .size(7.dp)
                        .graphicsLayer {
                            translationY = -rise * 4.dp.toPx()
                            alpha = 0.4f + rise * 0.6f
                        }
                        .clip(CircleShape)
                        .background(colors.fgMuted),
                )
            }
        }
        if (label != null) Text(label, color = colors.fgMuted, style = MaterialTheme.typography.bodyLarge)
    }
}

public enum class LiteMessageRating { Good, Bad }

/**
 * Copy, rate and retry, under a finished reply.
 *
 * @param text what Copy puts on the clipboard.
 * @param onRatingChange shows the thumbs. Gets null when people take their rating back.
 * @param onRetry shows Try again, which asks for a new version.
 */
@Composable
public fun LiteMessageActions(
    text: String,
    modifier: Modifier = Modifier,
    rating: LiteMessageRating? = null,
    onRatingChange: ((LiteMessageRating?) -> Unit)? = null,
    onRetry: (() -> Unit)? = null,
) {
    val labels = LocalLiteChatLabels.current
    val clipboard = LocalClipboard.current
    val scope = rememberCoroutineScope()
    var copies by remember { mutableIntStateOf(0) }
    LaunchedEffect(copies) {
        if (copies > 0) {
            delay(2000)
            copies = 0
        }
    }
    Row(modifier) {
        LiteIconButton({
            scope.launch {
                clipboard.setClipEntry(ClipEntry(ClipData.newPlainText(labels.copy, text)))
                copies++
            }
        }) {
            Icon(
                if (copies > 0) CheckIcon else ChatIcons.Copy,
                if (copies > 0) labels.copied else labels.copy,
                Modifier.size(LitePlatform.IconControl),
                if (copies > 0) LiteTheme.colors.success else LiteTheme.colors.fgMuted,
            )
        }
        if (onRatingChange != null) {
            for (value in LiteMessageRating.entries) {
                val good = value == LiteMessageRating.Good
                LiteIconToggleButton(rating == value, { onRatingChange(if (it) value else null) }) {
                    Box(
                        Modifier
                            .size(LiteSpace.S10)
                            .clip(RoundedCornerShape(LiteRadius.Lg))
                            .background(if (rating == value) LiteTheme.colors.primarySubtle else Color.Transparent),
                        Alignment.Center,
                    ) {
                        Icon(
                            if (good) ChatIcons.ThumbUp else ChatIcons.ThumbDown,
                            if (good) labels.goodReply else labels.badReply,
                            Modifier.size(LitePlatform.IconControl),
                        )
                    }
                }
            }
        }
        if (onRetry != null) {
            LiteIconButton(onRetry) { Icon(ChatIcons.Retry, labels.retry, Modifier.size(LitePlatform.IconControl)) }
        }
    }
}

/**
 * Moves between versions of a message after a retry or an edit. Shows nothing for a single version.
 *
 * @param index the version on screen, from 0.
 */
@Composable
public fun LiteBranchSwitcher(index: Int, count: Int, onIndexChange: (Int) -> Unit, modifier: Modifier = Modifier) {
    if (count < 2) return
    val labels = LocalLiteChatLabels.current
    val previous = { if (index > 0) onIndexChange(index - 1) }
    val next = { if (index < count - 1) onIndexChange(index + 1) }
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        LiteIconButton(previous, enabled = index > 0) {
            Icon(ChatIcons.ChevronLeft, labels.previousVersion, Modifier.size(LitePlatform.IconControl))
        }
        Text(
            labels.version(index + 1, count),
            Modifier.semantics {
                liveRegion = LiveRegionMode.Polite
                customActions = listOf(
                    CustomAccessibilityAction(labels.previousVersion) { previous(); index > 0 },
                    CustomAccessibilityAction(labels.nextVersion) { next(); index < count - 1 },
                )
            },
            color = LiteTheme.colors.fgMuted,
            style = MaterialTheme.typography.bodySmall,
        )
        LiteIconButton(next, enabled = index < count - 1) {
            Icon(ChatIcons.ChevronRight, labels.nextVersion, Modifier.size(LitePlatform.IconControl))
        }
    }
}
