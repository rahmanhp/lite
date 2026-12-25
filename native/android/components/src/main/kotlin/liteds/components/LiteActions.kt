package liteds.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.foundation.focusable
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.key.Key
import androidx.compose.ui.input.key.KeyEventType
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onKeyEvent
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.semantics.text
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sign
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/** Where the actions of [LiteSpeedDial] open. */
public enum class LiteSpeedDialSide { Up, Down, Start, End }

/**
 * One round button that opens two to five actions. The plus turns into a cross while it is open. Names stand beside the icons
 * when it opens up or down; to the sides only the icons fit, and TalkBack reads the names.
 *
 * @param label what the button is for, such as Create.
 */
@Composable
public fun LiteSpeedDial(
    actions: List<LiteAction>,
    label: String,
    modifier: Modifier = Modifier,
    icon: ImageVector = ChatIcons.Plus,
    side: LiteSpeedDialSide = LiteSpeedDialSide.Up,
    small: Boolean = false,
    initiallyOpen: Boolean = false,
) {
    val labels = LocalLiteNavigationLabels.current
    var open by remember { mutableStateOf(initiallyOpen) }
    val turn by animateFloatAsState(if (open) 45f else 0f, spring(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness), label = "plus")
    val upright = side == LiteSpeedDialSide.Up || side == LiteSpeedDialSide.Down
    val button = @Composable {
        LiteFab({ open = !open }, Modifier.semantics { stateDescription = if (open) labels.closeOverlay else "" }, small) {
            Icon(icon, label, Modifier.size(LitePlatform.IconNav).graphicsLayer { rotationZ = turn })
        }
    }
    val list = @Composable { index: Int, action: LiteAction ->
        val order = if (side == LiteSpeedDialSide.Up || side == LiteSpeedDialSide.Start) actions.lastIndex - index else index
        AnimatedVisibility(
            open,
            enter = fadeIn(tween(LitePlatform.MotionNormal, order * 30)) + scaleIn(tween(LitePlatform.MotionNormal, order * 30), 0.8f),
            exit = fadeOut(tween(LitePlatform.MotionFast)),
        ) {
            DialAction(action, upright) {
                open = false
                action.onClick()
            }
        }
    }
    if (upright) {
        Column(modifier, Arrangement.spacedBy(LiteSpace.S3), Alignment.End) {
            if (side == LiteSpeedDialSide.Down) button()
            actions.forEachIndexed { index, action -> list(index, action) }
            if (side == LiteSpeedDialSide.Up) button()
        }
    } else {
        Row(modifier, Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
            if (side == LiteSpeedDialSide.End) button()
            actions.forEachIndexed { index, action -> list(index, action) }
            if (side == LiteSpeedDialSide.Start) button()
        }
    }
}

@Composable
private fun DialAction(action: LiteAction, named: Boolean, onClick: () -> Unit) {
    val colors = LiteTheme.colors
    val color = if (action.enabled) if (action.tone == LiteDataTone.Neutral) colors.fg else action.tone.solid() else colors.fgSubtle
    Surface(
        onClick, Modifier.heightIn(min = LiteSpace.S12).semantics { role = Role.Button }, action.enabled, CircleShape, colors.bg, color,
        shadowElevation = LiteSpace.S1, border = BorderStroke(LiteBorder.Default, colors.line),
    ) {
        Row(Modifier.padding(horizontal = if (named) LiteSpace.S4 else LiteSpace.S3), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
            Icon(action.icon, if (named) null else action.name, Modifier.size(LitePlatform.IconControl))
            if (named) Text(action.name, style = MaterialTheme.typography.labelLarge, maxLines = 1)
        }
    }
}

/**
 * Comes up from the bottom when people pick things in a list: how many, what to do with them, and a way to clear the choice.
 * Put it at the bottom of the screen, above the list. Actions that don't fit go into a menu.
 *
 * @param count how many things are picked. At 0 the bar goes away.
 */
