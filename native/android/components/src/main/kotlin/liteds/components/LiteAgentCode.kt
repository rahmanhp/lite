package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import liteds.tokens.LiteBorder
import liteds.tokens.LiteColors
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

@Composable
private fun codeStyle(): TextStyle = MaterialTheme.typography.bodyMedium.copy(fontFamily = FontFamily.Monospace, fontSize = 13.sp, lineHeight = 20.sp)

public enum class LiteDiffView {
    /** Removed and added lines under each other. For phones. */
    OneColumn,

    /** Before on the left and after on the right, where there is room. */
    SideBySide,
}

public enum class LiteDiffStatus { Waiting, Accepted, Rejected }

/**
 * What changed in a file. It compares two texts line by line and marks the changed part of a line; long stretches without
 * changes are folded.
 *
 * @param name path of the file.
 * @param onViewChange shows the switch between the two views.
 * @param context lines without changes that stay visible around a change.
 * @param status shows Accept and Reject while it waits. After an answer, the header says which one.
 */
@Composable
public fun LiteDiffViewer(
    name: String,
    before: String,
    after: String,
    modifier: Modifier = Modifier,
    view: LiteDiffView = LiteDiffView.OneColumn,
    onViewChange: ((LiteDiffView) -> Unit)? = null,
    context: Int = 3,
    status: LiteDiffStatus? = null,
    onAccept: () -> Unit = {},
    onReject: () -> Unit = {},
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val lines = remember(before, after) { diffLines(before, after) }
    val parts = remember(lines, context) { foldLines(lines, context) }
    var open by rememberSaveable(before, after) { mutableStateOf(emptyList<Int>()) }
    val added = lines.count { it.kind == DiffKind.Add }
    val removed = lines.count { it.kind == DiffKind.Remove }
    val split = view == LiteDiffView.SideBySide
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Row(
            Modifier.fillMaxWidth().background(colors.surface).heightIn(min = LitePlatform.SizeTarget).padding(start = LiteSpace.S3, end = if (onViewChange == null) LiteSpace.S3 else LiteSpace.S1),
            Arrangement.spacedBy(LiteSpace.S2),
            Alignment.CenterVertically,
        ) {
            Icon(AgentIcons.FileCode, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
            Text(
                name, Modifier.weight(1f).semantics { heading() }, colors.fg,
                overflow = TextOverflow.StartEllipsis, maxLines = 1, style = codeStyle(),
            )
            val counts = "${labels.linesAdded(added)}, ${labels.linesRemoved(removed)}"
            Row(Modifier.semantics(mergeDescendants = true) { contentDescription = counts }, Arrangement.spacedBy(6.dp)) {
                Text("+$added", Modifier.hidden(), colors.success, style = codeStyle())
                Text("−$removed", Modifier.hidden(), colors.danger, style = codeStyle())
            }
            if (onViewChange != null) {
                LiteIconButton({ onViewChange(if (split) LiteDiffView.OneColumn else LiteDiffView.SideBySide) }) {
                    Icon(if (split) AgentIcons.Rows else AgentIcons.Columns, if (split) labels.oneColumn else labels.sideBySide, Modifier.size(LitePlatform.IconControl))
                }
            }
        }
        HorizontalDivider(color = colors.line)
        if (added + removed == 0) {
            Text(
                labels.noChanges, Modifier.fillMaxWidth().padding(LiteSpace.S6), colors.fgMuted,
                textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium,
            )
        }
        SelectionContainer {
            Column {
                if (added + removed > 0) for (part in parts) {
                    if (part.hidden && part.from !in open) {
                        Box(
                            Modifier.fillMaxWidth().background(colors.surface).clickable(role = Role.Button) { open = open + part.from }.heightIn(min = LitePlatform.SizeTarget),
                            Alignment.Center,
                        ) { Text(labels.hiddenLines(part.lines.size), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall) }
                    } else if (split) {
                        for ((left, right) in pairLines(part.lines)) {
                            Row(Modifier.height(IntrinsicSize.Min)) {
                                DiffHalf(left, left?.old, Modifier.weight(1f))
                                Box(Modifier.width(LiteBorder.Default).fillMaxHeight().background(colors.line))
                                DiffHalf(right, right?.new, Modifier.weight(1f))
                            }
                        }
                    } else {
                        for (line in part.lines) DiffRow(line)
                    }
                }
            }
        }
        if (status != null) {
            HorizontalDivider(color = colors.line)
            Row(
                Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S1).heightIn(min = LitePlatform.SizeTarget),
                Arrangement.spacedBy(LiteSpace.S2, Alignment.End),
                Alignment.CenterVertically,
            ) {
                if (status == LiteDiffStatus.Waiting) {
                    LiteButton(onReject, variant = LiteButtonVariant.Text) { Text(labels.reject) }
                    LiteButton(onAccept) { Text(labels.accept) }
                } else {
                    val accepted = status == LiteDiffStatus.Accepted
                    if (accepted) Icon(CheckIcon, null, Modifier.size(LitePlatform.IconInline), colors.success)
                    Text(
                        if (accepted) labels.accepted else labels.rejected,
                        Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                        if (accepted) colors.success else colors.fgMuted,
                        style = MaterialTheme.typography.labelLarge,
                    )
                }
            }
        }
    }
}

