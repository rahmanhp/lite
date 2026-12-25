package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalTextStyle
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.listSaver
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.PointerType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import kotlin.math.abs
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.filter
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/**
 * Folders and files, or pages in sections. A tap on a branch opens it, a tap on an item at the end chooses it.
 *
 * @param selected the id of the chosen item.
 * @param initiallyOpen the ids of the branches that start open.
 * @param icon the icon of an item; `open` says whether a branch is open. Return null for no icon.
 */
@Composable
public fun LiteTreeView(
    items: List<LiteTreeItem>,
    selected: String?,
    onSelect: (LiteTreeItem) -> Unit,
    modifier: Modifier = Modifier,
    initiallyOpen: Set<String> = emptySet(),
    icon: (item: LiteTreeItem, open: Boolean) -> ImageVector? = { item, open ->
        if (item.children.isEmpty()) ChatIcons.FileText else if (open) NavIcons.FolderOpen else NavIcons.Folder
    },
) {
    var open by rememberSaveable(saver = listSaver({ it.value.toList() }, { mutableStateOf(it.toSet()) })) { mutableStateOf(initiallyOpen) }
    Column(modifier.fillMaxWidth().selectableGroup()) {
        items.forEach { TreeRow(it, 0, selected, open, icon, onSelect) { id -> open = if (id in open) open - id else open + id } }
    }
}

@Composable
private fun TreeRow(
    item: LiteTreeItem,
    level: Int,
    selected: String?,
    open: Set<String>,
    icon: (LiteTreeItem, Boolean) -> ImageVector?,
    onSelect: (LiteTreeItem) -> Unit,
    onOpen: (String) -> Unit,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val branch = item.children.isNotEmpty()
    val isOpen = branch && item.id in open
    val chosen = item.id == selected
    val color = if (!item.enabled) colors.fgSubtle else if (chosen) colors.link else colors.fg
    val tap = if (branch) {
        Modifier.clickable(item.enabled, onClickLabel = (if (isOpen) labels.close else labels.open)(item.label)) { onOpen(item.id) }
    } else {
        Modifier.selectable(chosen, item.enabled, Role.Button) { onSelect(item) }
    }
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(LiteRadius.Sm)).background(if (chosen) colors.primarySubtle else Color.Transparent)
            .then(tap).heightIn(min = LiteSpace.S12).padding(start = LiteSpace.S2 + LiteSpace.S5 * level, end = LiteSpace.S3),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val turn by animateFloatAsState(if (isOpen) 90f else 0f, tween(LitePlatform.MotionSlow), label = "chevron")
        if (branch) {
            Icon(ChatIcons.ChevronRight, null, Modifier.size(LitePlatform.IconInline).graphicsLayer { rotationZ = turn }, colors.fgMuted)
        } else {
            Spacer(Modifier.width(LitePlatform.IconInline))
        }
        val picture = icon(item, isOpen)
        if (picture != null) Icon(picture, null, Modifier.size(LitePlatform.IconControl), if (item.enabled && !chosen) colors.fgMuted else color)
        Body(item.label, Modifier.weight(1f), color, if (chosen) FontWeight.Medium else null, 1)
        if (item.details != null) Small(item.details, color = if (item.enabled) colors.fgMuted else colors.fgSubtle)
    }
    AnimatedVisibility(isOpen) {
        Column { item.children.forEach { TreeRow(it, level + 1, selected, open, icon, onSelect, onOpen) } }
    }
}

/** An app or page in [LiteDock]. */
@Immutable
public class LiteDockItem(
    public val name: String,
    public val icon: ImageVector,
    public val active: Boolean = false,
    /** New things in it; 0 shows no badge. */
    public val badge: Int = 0,
    /** Puts a line before this item. */
    public val separated: Boolean = false,
    public val onClick: () -> Unit,
)

/**
 * A floating bar of icons for a tablet, a foldable or a Chromebook. A dot marks the open one. Icons grow under a mouse, and
 * stay still for touch and for people who turned animations off. On a phone, use a navigation bar.
 */