@Composable
public fun LiteActionBar(count: Int, onClear: () -> Unit, actions: List<LiteAction>, modifier: Modifier = Modifier) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    // Keeps the last number while the bar goes away.
    var last by remember { mutableIntStateOf(count) }
    if (count > 0) last = count
    AnimatedVisibility(
        count > 0, modifier,
        slideInVertically(spring(LiteSpring.GentleDampingRatio, LiteSpring.GentleStiffness)) { it } + fadeIn(tween(LitePlatform.MotionNormal)),
        slideOutVertically(tween(LitePlatform.MotionNormal)) { it } + fadeOut(tween(LitePlatform.MotionNormal)),
    ) {
        FloatingSurface(RoundedCornerShape(LiteRadius.Xl), Modifier.widthIn(max = 560.dp).fillMaxWidth()) {
            BoxWithConstraints {
                val named = maxWidth >= 480.dp
                val room = if (named) 3 else 4
                val shown = if (actions.size <= room) actions else actions.take(room - 1)
                Row(Modifier.padding(LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
                    IconAction(ChatIcons.Cancel, labels.clear, onClick = onClear)
                    Body(labels.selected(last), Modifier.weight(1f).semantics { liveRegion = LiveRegionMode.Polite }, weight = FontWeight.Medium, lines = 1)
                    shown.forEach { action ->
                        val tint = if (!action.enabled) colors.fgSubtle else if (action.tone == LiteDataTone.Neutral) colors.fg else action.tone.solid()
                        if (named) {
                            LiteButton(action.onClick, variant = LiteButtonVariant.Text, destructive = action.tone == LiteDataTone.Red, enabled = action.enabled) {
                                ButtonIcon(action.icon)
                                Text(action.name, maxLines = 1)
                            }
                        } else {
                            IconAction(action.icon, action.name, enabled = action.enabled, tint = tint, onClick = action.onClick)
                        }
                    }
                    if (shown.size < actions.size) {
                        MoreMenu(labels.moreActions) { close ->
                            actions.drop(shown.size).forEach { action ->
                                LiteDropdownMenuItem(
                                    { Text(action.name) }, { close(); action.onClick() }, enabled = action.enabled,
                                    leadingIcon = { Icon(action.icon, null, Modifier.size(LitePlatform.IconControl)) },
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

/** A tool in [LiteFloatingToolbar]. [pressed] is for tools that are on or off, such as Bold. */
@Immutable
public class LiteTool(
    public val name: String,
    public val icon: ImageVector,
    public val pressed: Boolean? = null,
    /** Puts a line before this tool. */
    public val separated: Boolean = false,
    public val onClick: () -> Unit,
)

/**
 * Tools that float above selected text, such as Bold and Comment. It is there while something is selected in [content], stays
 * inside its width, and goes under the selection when there is no room above it.
 *
 * @param selection where the selection is inside [content], and null when nothing is selected. A text field gives it with
 *   `layout.getBoundingBox(…)` from its `onTextLayout`; [liteSelection] does that for you.
 */
@Composable
public fun LiteFloatingToolbar(selection: Rect?, tools: List<LiteTool>, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val colors = LiteTheme.colors
    val gap = with(LocalDensity.current) { LiteSpace.S2.roundToPx() }
    var last by remember { mutableStateOf(Rect.Zero) }
    if (selection != null) last = selection
    Layout(
        {
            Box { content() }
            AnimatedVisibility(
                selection != null,
                enter = fadeIn(tween(LitePlatform.MotionNormal)) + scaleIn(tween(LitePlatform.MotionNormal), 0.95f),
                exit = fadeOut(tween(LitePlatform.MotionFast)),
            ) {
                FloatingSurface(RoundedCornerShape(LiteRadius.Md)) {
                    Row(Modifier.height(IntrinsicSize.Min).horizontalScroll(rememberScrollState()).padding(2.dp), verticalAlignment = Alignment.CenterVertically) {
                        tools.forEach { tool ->
                            if (tool.separated) LiteVerticalDivider(Modifier.padding(horizontal = LiteSpace.S1, vertical = LiteSpace.S2))
                            val icon = @Composable { Icon(tool.icon, tool.name, Modifier.size(LitePlatform.IconControl)) }
                            if (tool.pressed == null) {
                                IconAction(tool.icon, tool.name, tint = colors.fg, onClick = tool.onClick)
                            } else {
                                LiteIconToggleButton(tool.pressed, { tool.onClick() }, content = icon)
                            }
                        }
                    }
                }
            }
        },
        modifier,
    ) { measurables, constraints ->
        val page = measurables[0].measure(constraints)
        val bar = measurables.getOrNull(1)?.measure(Constraints(maxWidth = page.width))
        layout(page.width, page.height) {
            page.place(0, 0)
            if (bar != null) {
                val x = (last.center.x - bar.width / 2f).roundToInt().coerceIn(0, (page.width - bar.width).coerceAtLeast(0))
                val above = last.top.roundToInt() - bar.height - gap
                // Above the text it may stand outside the content, but not outside the screen.
                val top = coordinates?.positionInRoot()?.y ?: 0f
                bar.place(x, if (above + top >= 0) above else last.bottom.roundToInt() + gap, 1f)
            }
        }
    }
}

/** Where [range] is in a text, for [LiteFloatingToolbar]. Null when nothing is selected. */
public fun TextLayoutResult.liteSelection(range: TextRange): Rect? {
    val end = range.max.coerceAtMost(layoutInput.text.length)
    if (range.min >= end) return null
    val first = getBoundingBox(range.min)
    val last = getBoundingBox(end - 1)
    val oneLine = getLineForOffset(range.min) == getLineForOffset(end - 1)
    return if (oneLine) Rect(min(first.left, last.left), first.top, max(first.right, last.right), first.bottom) else Rect(0f, first.top, size.width.toFloat(), last.bottom)
}

/**
 * A button for something that can't be undone: people keep it pressed until it is full. A short press says what to do. TalkBack,
 * Switch Access and keyboards can't hold, so there a second press confirms.
 *
 * @param danger red, for deleting. Turn it off for something big that isn't dangerous, such as publishing.
 * @param milliseconds how long to hold.
 */
@Composable
public fun LiteHoldToConfirm(
    label: String,
    onConfirm: () -> Unit,
    modifier: Modifier = Modifier,
    icon: ImageVector? = null,
    danger: Boolean = true,
    milliseconds: Int = 1200,
    enabled: Boolean = true,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val haptics = LocalHapticFeedback.current
    val confirm by rememberUpdatedState(onConfirm)
    val scope = rememberCoroutineScope()
    val fill = remember { Animatable(0f) }
    var hint by remember { mutableStateOf<String?>(null) }
    var done by remember { mutableStateOf(false) }
    val soft = if (danger) colors.dangerSubtle else colors.primarySubtle
    val strong = if (danger) colors.dangerSolid else colors.primary
    val text = if (danger) colors.danger else colors.link
    LaunchedEffect(hint) { if (hint != null) { delay(2500); hint = null } }
    LaunchedEffect(done) { if (done) { delay(2000); done = false; fill.snapTo(0f) } }
    fun finish() {
        hint = null
        done = true
        haptics.performHapticFeedback(HapticFeedbackType.Confirm)
        confirm()
    }
    fun press() {
        if (done) return
        if (hint == labels.pressAgain) scope.launch { fill.snapTo(1f); finish() } else hint = labels.pressAgain
    }
    val hold = if (!enabled) Modifier else Modifier.pointerInput(milliseconds) {
        detectTapGestures(onPress = {
            if (!done) {
                val filling = scope.launch {
                    fill.animateTo(1f, tween(((1 - fill.value) * milliseconds).toInt(), easing = LinearEasing))
                    finish()
                }
                tryAwaitRelease()
                if (!done) {
                    filling.cancel()
                    hint = labels.keepHolding
                    scope.launch { fill.animateTo(0f, tween(LitePlatform.MotionSlow)) }
                }
            }
        })
    }
    val shown = if (done) labels.done else hint ?: label
    val row = @Composable { color: Color, shape: Modifier ->
        Row(shape.padding(horizontal = LiteSpace.S6), Arrangement.spacedBy(LiteSpace.S2, Alignment.CenterHorizontally), Alignment.CenterVertically) {
            val picture = if (done) CheckIcon else icon
            if (picture != null) Icon(picture, null, Modifier.size(LitePlatform.IconInline), color)
            Text(shown, color = color, style = MaterialTheme.typography.labelLarge, maxLines = 1)
        }
    }
    Box(
        modifier.heightIn(min = LiteSpace.S12).width(IntrinsicSize.Max).clip(CircleShape).background(if (enabled) soft else colors.muted)
            .then(hold)
            .onKeyEvent {
                val hit = enabled && it.type == KeyEventType.KeyUp && (it.key == Key.Enter || it.key == Key.Spacebar || it.key == Key.DirectionCenter)
                if (hit) press()
                hit
            }
            .focusable(enabled)
            .clearAndSetSemantics {
                role = Role.Button
                contentDescription = label
                if (shown != label) stateDescription = shown
                liveRegion = LiveRegionMode.Polite
                if (!enabled) disabled()
                onClick { press(); enabled }
            },
        propagateMinConstraints = true,
    ) {
        // The widest text decides the size, so the button does not jump.
        listOf(label, labels.keepHolding, labels.pressAgain).forEach { Text(it, Modifier.padding(horizontal = LiteSpace.S10).alpha(0f), maxLines = 1, style = MaterialTheme.typography.labelLarge) }
        row(if (enabled) text else colors.fgSubtle, Modifier)
        // The same words in white, over the part that is full.
        row(colors.primaryFg, Modifier.drawWithContent {
            val width = size.width * fill.value
            val from = if (layoutDirection == LayoutDirection.Rtl) size.width - width else 0f
            clipRect(from, 0f, from + width) {
                drawRect(strong)
                this@drawWithContent.drawContent()
            }
        })
    }
}

/**
 * People drag the handle to the end to confirm, so nothing happens by accident. For paying or sending. A tap only shakes the
 * handle. TalkBack and keyboards confirm with a normal press.
 *
 * @param onConfirm may take its time: a ring turns until it returns. Return false when it failed, and the handle goes back.
 */
@Composable
public fun LiteSwipeToConfirm(
    label: String,
    onConfirm: suspend () -> Boolean,
    modifier: Modifier = Modifier,
    icon: ImageVector = ChatIcons.ArrowRight,
    enabled: Boolean = true,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val haptics = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val confirm by rememberUpdatedState(onConfirm)
    val place = remember { Animatable(0f) }
    var state by remember { mutableStateOf(SwipeState.Ready) }
    val settle = spring<Float>(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness)
    val fill by animateColorAsState(if (state == SwipeState.Done) colors.success else colors.primary, tween(LitePlatform.MotionSlow), label = "fill")
    fun go() {
        if (state != SwipeState.Ready) return
        state = SwipeState.Working
        haptics.performHapticFeedback(HapticFeedbackType.Confirm)
        scope.launch {
            launch { place.animateTo(1f, settle) }
            if (confirm()) state = SwipeState.Done else {
                state = SwipeState.Ready
                place.animateTo(0f, settle)
            }
        }
    }
    val shown = when (state) {
        SwipeState.Ready -> label
        SwipeState.Working -> labels.working
        SwipeState.Done -> labels.done
    }
    BoxWithConstraints(
        modifier.widthIn(max = 360.dp).fillMaxWidth().height(56.dp).clip(CircleShape).background(colors.muted)
            .onKeyEvent {
                val hit = enabled && it.type == KeyEventType.KeyUp && (it.key == Key.Enter || it.key == Key.Spacebar || it.key == Key.DirectionCenter)
                if (hit) go()
                hit
            }
            .focusable(enabled)
            .clearAndSetSemantics {
                role = Role.Button
                contentDescription = shown
                liveRegion = LiveRegionMode.Polite
                if (!enabled) disabled()
                onClick { go(); enabled }
            },
    ) {
        val handle = LiteSpace.S12
        val edge = LiteSpace.S1
        val room = with(LocalDensity.current) { (maxWidth - handle - edge * 2).toPx() }
        val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
        val travel = with(LocalDensity.current) { (room * place.value.coerceIn(0f, 1f)).toDp() }
        Box(Modifier.fillMaxHeight().width(handle + edge * 2 + travel).background(if (place.value > 0) fill else Color.Transparent, CircleShape))
        val over = place.value > 0.5f
        Text(
            shown, Modifier.align(Alignment.Center).padding(horizontal = LiteSpace.S12 + LiteSpace.S3).graphicsLayer { alpha = if (state == SwipeState.Ready) (1 - place.value * 2).coerceAtLeast(0f) else 1f },
            if (!enabled) colors.fgSubtle else if (over) colors.primaryFg else colors.fg, maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelLarge,
        )
        val drag = if (!enabled || state != SwipeState.Ready) Modifier else Modifier
            .pointerInput(room, rtl) {
                detectHorizontalDragGestures(
                    onDragEnd = { if (place.value >= 0.9f) go() else scope.launch { place.animateTo(0f, settle) } },
                    onDragCancel = { scope.launch { place.animateTo(0f, settle) } },
                ) { change, amount ->
                    change.consume()
                    scope.launch { place.snapTo((place.value + (if (rtl) -amount else amount) / room).coerceIn(0f, 1f)) }
                }
            }
            .pointerInput(Unit) {
                detectTapGestures {
                    scope.launch {
                        place.animateTo(0.06f, tween(LitePlatform.MotionFast))
                        place.animateTo(0f, spring(0.4f, LiteSpring.SnappyStiffness))
                    }
                }
            }
        Box(
            Modifier.align(Alignment.CenterStart).padding(start = edge).offset(x = travel).size(handle).then(drag)
                .background(if (enabled) if (place.value > 0) colors.bg else colors.primary else colors.lineStrong, CircleShape),
            Alignment.Center,
        ) {
            when (state) {
                SwipeState.Working -> Working()
                else -> Icon(
                    if (state == SwipeState.Done) CheckIcon else icon, null, Modifier.size(LitePlatform.IconControl),
                    if (!enabled) colors.fgMuted else if (place.value == 0f) colors.primaryFg else fill,
                )
            }
        }
    }
}

private enum class SwipeState { Ready, Working, Done }

/**
 * A row in a list with actions behind it: drag it aside and they show up. TalkBack offers the same actions in its menu.
 *
 * @param leading up to two actions at the start of the row, [trailing] at its end.
 * @param fullSwipe dragging the row all the way runs the outer action at once. Offer Undo when it does something big.
 */
@Composable
public fun LiteSwipeRow(
    modifier: Modifier = Modifier,
    leading: List<LiteAction> = emptyList(),
    trailing: List<LiteAction> = emptyList(),
    fullSwipe: Boolean = true,
    content: @Composable () -> Unit,
) {
    val colors = LiteTheme.colors
    val scope = rememberCoroutineScope()
    val haptics = LocalHapticFeedback.current
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val slot = with(LocalDensity.current) { 80.dp.toPx() }
    val place = remember { Animatable(0f) }
    var width by remember { mutableIntStateOf(0) }
    val settle = spring<Float>(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness)
    val full = fullSwipe && width > 0 && abs(place.value) > width * 0.6f
    LaunchedEffect(full) { if (full) haptics.performHapticFeedback(HapticFeedbackType.GestureThresholdActivate) }
    fun run(action: LiteAction) {
        scope.launch { place.animateTo(0f, settle) }
        action.onClick()
    }
    val start = leading.take(2)
    val end = trailing.take(2)
    Box(
        modifier.fillMaxWidth().height(IntrinsicSize.Min).clipToBounds().onSizeChanged { width = it.width }
            .semantics { customActions = (start + end).filter { it.enabled }.map { CustomAccessibilityAction(it.name) { run(it); true } } }
            .pointerInput(start.size, end.size, rtl) {
                detectHorizontalDragGestures(
                    onDragEnd = {
                        val at = place.value
                        val side = if (at > 0) start else end
                        val outer = if (at > 0) side.firstOrNull() else side.lastOrNull()
                        if (outer != null && fullSwipe && abs(at) > size.width * 0.6f) {
                            run(outer)
                        } else {
                            val open = slot * side.size
                            scope.launch { place.animateTo(if (abs(at) > open / 2) open * sign(at) else 0f, settle) }
                        }
                    },
                    onDragCancel = { scope.launch { place.animateTo(0f, settle) } },
                ) { change, amount ->
                    change.consume()
                    val limit = { side: List<LiteAction> -> if (side.isEmpty()) 0f else if (fullSwipe) size.width.toFloat() else slot * side.size }
                    scope.launch { place.snapTo((place.value + if (rtl) -amount else amount).coerceIn(-limit(end), limit(start))) }
                }
            },
    ) {
        val room = with(LocalDensity.current) { abs(place.value).toDp() }
        if (place.value != 0f) {
            val side = if (place.value > 0) start else end
            Row(Modifier.align(if (place.value > 0) Alignment.CenterStart else Alignment.CenterEnd).width(room).fillMaxHeight().hidden()) {
                side.forEachIndexed { index, action ->
                    val outer = index == if (place.value > 0) 0 else side.lastIndex
                    if (!full || outer) SwipeAction(action, Modifier.weight(1f)) { run(action) }
                }
            }
        }
        Box(Modifier.offset { IntOffset(place.value.roundToInt(), 0) }.fillMaxWidth().background(colors.bg)) { content() }
    }
}

@Composable
private fun SwipeAction(action: LiteAction, modifier: Modifier, onClick: () -> Unit) {
    val colors = LiteTheme.colors
    val container = when (action.tone) {
        LiteDataTone.Red -> colors.dangerSolid
        LiteDataTone.Neutral -> colors.fgMuted
        else -> action.tone.solid()
    }
    // The solid red is dark in both themes; the other tones turn light in Dark.
    val color = if (action.tone == LiteDataTone.Red) colors.primaryFg else colors.bg
    Column(
        modifier.fillMaxHeight().clipToBounds().background(container).clickable(action.enabled, onClick = onClick),
        Arrangement.spacedBy(2.dp, Alignment.CenterVertically), Alignment.CenterHorizontally,
    ) {
        Icon(action.icon, null, Modifier.size(LitePlatform.IconControl), color)
        Text(action.name, color = color, maxLines = 1, softWrap = false, style = MaterialTheme.typography.labelMedium)
    }
}