private fun LiteColors.diff(kind: DiffKind?): Color = when (kind) {
    DiffKind.Add -> successSubtle
    DiffKind.Remove -> dangerSubtle
    DiffKind.Same -> Color.Transparent
    null -> surface
}

private fun LiteColors.marked(line: DiffLine): AnnotatedString = buildAnnotatedString {
    val mark = line.mark
    if (mark == null || mark.isEmpty()) {
        append(line.text.ifEmpty { " " })
        return@buildAnnotatedString
    }
    val tone = if (line.kind == DiffKind.Add) success else danger
    append(line.text.substring(0, mark.first))
    withStyle(SpanStyle(background = tone.copy(alpha = 0.2f))) { append(line.text.substring(mark)) }
    append(line.text.substring(mark.last + 1))
}

@Composable
private fun DiffRow(line: DiffLine) {
    val colors = LiteTheme.colors
    val spoken = line.spoken()
    Row(Modifier.fillMaxWidth().background(colors.diff(line.kind)).semantics(mergeDescendants = true) { contentDescription = spoken }) {
        LineNumber(line.new ?: line.old)
        Text(
            when (line.kind) { DiffKind.Add -> "+"; DiffKind.Remove -> "−"; DiffKind.Same -> " " },
            Modifier.width(LiteSpace.S5).hidden(),
            if (line.kind == DiffKind.Add) colors.success else colors.danger,
            textAlign = TextAlign.Center,
            style = codeStyle(),
        )
        Text(colors.marked(line), Modifier.weight(1f).padding(end = LiteSpace.S3), colors.fg, style = codeStyle())
    }
}

@Composable
private fun DiffHalf(line: DiffLine?, number: Int?, modifier: Modifier) {
    val colors = LiteTheme.colors
    val spoken = line?.spoken().orEmpty()
    Row(modifier.fillMaxHeight().background(colors.diff(line?.kind)).semantics(mergeDescendants = true) { contentDescription = spoken }) {
        LineNumber(number)
        Text(
            line?.let(colors::marked) ?: AnnotatedString(""), Modifier.weight(1f).padding(horizontal = LiteSpace.S2), colors.fg,
            style = codeStyle(),
        )
    }
}

@Composable
private fun DiffLine.spoken(): String {
    val labels = LocalLiteAgentLabels.current
    return when (kind) {
        DiffKind.Add -> "${labels.added}: $text"
        DiffKind.Remove -> "${labels.removed}: $text"
        DiffKind.Same -> text
    }
}

@Composable
private fun LineNumber(number: Int?, color: Color = LiteTheme.colors.fgMuted) {
    Text(
        number?.toString().orEmpty(), Modifier.width(LiteSpace.S10).padding(end = LiteSpace.S1).hidden(), color,
        fontSize = 12.sp, textAlign = TextAlign.End, maxLines = 1, style = codeStyle(),
    )
}

/**
 * One command of a [LiteTerminal].
 *
 * @param output what the command printed. Colors written as ANSI codes are shown with Lite colors.
 * @param exitCode 0 when it worked. Null while the command runs.
 */
@Immutable
public data class LiteTerminalEntry(
    public val id: String,
    public val command: String,
    public val output: String = "",
    public val exitCode: Int? = null,
)

/**
 * The commands an agent runs and what they print. It follows new lines while the end is in view, and stays where the reader
 * is after scrolling up. A cursor blinks while the last command runs.
 *
 * @param title text of the header, such as the folder.
 */