@Composable
public fun LiteDock(items: List<LiteDockItem>, modifier: Modifier = Modifier, magnify: Boolean = true) {
    val colors = LiteTheme.colors
    val calm = isCalm()
    var mouse by remember { mutableStateOf<Float?>(null) }
    val follow = if (!magnify || calm) Modifier else Modifier.pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val event = awaitPointerEvent()
                val change = event.changes.first()
                mouse = if (change.type != PointerType.Mouse || event.type == PointerEventType.Exit) null else change.position.x
            }
        }
    }
    FloatingSurface(RoundedCornerShape(LiteRadius.Xl), modifier) {
        Row(Modifier.then(follow).padding(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            items.forEach { item ->
                if (item.separated) Box(Modifier.padding(horizontal = LiteSpace.S2).size(LiteBorder.Default, LiteSpace.S8).background(colors.lineStrong))
                var middle by remember { mutableFloatStateOf(0f) }
                val near = mouse?.let { (1 - abs(it - middle) / with(LocalDensity.current) { 96.dp.toPx() }).coerceAtLeast(0f) } ?: 0f
                val scale by animateFloatAsState(1 + 0.4f * near, spring(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness), label = "scale")
                Column(
                    Modifier.onPlaced { middle = it.positionInParent().x + it.size.width / 2f }
                        .clip(RoundedCornerShape(LiteRadius.Md))
                        .selectable(item.active, role = Role.Tab, onClick = item.onClick)
                        .size(LiteSpace.S12, 52.dp)
                        .semantics(mergeDescendants = true) { contentDescription = if (item.badge > 0) "${item.name}, ${badgeText(item.badge, 99)}" else item.name },
                    Arrangement.Center, Alignment.CenterHorizontally,
                ) {
                    LiteBadgedBox(
                        { if (item.badge > 0) LiteBadge(item.badge, Modifier.hidden()) },
                        Modifier.graphicsLayer { scaleX = scale; scaleY = scale; transformOrigin = TransformOrigin(0.5f, 1f) },
                    ) { Icon(item.icon, null, Modifier.size(LiteSpace.S6), if (item.active) colors.link else colors.fg) }
                    Dot(if (item.active) colors.link else Color.Transparent, Modifier.padding(top = LiteSpace.S1), LiteSpace.S1)
                }
            }
        }
    }
}

/**
 * The top of a page: its title, a line about it, its state and its actions. The actions stand beside the title on a wide screen
 * and under it on a phone.
 *
 * @param onBack shows a back button. Leave it out when a top app bar already has one.
 * @param media a picture, an icon or initials before the title.
 * @param status a [LiteStatusIndicator] after the title.
 * @param meta short facts under the description, such as a date.
 * @param tabs the tabs of the page, at its bottom.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LitePageHeader(
    title: String,
    modifier: Modifier = Modifier,
    description: String? = null,
    onBack: (() -> Unit)? = null,
    media: (@Composable () -> Unit)? = null,
    status: (@Composable () -> Unit)? = null,
    meta: List<Pair<ImageVector, String>> = emptyList(),
    actions: (@Composable RowScope.() -> Unit)? = null,
    tabs: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    BoxWithConstraints(modifier.fillMaxWidth()) {
        val wide = maxWidth >= 600.dp
        Column {
            Row(Modifier.padding(bottom = LiteSpace.S4), Arrangement.spacedBy(LiteSpace.S3), Alignment.Top) {
                if (onBack != null) IconAction(AgentIcons.ArrowLeft, LocalLiteNavigationLabels.current.back, Modifier.offset(y = -LiteSpace.S1), onClick = onBack)
                media?.invoke()
                Column(Modifier.weight(1f), Arrangement.spacedBy(LiteSpace.S2)) {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), itemVerticalAlignment = Alignment.CenterVertically) {
                        Text(title, Modifier.semantics { heading() }, colors.fg, style = MaterialTheme.typography.headlineSmall)
                        status?.invoke()
                    }
                    if (description != null) Body(description, color = colors.fgMuted)
                    if (meta.isNotEmpty()) {
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4), verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                            meta.forEach { (icon, text) ->
                                Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
                                    Icon(icon, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
                                    Small(text)
                                }
                            }
                        }
                    }
                    if (actions != null && !wide) {
                        Row(Modifier.padding(top = LiteSpace.S1), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically, actions)
                    }
                }
                if (actions != null && wide) Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically, content = actions)
            }
            if (tabs != null) tabs() else Line()
        }
    }
}

/**
 * A dot with a word that says how something is doing. The word always says the state, so nobody has to know the color.
 *
 * @param tone Green for fine, Amber for a warning, Red for trouble, Blue for news. Neutral is an open ring, for off or away.
 * @param pulse for something live. It moves calmly, and stays still when people turned animations off.
 * @param hideLabel shows only the dot; TalkBack still reads [label].
 */