@Composable
public fun LiteTerminal(entries: List<LiteTerminalEntry>, modifier: Modifier = Modifier, title: String? = null, prompt: String = "$") {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val last = entries.lastOrNull()
    val running = last != null && last.exitCode == null
    val text = remember(entries, prompt) { entries.joinToString("\n") { "$prompt ${it.command}\n${plainText(it.output)}".trimEnd() } }
    val scroll = rememberScrollState()
    var following by remember { mutableStateOf(true) }
    LaunchedEffect(scroll.isScrollInProgress) { if (!scroll.isScrollInProgress) following = scroll.value >= scroll.maxValue - 24 }
    LaunchedEffect(scroll.maxValue) { if (following) scroll.scrollTo(scroll.maxValue) }
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Row(
            Modifier.fillMaxWidth().background(colors.surface).padding(start = LiteSpace.S3),
            Arrangement.spacedBy(LiteSpace.S2),
            Alignment.CenterVertically,
        ) {
            Icon(AgentIcons.Terminal, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
            Text(
                title ?: labels.terminal, Modifier.weight(1f).semantics { heading() }, colors.fg,
                overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.labelLarge,
            )
            if (last != null) {
                val code = last.exitCode
                StatusMark(if (code == null) LiteWorkStatus.Running else if (code == 0) LiteWorkStatus.Done else LiteWorkStatus.Error, size = 16.dp)
                Text(
                    if (code == null) labels.running else labels.finished(code),
                    Modifier.semantics { liveRegion = LiveRegionMode.Polite },
                    colors.fgMuted,
                    style = MaterialTheme.typography.bodySmall,
                )
            }
            CopyButton(text)
        }
        HorizontalDivider(color = colors.line)
        SelectionContainer(Modifier.background(colors.surface)) {
            Column(
                Modifier.fillMaxWidth().heightIn(max = 320.dp).verticalScroll(scroll).padding(LiteSpace.S4),
                Arrangement.spacedBy(LiteSpace.S3),
            ) {
                for (entry in entries) {
                    Column(Modifier.semantics(mergeDescendants = true) {}) {
                        Text(
                            buildAnnotatedString {
                                withStyle(SpanStyle(color = colors.link)) { append("$prompt ") }
                                withStyle(SpanStyle(fontWeight = FontWeight.Medium)) { append(entry.command) }
                            },
                            color = colors.fg,
                            style = codeStyle(),
                        )
                        if (entry.output.isNotEmpty()) {
                            Text(remember(entry.output, colors) { colors.ansi(entry.output.trimEnd()) }, color = colors.fg, style = codeStyle())
                        }
                    }
                }
                if (running) {
                    val light = pulsing()
                    Box(Modifier.size(LiteSpace.S2, LiteSpace.S4).graphicsLayer { alpha = if (light < 0.5f) 1f else 0f }.background(colors.fg))
                }
            }
        }
    }
}

/** Text with ANSI codes in Lite colors: colors, bold and dim. Every other code is dropped. */
private fun LiteColors.ansi(text: String): AnnotatedString = buildAnnotatedString {
    for (part in ansiParts(text)) {
        val color = when {
            part.dim -> fgMuted
            part.color == 31 -> danger
            part.color == 32 -> success
            part.color == 33 -> warning
            part.color == 34 || part.color == 35 -> link
            part.color == 36 -> info
            part.color == 90 -> fgMuted
            else -> Color.Unspecified
        }
        withStyle(SpanStyle(color = color, fontWeight = if (part.bold) FontWeight.SemiBold else null)) { append(part.text) }
    }
}

/**
 * The code around the place that failed, for a [LiteStackTrace].
 *
 * @param start number of the first line.
 * @param line the line that failed.
 */
@Immutable
public data class LiteStackExcerpt(public val code: String, public val start: Int, public val line: Int)

/**
 * An error people can act on: its name and message, the code that failed, then the calls that led to it. Calls inside
 * libraries are folded, so your own files stand out.
 *
 * @param stack the text of `Throwable.stackTraceToString()`, or the `stack` of a JavaScript error.
 * @param onOpen makes the calls in your own code buttons, for opening them in an editor.
 * @param isLibrary which calls are folded. Java, Kotlin, Android and packages from npm when left out.
 */