@Composable
public fun LiteStatusIndicator(
    label: String,
    modifier: Modifier = Modifier,
    tone: LiteDataTone = LiteDataTone.Neutral,
    pulse: Boolean = false,
    hideLabel: Boolean = false,
    small: Boolean = false,
) {
    val color = tone.solid()
    val size = if (small) 6.dp else LiteSpace.S2
    val dot = @Composable {
        Box(contentAlignment = Alignment.Center) {
            if (pulse && !isCalm()) {
                val clock = effectClock()
                Box(
                    Modifier.size(size).graphicsLayer {
                        val at = clock.floatValue * 1000 % LitePlatform.MotionLoop / LitePlatform.MotionLoop
                        scaleX = 1 + 1.4f * at
                        scaleY = 1 + 1.4f * at
                        alpha = 0.5f * (1 - at)
                    }.background(color, CircleShape),
                )
            }
            if (tone == LiteDataTone.Neutral) Box(Modifier.size(size).border(LiteBorder.Strong, color, CircleShape)) else Dot(color, size = size)
        }
    }
    if (hideLabel) {
        Box(modifier.semantics { contentDescription = label }) { dot() }
    } else {
        Row(modifier, Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            dot()
            if (small) Small(label) else Body(label)
        }
    }
}

/** A part of what is used, in [LiteUsageMeter]. */
@Immutable
public class LiteUsagePart(public val label: String, public val value: Double)

/**
 * How much of a limit is used, such as storage or seats. It turns amber near the limit and red at it, and the words under the
 * bar say the same.
 *
 * @param parts up to five parts of [used], each with its own color and a legend.
 * @param format writes an amount, such as "48 GB".
 * @param warnAt the share of the limit from which the bar turns amber.
 */
@Composable
public fun LiteUsageMeter(
    label: String,
    used: Double,
    limit: Double,
    modifier: Modifier = Modifier,
    parts: List<LiteUsagePart> = emptyList(),
    format: ((Double) -> String)? = null,
    warnAt: Float = 0.8f,
    note: String? = null,
    action: (@Composable () -> Unit)? = null,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val locale = locale()
    val write = format ?: remember(locale) { NumberFormat.getNumberInstance(locale).let { numbers -> { value: Double -> numbers.format(value) } } }
    val share = if (limit > 0) (used / limit).toFloat() else 1f
    val tone = if (share >= 1) LiteDataTone.Red else if (share >= warnAt) LiteDataTone.Amber else LiteDataTone.Blue
    val state = if (used > limit) labels.over(write(used - limit)) else if (share >= 1) labels.limitReached else labels.left(write(limit - used))
    val series = chartColors()
    val shown = parts.take(series.size)
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S2)) {
        Column(
            Modifier.fillMaxWidth().semantics(mergeDescendants = true) {
                progressBarRangeInfo = ProgressBarRangeInfo(share.coerceIn(0f, 1f), 0f..1f)
                if (shown.isNotEmpty()) stateDescription = shown.joinToString { "${it.label} ${write(it.value)}" }
            },
            Arrangement.spacedBy(LiteSpace.S2),
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
                Body(label, Modifier.weight(1f), weight = FontWeight.Medium)
                Small(labels.usedOf(write(used), write(limit)))
            }
            Row(Modifier.fillMaxWidth().height(LiteSpace.S2).clip(CircleShape).background(colors.muted), Arrangement.spacedBy(LiteBorder.Strong)) {
                if (shown.isEmpty() || share >= 1) {
                    val width by animateFloatAsState(share.coerceIn(0f, 1f), tween(LitePlatform.MotionSlow), label = "used")
                    Box(Modifier.fillMaxHeight().fillMaxWidth(width).background(tone.solid(), CircleShape))
                } else {
                    shown.forEachIndexed { index, part -> if (part.value > 0) Box(Modifier.weight(part.value.toFloat()).fillMaxHeight().background(series.of(index))) }
                    if (limit > used) Spacer(Modifier.weight((limit - used).toFloat()))
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
                if (tone != LiteDataTone.Blue) Icon(ChatIcons.WarningCircle, null, Modifier.size(LitePlatform.IconInline), tone.solid())
                Small(state, color = if (tone == LiteDataTone.Blue) colors.fgMuted else tone.solid())
                if (note != null) Small(note, Modifier.weight(1f).padding(start = LiteSpace.S2).wrapContentWidth(Alignment.End))
            }
        }
        if (shown.isNotEmpty()) ChartLegend(shown.mapIndexed { index, part -> LegendItem(part.label, series.of(index), write(part.value)) })
        action?.invoke()
    }
}

/** The parts of the time that [LiteCountdown] shows. */
public enum class LiteCountdownUnit(internal val seconds: Long) { Days(86_400), Hours(3600), Minutes(60), Seconds(1) }