@Composable
public fun LiteStackTrace(
    stack: String,
    modifier: Modifier = Modifier,
    excerpt: LiteStackExcerpt? = null,
    onOpen: ((LiteStackFrame) -> Unit)? = null,
    isLibrary: (LiteStackFrame) -> Boolean = LiteStackFrame::isFromLibrary,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val error = remember(stack) { parseStack(stack) }
    var open by rememberSaveable(stack) { mutableStateOf(emptyList<Int>()) }
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Row(Modifier.padding(start = LiteSpace.S4, top = LiteSpace.S3, bottom = LiteSpace.S3, end = LiteSpace.S1), Arrangement.spacedBy(LiteSpace.S3)) {
            IconTile(ChatIcons.WarningCircle, container = colors.dangerSubtle, tint = colors.danger)
            Column(Modifier.weight(1f).semantics(mergeDescendants = true) { heading() }) {
                Text(error.name, color = colors.danger, style = MaterialTheme.typography.labelMedium)
                Text(error.message, color = colors.fg, style = MaterialTheme.typography.titleMedium)
            }
            CopyButton(stack)
        }
        if (excerpt != null) {
            HorizontalDivider(color = colors.line)
            Column(Modifier.fillMaxWidth().background(colors.surface).horizontalScroll(rememberScrollState()).padding(vertical = LiteSpace.S2).width(IntrinsicSize.Max)) {
                excerpt.code.lines().forEachIndexed { i, text ->
                    val failed = excerpt.start + i == excerpt.line
                    Row(Modifier.fillMaxWidth().background(if (failed) colors.dangerSubtle else Color.Transparent)) {
                        LineNumber(excerpt.start + i, if (failed) colors.danger else colors.fgMuted)
                        Text(text.ifEmpty { " " }, Modifier.padding(horizontal = LiteSpace.S2), colors.fg, softWrap = false, style = codeStyle())
                    }
                }
            }
        }
        if (error.frames.isNotEmpty()) {
            HorizontalDivider(color = colors.line)
            Column(Modifier.padding(vertical = LiteSpace.S1).semantics { contentDescription = labels.calls }) {
                var from = 0
                while (from < error.frames.size) {
                    val library = isLibrary(error.frames[from])
                    var to = from
                    while (to < error.frames.size && isLibrary(error.frames[to]) == library) to++
                    val group = error.frames.subList(from, to)
                    if (library) {
                        val key = from
                        val shown = key in open
                        Row(
                            Modifier.fillMaxWidth().disclosure(shown) { open = if (it) open + key else open - key }.heightIn(min = LitePlatform.SizeTarget).padding(horizontal = LiteSpace.S4),
                            Arrangement.spacedBy(LiteSpace.S1),
                            Alignment.CenterVertically,
                        ) {
                            Text(labels.libraryCalls(group.size), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
                            Chevron(shown)
                        }
                        Details(shown) { for (frame in group) FrameRow(frame, true, null) }
                    } else {
                        for (frame in group) FrameRow(frame, false, onOpen)
                    }
                    from = to
                }
            }
        }
    }
}

@Composable
private fun FrameRow(frame: LiteStackFrame, library: Boolean, onOpen: ((LiteStackFrame) -> Unit)?) {
    val colors = LiteTheme.colors
    Column(
        Modifier
            .fillMaxWidth()
            .then(if (onOpen == null) Modifier else Modifier.clickable(role = Role.Button) { onOpen(frame) }.heightIn(min = LitePlatform.SizeTarget))
            .semantics(mergeDescendants = true) {}
            .padding(horizontal = LiteSpace.S4, vertical = 6.dp),
        Arrangement.Center,
    ) {
        Text(
            frame.name ?: LocalLiteAgentLabels.current.anonymous,
            color = if (library) colors.fgMuted else colors.fg,
            fontWeight = if (library) null else FontWeight.Medium,
            style = codeStyle(),
        )
        Text(frame.place, color = if (onOpen == null) colors.fgMuted else colors.link, fontSize = 12.sp, style = codeStyle())
    }
}

public enum class LiteTestStatus { Passed, Failed, Skipped, Running }

/**
 * One test of a [LiteTestSuite].
 *
 * @param milliseconds how long it took.
 * @param error what went wrong. The first failed test opens by itself.
 */
@Immutable
public data class LiteTestCase(
    public val id: String,
    public val name: String,
    public val status: LiteTestStatus,
    public val milliseconds: Long? = null,
    public val error: String? = null,
)

/** The tests of one file. */
@Immutable
public data class LiteTestSuite(public val name: String, public val tests: List<LiteTestCase>)