/**
 * The time that is left until a moment. Only the end is announced, so TalkBack doesn't read every second.
 *
 * @param to the moment, in milliseconds since 1970, such as `System.currentTimeMillis() + 60_000`.
 * @param units what to show. The largest one takes the rest, so without Days the hours go past 24.
 * @param inline shows "02:14:09" in the text style around it, in place of boxes.
 * @param onEnd is called once, when the time is up.
 */
@Composable
public fun LiteCountdown(
    to: Long,
    modifier: Modifier = Modifier,
    units: List<LiteCountdownUnit> = LiteCountdownUnit.entries,
    inline: Boolean = false,
    endedText: String = LocalLiteNavigationLabels.current.timeIsUp,
    onEnd: () -> Unit = {},
) {
    val labels = LocalLiteNavigationLabels.current
    val end by rememberUpdatedState(onEnd)
    fun left() = ((to - System.currentTimeMillis() + 999) / 1000).coerceAtLeast(0)
    var left by remember(to) { mutableLongStateOf(left()) }
    LaunchedEffect(to) {
        while (left > 0) {
            // Until the clock is on the next whole second.
            delay((to - System.currentTimeMillis()).mod(1000L) + 1)
            left = left()
        }
        end()
    }
    val shown = LiteCountdownUnit.entries.filter { it in units }
    val values = shown.mapIndexed { index, unit -> (if (index == 0) left else left % shown[index - 1].seconds) / unit.seconds }
    fun name(unit: LiteCountdownUnit, count: Int) = when (unit) {
        LiteCountdownUnit.Days -> labels.days
        LiteCountdownUnit.Hours -> labels.hours
        LiteCountdownUnit.Minutes -> labels.minutes
        LiteCountdownUnit.Seconds -> labels.seconds
    }(count)
    if (left == 0L) {
        Text(endedText, modifier.semantics { liveRegion = LiveRegionMode.Polite }, LiteTheme.colors.fg, style = if (inline) LocalTextStyle.current else MaterialTheme.typography.titleMedium)
        return
    }
    val spoken = shown.zip(values).joinToString(" ") { (unit, value) -> "$value ${name(unit, value.toInt())}" }
    if (inline) {
        Text(
            values.mapIndexed { index, value -> if (index == 0 && shown.size > 2) "$value" else value.toString().padStart(2, '0') }.joinToString(":"),
            modifier.clearAndSetSemantics { contentDescription = spoken }, LiteTheme.colors.fg, style = LocalTextStyle.current.numbers(),
        )
        return
    }
    Row(modifier.clearAndSetSemantics { contentDescription = spoken }, Arrangement.spacedBy(LiteSpace.S2)) {
        shown.zip(values).forEach { (unit, value) ->
            Column(
                Modifier.weight(1f, fill = false).widthIn(min = 72.dp).border(LiteBorder.Default, LiteTheme.colors.line, RoundedCornerShape(LiteRadius.Md)).padding(LiteSpace.S3),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Text(value.toString().padStart(2, '0'), color = LiteTheme.colors.fg, maxLines = 1, style = MaterialTheme.typography.headlineMedium.numbers())
                Small(name(unit, value.toInt()), lines = 1)
            }
        }
    }
}

/** How far this is scrolled, from 0 to 1, for [LiteScrollProgress] and [LiteScrollToTop]. */
public val ScrollState.liteProgress: Float get() = if (maxValue in 1..<Int.MAX_VALUE) value / maxValue.toFloat() else 0f

/** How far this list is scrolled, from 0 to 1. It counts items, so it is close and not exact when they have different heights. */
public val LazyListState.liteProgress: Float
    get() {
        val first = layoutInfo.visibleItemsInfo.firstOrNull() ?: return 0f
        val last = layoutInfo.visibleItemsInfo.last()
        if (!canScrollForward) return if (canScrollBackward) 1f else 0f
        val hidden = layoutInfo.totalItemsCount - (last.index - first.index)
        return ((first.index - first.offset / first.size.coerceAtLeast(1).toFloat()) / hidden.coerceAtLeast(1)).coerceIn(0f, 1f)
    }

/** A thin line at the top of a long text that shows how far people are: `LiteScrollProgress({ scroll.liteProgress })`. */
@Composable
public fun LiteScrollProgress(progress: () -> Float, modifier: Modifier = Modifier) {
    val label = LocalLiteNavigationLabels.current.readingProgress
    val colors = LiteTheme.colors
    Canvas(
        modifier.fillMaxWidth().height(3.dp).semantics {
            contentDescription = label
            progressBarRangeInfo = ProgressBarRangeInfo(progress().coerceIn(0f, 1f), 0f..1f)
        },
    ) {
        drawRect(colors.muted)
        val width = size.width * progress().coerceIn(0f, 1f)
        drawRect(colors.primary, Offset(if (layoutDirection == LayoutDirection.Rtl) size.width - width else 0f, 0f), size.copy(width = width))
    }
}