/**
 * How a test run went: one sentence, a bar with the share of each result, and the tests by file. Failed tests open to their
 * error. The filters only show up for results that exist.
 *
 * @param onRerun shows the button after a failed run.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteTestResults(suites: List<LiteTestSuite>, modifier: Modifier = Modifier, onRerun: (() -> Unit)? = null) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val tests = suites.flatMap { it.tests }
    val counts = LiteTestStatus.entries.associateWith { status -> tests.count { it.status == status } }.filterValues { it > 0 }
    val failed = counts[LiteTestStatus.Failed] ?: 0
    val running = counts[LiteTestStatus.Running] ?: 0
    var chosen by rememberSaveable { mutableStateOf<LiteTestStatus?>(null) }
    // A filter without tests, after a new run, falls back to all.
    val filter = chosen?.takeIf { it in counts }
    val firstFailed = tests.find { it.status == LiteTestStatus.Failed }?.id
    var toggled by rememberSaveable { mutableStateOf(emptyList<String>()) }
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Column(CardPadding, Arrangement.spacedBy(LiteSpace.S3)) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
                StatusMark(
                    if (running > 0) LiteWorkStatus.Running else if (failed > 0) LiteWorkStatus.Error else LiteWorkStatus.Done,
                    size = LiteSpace.S6,
                )
                Text(
                    labels.testSummary(failed, running, tests.size),
                    Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite; heading() },
                    colors.fg,
                    style = MaterialTheme.typography.titleMedium,
                )
                val time = tests.sumOf { it.milliseconds ?: 0 }
                if (time > 0) Text(formatDuration(time), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
            }
            Row(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape), Arrangement.spacedBy(LiteBorder.Strong)) {
                for ((status, count) in counts) {
                    val share by animateFloatAsState(count.toFloat(), tween(LitePlatform.MotionSlower), label = "share")
                    Box(Modifier.weight(maxOf(share, 0.01f)).fillMaxHeight().background(colors.bar(status)))
                }
            }
            if (counts.size > 1) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2)) {
                    LiteFilterChip(filter == null, { chosen = null }, { Text("${labels.all} ${tests.size}") })
                    for ((status, count) in counts) LiteFilterChip(filter == status, { chosen = status }, { Text("${labels.of(status)} $count") })
                }
            }
            if (onRerun != null && failed > 0 && running == 0) {
                LiteButton(onRerun, variant = LiteButtonVariant.Outlined) { Text(labels.runFailedAgain) }
            }
        }
        for (suite in suites) {
            val list = suite.tests.filter { filter == null || it.status == filter }
            if (list.isEmpty()) continue
            HorizontalDivider(color = colors.line)
            Text(
                suite.name, Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S4, top = LiteSpace.S3, bottom = LiteSpace.S1).semantics { heading() },
                colors.fgMuted, fontSize = 12.sp, style = codeStyle(),
            )
            for (test in list) {
                // The first failed test starts open, all others closed.
                val open = (test.id == firstFailed) != (test.id in toggled)
                TestRow(test, open) { toggled = if (test.id in toggled) toggled - test.id else toggled + test.id }
            }
            Box(Modifier.height(LiteSpace.S2))
        }
    }
}

private fun LiteColors.bar(status: LiteTestStatus) = when (status) {
    LiteTestStatus.Passed -> success
    LiteTestStatus.Failed -> danger
    LiteTestStatus.Skipped -> fgSubtle
    LiteTestStatus.Running -> lineStrong
}

private fun LiteAgentLabels.of(status: LiteTestStatus) = when (status) {
    LiteTestStatus.Passed -> passed
    LiteTestStatus.Failed -> failed
    LiteTestStatus.Skipped -> skipped
    LiteTestStatus.Running -> running
}

@Composable
private fun TestRow(test: LiteTestCase, open: Boolean, toggle: () -> Unit) {
    val colors = LiteTheme.colors
    val state = LocalLiteAgentLabels.current.of(test.status)
    Row(
        Modifier
            .fillMaxWidth()
            .then(if (test.error == null) Modifier else Modifier.disclosure(open) { toggle() }.heightIn(min = LitePlatform.SizeTarget))
            .semantics(mergeDescendants = true) { stateDescription = state }
            .padding(horizontal = LiteSpace.S4, vertical = 6.dp),
        Arrangement.spacedBy(LiteSpace.S3),
        Alignment.CenterVertically,
    ) {
        StatusMark(
            when (test.status) {
                LiteTestStatus.Passed -> LiteWorkStatus.Done
                LiteTestStatus.Failed -> LiteWorkStatus.Error
                LiteTestStatus.Skipped -> LiteWorkStatus.Skipped
                LiteTestStatus.Running -> LiteWorkStatus.Running
            },
        )
        Text(test.name, Modifier.weight(1f), colors.fg, style = MaterialTheme.typography.bodyMedium)
        if (test.milliseconds != null) Text(formatDuration(test.milliseconds), color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        if (test.error != null) Chevron(open)
    }
    if (test.error != null) {
        Details(open, Modifier.padding(start = 48.dp, end = LiteSpace.S4, bottom = LiteSpace.S2)) {
            SelectionContainer {
                Text(
                    test.error,
                    Modifier.fillMaxWidth().background(colors.dangerSubtle, RoundedCornerShape(LiteRadius.Md)).padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S2),
                    colors.fg,
                    style = codeStyle(),
                )
            }
        }
    }
}