/**
 * A round button that goes back to the top. It shows up after a part of the page, and the ring around it shows how far people are.
 *
 * @param onClick scroll to the top here, such as `scope.launch { scroll.animateScrollTo(0) }`.
 */
@Composable
public fun LiteScrollToTop(progress: () -> Float, onClick: () -> Unit, modifier: Modifier = Modifier, showAfter: Float = 0.1f) {
    val colors = LiteTheme.colors
    val shown by remember(progress, showAfter) { derivedStateOf { progress() > showAfter } }
    AnimatedVisibility(shown, modifier, fadeIn(tween(LitePlatform.MotionNormal)) + scaleIn(tween(LitePlatform.MotionNormal), 0.8f), fadeOut(tween(LitePlatform.MotionNormal)) + scaleOut(tween(LitePlatform.MotionNormal), 0.8f)) {
        Surface(onClick, Modifier.size(LiteSpace.S12), shape = CircleShape, color = colors.bg, contentColor = colors.fg, shadowElevation = LiteSpace.S1) {
            Box(contentAlignment = Alignment.Center) {
                Canvas(Modifier.fillMaxSize().padding(LiteBorder.Default)) {
                    val line = Stroke(LiteBorder.Strong.toPx())
                    val inset = line.width / 2
                    val ring = Size(size.width - line.width, size.height - line.width)
                    drawArc(colors.line, 0f, 360f, false, Offset(inset, inset), ring, style = line)
                    drawArc(colors.primary, -90f, 360 * progress().coerceIn(0f, 1f), false, Offset(inset, inset), ring, style = line)
                }
                Icon(ChatIcons.ArrowUp, LocalLiteNavigationLabels.current.backToTop, Modifier.size(LitePlatform.IconControl))
            }
        }
    }
}

/** What people chose in [LiteThemeToggle]. */
public enum class LiteThemeChoice { Light, Dark, System }

/** Whether the app is dark with this choice. Give it to `LiteMaterialTheme(darkTheme = …)`. */
@Composable
@ReadOnlyComposable
public fun LiteThemeChoice.isDark(): Boolean = if (this == LiteThemeChoice.System) isSystemInDarkTheme() else this == LiteThemeChoice.Dark

/** A button that switches between Light and Dark. Save the choice yourself, and give it to `LiteMaterialTheme`. */
@Composable
public fun LiteThemeToggle(value: LiteThemeChoice, onValueChange: (LiteThemeChoice) -> Unit, modifier: Modifier = Modifier) {
    val labels = LocalLiteNavigationLabels.current
    val dark = value.isDark()
    val turn by animateFloatAsState(if (dark) 0f else 90f, tween(LitePlatform.MotionSlow), label = "turn")
    IconAction(
        if (dark) NavIcons.Moon else NavIcons.Sun, if (dark) labels.toLight else labels.toDark,
        modifier.graphicsLayer { rotationZ = if (dark) turn else turn - 90 }, tint = LiteTheme.colors.fg,
    ) { onValueChange(if (dark) LiteThemeChoice.Light else LiteThemeChoice.Dark) }
}

/** Light, Dark and System side by side, for a settings page. [showLabels] puts the words beside the icons. */
@Composable
public fun LiteThemePicker(value: LiteThemeChoice, onValueChange: (LiteThemeChoice) -> Unit, modifier: Modifier = Modifier, showLabels: Boolean = false) {
    val labels = LocalLiteNavigationLabels.current
    val choices = listOf(
        Triple(LiteThemeChoice.Light, NavIcons.Sun, labels.light),
        Triple(LiteThemeChoice.Dark, NavIcons.Moon, labels.dark),
        Triple(LiteThemeChoice.System, AgentIcons.Phone, labels.system),
    )
    SingleChoiceSegmentedButtonRow(modifier) {
        choices.forEachIndexed { index, (choice, icon, name) ->
            SegmentedButton(
                value == choice, { onValueChange(choice) }, SegmentedButtonDefaults.itemShape(index, choices.size),
                colors = segmentedColors(), border = segmentedBorder(),
                icon = { if (showLabels) Icon(icon, null, Modifier.size(LitePlatform.IconInline)) },
            ) { if (showLabels) Text(name, maxLines = 1) else Icon(icon, name, Modifier.size(LitePlatform.IconControl)) }
        }
    }
}
