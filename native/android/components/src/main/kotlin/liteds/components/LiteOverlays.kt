package liteds.components

import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateRectAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.rememberTransformableState
import androidx.compose.foundation.gestures.transformable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.relocation.BringIntoViewRequester
import androidx.compose.foundation.relocation.bringIntoViewRequester
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.layout.positionOnScreen
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.paneTitle
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.lerp
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import kotlin.math.min
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LitePrimitives
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/** A picture in [LiteLightbox]. [description] says what it shows, [caption] what it does not show. */
@Immutable
public class LiteLightboxPicture(
    public val image: Painter,
    public val description: String,
    public val caption: String? = null,
    /** A smaller version for the strip, when the picture is large. */
    public val thumbnail: Painter? = null,
)

/**
 * Pictures over the whole screen. People swipe to the next one, and pinch or tap twice to look closer.
 *
 * @param index the picture to show, and null while it is closed.
 * @param thumbnails a strip with all pictures, when there is more than one.
 */
@Composable
public fun LiteLightbox(
    pictures: List<LiteLightboxPicture>,
    index: Int?,
    onIndexChange: (Int?) -> Unit,
    modifier: Modifier = Modifier,
    thumbnails: Boolean = true,
) {
    if (index == null || pictures.isEmpty()) return
    Dialog({ onIndexChange(null) }, DialogProperties(usePlatformDefaultWidth = false)) { LightboxPage(pictures, index, onIndexChange, modifier, thumbnails) }
}

@Composable
private fun LightboxPage(pictures: List<LiteLightboxPicture>, index: Int, onIndexChange: (Int?) -> Unit, modifier: Modifier, thumbnails: Boolean) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val scope = rememberCoroutineScope()
    val pager = rememberPagerState(index.coerceIn(pictures.indices)) { pictures.size }
    val change by rememberUpdatedState(onIndexChange)
    val several = pictures.size > 1
    // How close people look at the picture, and where.
    var zoom by remember { mutableFloatStateOf(1f) }
    var look by remember { mutableStateOf(Offset.Zero) }
    var area by remember { mutableStateOf(IntSize.Zero) }
    fun set(next: Float, move: Offset = Offset.Zero) {
        zoom = next.coerceIn(1f, 4f)
        val room = Offset(area.width * (zoom - 1) / 2, area.height * (zoom - 1) / 2)
        look = Offset((look.x + move.x).coerceIn(-room.x, room.x), (look.y + move.y).coerceIn(-room.y, room.y))
    }
    val pinch = rememberTransformableState { change, move, _ -> set(zoom * change, move) }
    LaunchedEffect(index) { if (index != pager.currentPage) pager.animateScrollToPage(index.coerceIn(pictures.indices)) }
    LaunchedEffect(pager) {
        snapshotFlow { pager.settledPage }.drop(1).collect {
            set(1f)
            change(it)
        }
    }
    val now = pictures[pager.currentPage]
    Column(modifier.fillMaxSize().background(colors.bg).safeDrawingPadding().semantics { paneTitle = now.description }) {
        Row(Modifier.padding(LiteSpace.S1), verticalAlignment = Alignment.CenterVertically) {
            val counter = labels.counter(pager.currentPage + 1, pictures.size)
            Body(if (several) counter else "", Modifier.weight(1f).padding(start = LiteSpace.S3).semantics { liveRegion = LiveRegionMode.Polite }, colors.fgMuted)
            IconAction(if (zoom > 1) AgentIcons.Minus else ChatIcons.Plus, if (zoom > 1) labels.zoomOut else labels.zoomIn, tint = colors.fg) { set(if (zoom > 1) 1f else 2f) }
            IconAction(ChatIcons.Cancel, labels.closeOverlay, tint = colors.fg) { onIndexChange(null) }
        }
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().clipToBounds()) {
            val wide = maxWidth >= 600.dp
            HorizontalPager(pager, Modifier.fillMaxSize().onSizeChanged { area = it }, userScrollEnabled = zoom == 1f) { page ->
                val here = page == pager.currentPage
                Image(
                    pictures[page].image, pictures[page].description,
                    Modifier.fillMaxSize().padding(horizontal = if (wide && several) 64.dp else 0.dp)
                        .pointerInput(Unit) { detectTapGestures(onDoubleTap = { set(if (zoom > 1) 1f else 2f) }) }
                        .transformable(pinch, canPan = { zoom > 1 })
                        .graphicsLayer {
                            if (here) {
                                scaleX = zoom
                                scaleY = zoom
                                translationX = look.x
                                translationY = look.y
                            }
                        },
                    contentScale = ContentScale.Fit,
                )
            }
            if (wide && several) {
                val turn = { by: Int -> scope.launch { pager.animateScrollToPage(pager.currentPage + by) }; Unit }
                IconAction(ChatIcons.ChevronLeft, labels.previousPicture, Modifier.align(Alignment.CenterStart).padding(LiteSpace.S2), pager.currentPage > 0) { turn(-1) }
                IconAction(ChatIcons.ChevronRight, labels.nextPicture, Modifier.align(Alignment.CenterEnd).padding(LiteSpace.S2), pager.currentPage < pictures.lastIndex) { turn(1) }
            }
        }
        if (now.caption != null) Body(now.caption, Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S3).wrapContentWidth())
        if (thumbnails && several) {
            Row(
                Modifier.align(Alignment.CenterHorizontally).horizontalScroll(rememberScrollState()).padding(LiteSpace.S3).selectableGroup(),
                Arrangement.spacedBy(LiteSpace.S2),
            ) {
                pictures.forEachIndexed { at, picture ->
                    val here = at == pager.currentPage
                    val shape = RoundedCornerShape(LiteRadius.Md)
                    Image(
                        picture.thumbnail ?: picture.image, labels.showPicture(at + 1, picture.description),
                        Modifier.size(56.dp, LiteSpace.S12).border(LiteBorder.Strong, if (here) colors.link else Color.Transparent, shape).padding(LiteBorder.Strong * 2)
                            .clip(RoundedCornerShape(LiteRadius.Sm)).selectable(here, role = Role.Button) { scope.launch { pager.animateScrollToPage(at) } },
                        contentScale = ContentScale.Crop,
                    )
                }
            }
        }
    }
}

/** Where something is on the screen, for a popup that covers the window. */
private fun LayoutCoordinates.onScreen(): Rect = Rect(positionOnScreen(), size.toSize())

private object WholeWindow : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize) = IntOffset.Zero
}

/** One step of [LiteCoachmark]: the id of what it points at, a title and a line of text. */
@Immutable
public class LiteCoachmarkStep(public val target: String, public val title: String, public val description: String)

/** Knows which step of a tour is open and where its targets are. Make one with [rememberLiteCoachmarkState]. */
@Stable
public class LiteCoachmarkState internal constructor(step: Int?) {
    /** The open step from 0, and null while the tour is closed. */
    public var step: Int? by mutableStateOf(step)

    internal val places = mutableStateMapOf<String, Rect>()
    internal val views = mutableMapOf<String, BringIntoViewRequester>()

    /** Opens the first step. */
    public fun start() {
        step = 0
    }
}

@Composable
public fun rememberLiteCoachmarkState(initialStep: Int? = null): LiteCoachmarkState = remember { LiteCoachmarkState(initialStep) }

/** Marks something a tour can point at. [id] is the `target` of its step. */
public fun Modifier.liteCoachmarkTarget(state: LiteCoachmarkState, id: String): Modifier = composed {
    val view = remember { BringIntoViewRequester() }
    DisposableEffect(state, id) {
        state.views[id] = view
        onDispose {
            state.views.remove(id)
            state.places.remove(id)
        }
    }
    bringIntoViewRequester(view).onGloballyPositioned { state.places[id] = it.onScreen() }
}

/**
 * A short tour of a new screen: it lights up one thing at a time and says what it is for. Two to four steps are enough. Show it
 * once, and let people start it again from the help.
 *
 * @param onComplete is called after the last step, and not when people close the tour before.
 */
@Composable
public fun LiteCoachmark(state: LiteCoachmarkState, steps: List<LiteCoachmarkStep>, modifier: Modifier = Modifier, onComplete: () -> Unit = {}) {
    val at = state.step ?: return
    val step = steps.getOrNull(at) ?: return
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val move = spring<Rect>(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness)
    val gap = with(LocalDensity.current) { LiteSpace.S3.roundToPx() }
    LaunchedEffect(step.target) { state.views[step.target]?.bringIntoView() }
    Popup(WholeWindow, { state.step = null }, PopupProperties(focusable = true, dismissOnClickOutside = false)) {
        var window by remember { mutableStateOf(Offset.Zero) }
        val place = state.places[step.target]?.translate(-window.x, -window.y)?.inflate(gap / 2f)
        val light by animateRectAsState(place ?: Rect.Zero, move, label = "light")
        Box(modifier.fillMaxSize().onGloballyPositioned { window = it.positionOnScreen() }.semantics { paneTitle = step.title }) {
            Canvas(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }.pointerInput(Unit) { detectTapGestures { } }) {
                drawRect(colors.materialScrim)
                if (place != null) drawRoundRect(Color.Black, light.topLeft, light.size, CornerRadius(LiteRadius.Lg.toPx()), blendMode = BlendMode.Clear)
            }
            Layout({
                FloatingSurface(RoundedCornerShape(LiteRadius.Lg), Modifier.widthIn(max = 320.dp)) {
                    Column(Modifier.padding(LiteSpace.S4)) {
                        Row(verticalAlignment = Alignment.Top) {
                            Column(Modifier.weight(1f).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Polite }, Arrangement.spacedBy(LiteSpace.S1)) {
                                Title(step.title)
                                Body(step.description, color = colors.fgMuted)
                            }
                            IconAction(ChatIcons.Cancel, labels.skipTour, Modifier.offset(LiteSpace.S2, -LiteSpace.S2)) { state.step = null }
                        }
                        Row(Modifier.padding(top = LiteSpace.S3), Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
                            Small(if (steps.size > 1) labels.counter(at + 1, steps.size) else "", Modifier.weight(1f))
                            if (at > 0) LiteButton({ state.step = at - 1 }, variant = LiteButtonVariant.Text) { Text(labels.back) }
                            LiteButton({
                                if (at < steps.lastIndex) state.step = at + 1 else {
                                    state.step = null
                                    onComplete()
                                }
                            }) { Text(if (at < steps.lastIndex) labels.next else labels.done) }
                        }
                    }
                }
            }, Modifier.fillMaxSize().safeDrawingPadding()) { cards, constraints ->
                val card = cards.first().measure(Constraints(maxWidth = (constraints.maxWidth - gap * 2).coerceAtLeast(0)))
                layout(constraints.maxWidth, constraints.maxHeight) {
                    val over = coordinates?.positionInRoot() ?: Offset.Zero
                    val target = light.translate(-over.x, -over.y)
                    val x = (target.center.x - card.width / 2f).roundToInt().coerceIn(gap, (constraints.maxWidth - card.width - gap).coerceAtLeast(gap))
                    val below = target.bottom.roundToInt() + gap
                    val y = if (place == null) (constraints.maxHeight - card.height) / 2 else if (below + card.height <= constraints.maxHeight) below else (target.top.roundToInt() - gap - card.height).coerceAtLeast(gap)
                    card.place(x, y)
                }
            }
        }
    }
}

/** A message in [LiteNotificationList]. */
@Immutable
public class LiteNotification(
    public val id: String,
    public val title: String,
    /** When it came, already written out, such as "5 min ago". */
    public val time: String,
    public val description: String? = null,
    public val unread: Boolean = false,
    /** Who it is from. */
    public val person: LitePerson? = null,
    /** What people can do with it right away, such as Accept. */
    public val actions: List<Pair<String, () -> Unit>> = emptyList(),
)

/**
 * What happened while people were away, with All and Unread. A tap opens a message; mark it as read in [onSelect].
 *
 * @param footer something under the list, such as a See all button.
 */
@Composable
public fun LiteNotificationList(
    items: List<LiteNotification>,
    onSelect: (LiteNotification) -> Unit,
    onMarkAllRead: () -> Unit,
    modifier: Modifier = Modifier,
    footer: (@Composable () -> Unit)? = null,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    var onlyUnread by rememberSaveable { mutableStateOf(false) }
    val shown = if (onlyUnread) items.filter { it.unread } else items
    Column(modifier.fillMaxWidth()) {
        Row(Modifier.padding(start = LiteSpace.S4, end = LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            Title(labels.notifications, Modifier.weight(1f), 1)
            LiteButton(onMarkAllRead, variant = LiteButtonVariant.Text, enabled = items.any { it.unread }) { Text(labels.markAllRead, maxLines = 1) }
        }
        LiteSegmentedButtons(listOf(labels.all, labels.unread), if (onlyUnread) 1 else 0, { onlyUnread = it == 1 }, Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S3))
        Line()
        if (shown.isEmpty()) {
            Column(Modifier.fillMaxWidth().padding(LiteSpace.S10), Arrangement.spacedBy(LiteSpace.S1), Alignment.CenterHorizontally) {
                IconTile(NavIcons.Bell, Modifier.padding(bottom = LiteSpace.S2))
                Body(if (onlyUnread) labels.caughtUp else labels.noNotifications, weight = FontWeight.Medium)
                Small(if (onlyUnread) labels.caughtUpText else labels.noNotificationsText)
            }
        }
        LazyColumn(Modifier.weight(1f, fill = false)) {
            items(shown, { it.id }) { item ->
                Column(Modifier.animateItem()) {
                    NotificationRow(item) { onSelect(item) }
                    Line()
                }
            }
        }
        if (footer != null) Box(Modifier.fillMaxWidth().padding(LiteSpace.S2), Alignment.Center) { footer() }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun NotificationRow(item: LiteNotification, onClick: () -> Unit) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    Row(
        Modifier.fillMaxWidth().clickable(onClick = onClick).semantics { if (item.unread) stateDescription = labels.unread }.padding(LiteSpace.S4),
        Arrangement.spacedBy(LiteSpace.S3),
    ) {
        if (item.person != null) PersonMark(item.person, 40.dp) else IconTile(NavIcons.Bell)
        Column(Modifier.weight(1f), Arrangement.spacedBy(2.dp)) {
            Body(item.title, weight = if (item.unread) FontWeight.Medium else null)
            if (item.description != null) Body(item.description, color = colors.fgMuted, lines = 2)
            Small(item.time)
            if (item.actions.isNotEmpty()) {
                FlowRow(Modifier.padding(top = LiteSpace.S1), Arrangement.spacedBy(LiteSpace.S2)) {
                    item.actions.forEachIndexed { index, (name, action) ->
                        LiteButton(action, variant = if (index == 0) LiteButtonVariant.Tonal else LiteButtonVariant.Text) { Text(name) }
                    }
                }
            }
        }
        Dot(if (item.unread) colors.link else Color.Transparent, Modifier.padding(top = 6.dp))
    }
}

/** A bell for the top app bar with the number of unread messages. It opens [LiteNotificationList] in a sheet. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteNotificationCenter(
    items: List<LiteNotification>,
    onSelect: (LiteNotification) -> Unit,
    onMarkAllRead: () -> Unit,
    modifier: Modifier = Modifier,
    footer: (@Composable () -> Unit)? = null,
) {
    val labels = LocalLiteNavigationLabels.current
    val unread = items.count { it.unread }
    var open by remember { mutableStateOf(false) }
    LiteIconButton({ open = true }, modifier) {
        LiteBadgedBox({ if (unread > 0) LiteBadge(unread, Modifier.hidden()) }) {
            Icon(NavIcons.Bell, if (unread > 0) labels.notificationsUnread(badgeText(unread, 99)) else labels.notifications, Modifier.size(LitePlatform.IconNav), LiteTheme.colors.fg)
        }
    }
    if (open) LiteModalBottomSheet({ open = false }) { LiteNotificationList(items, { open = false; onSelect(it) }, onMarkAllRead, footer = footer) }
}

/**
 * A card that grows into a dialog and shrinks back into its place, so people see where it came from. The picture and the title
 * move along; [content] fades in when it is open. With animations turned off it opens in place.
 *
 * @param picture fills the width it gets, at [pictureRatio].
 * @param initiallyOpen opens it at once.
 */
@Composable
public fun LiteMorphingDialog(
    title: String,
    modifier: Modifier = Modifier,
    details: String? = null,
    picture: (@Composable () -> Unit)? = null,
    pictureRatio: Float = 16f / 9,
    initiallyOpen: Boolean = false,
    content: @Composable ColumnScope.() -> Unit,
) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    val scope = rememberCoroutineScope()
    var open by remember { mutableStateOf(initiallyOpen) }
    var card by remember { mutableStateOf(Rect.Zero) }
    val grown = remember { Animatable(if (initiallyOpen) 1f else 0f) }
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    val move = spring<Float>(LiteSpring.SnappyDampingRatio, LiteSpring.SnappyStiffness)
    val head = @Composable { at: Float ->
        if (picture != null) Box(Modifier.fillMaxWidth().aspectRatio(pictureRatio).clipToBounds(), propagateMinConstraints = true) { picture() }
        Column(Modifier.padding(androidx.compose.ui.unit.lerp(LiteSpace.S4, LiteSpace.S6, at)), Arrangement.spacedBy(2.dp)) {
            Text(title, Modifier.semantics { if (at > 0) heading() }, colors.fg, style = lerp(MaterialTheme.typography.titleMedium, MaterialTheme.typography.headlineSmall, at))
            if (details != null) Body(details, color = colors.fgMuted)
        }
    }
    Surface(
        { scope.launch { open = true; grown.animateTo(1f, move) } },
        modifier.onGloballyPositioned { card = it.onScreen() }.graphicsLayer { alpha = if (open) 0f else 1f },
        shape = shape, color = colors.bg, contentColor = colors.fg, border = BorderStroke(LiteBorder.Default, colors.line),
    ) { Column { head(0f) } }
    if (!open) return
    val close = { scope.launch { grown.animateTo(0f, move); open = false }; Unit }
    Popup(WholeWindow, close, PopupProperties(focusable = true)) {
        var window by remember { mutableStateOf(Offset.Zero) }
        val at = grown.value
        Box(Modifier.fillMaxSize().onGloballyPositioned { window = it.positionOnScreen() }.semantics { paneTitle = title }) {
            Box(Modifier.fillMaxSize().graphicsLayer { alpha = at }.background(colors.materialScrim).pointerInput(Unit) { detectTapGestures { close() } })
            Layout({
                Surface(shape = shape, color = colors.bg, contentColor = colors.fg, shadowElevation = LiteSpace.S2 * at, border = BorderStroke(LiteBorder.Default, colors.line)) {
                    Box {
                        Column(Modifier.verticalScroll(rememberScrollState())) {
                            head(at)
                            Column(Modifier.graphicsLayer { alpha = ((at - 0.6f) / 0.4f).coerceIn(0f, 1f) }.padding(horizontal = LiteSpace.S6).padding(bottom = LiteSpace.S6), Arrangement.spacedBy(LiteSpace.S4), content = content)
                        }
                        Box(Modifier.align(Alignment.TopEnd).graphicsLayer { alpha = at }.padding(LiteSpace.S2)) {
                            LiteIconButton(close, Modifier.background(colors.bg, CircleShape)) { Icon(ChatIcons.Cancel, labels.closeOverlay, Modifier.size(LitePlatform.IconControl)) }
                        }
                    }
                }
            }, Modifier.fillMaxSize().safeDrawingPadding().padding(LiteSpace.S4)) { surfaces, constraints ->
                val from = card.translate(-window.x, -window.y)
                val wide = min(constraints.maxWidth, 480.dp.roundToPx())
                val full = min(constraints.maxHeight, surfaces.first().minIntrinsicHeight(wide)).toFloat()
                val size = IntSize(lerp(from.width, wide.toFloat(), at).roundToInt(), lerp(from.height, full, at).roundToInt())
                val surface = surfaces.first().measure(Constraints.fixed(size.width.coerceAtLeast(0), size.height.coerceAtLeast(0)))
                layout(constraints.maxWidth, constraints.maxHeight) {
                    val over = coordinates?.positionInRoot() ?: Offset.Zero
                    surface.place(
                        lerp(from.left - over.x, (constraints.maxWidth - wide) / 2f, at).roundToInt(),
                        lerp(from.top - over.y, (constraints.maxHeight - full) / 2f, at).roundToInt(),
                    )
                }
            }
        }
    }
}

private fun lerp(from: Float, to: Float, at: Float) = from + (to - from) * at

/** The picture of [LiteImageCropper] and the part people chose. Make one with [rememberLiteImageCropperState]. */
@Stable
public class LiteImageCropperState(public val image: ImageBitmap, public val aspect: Float = 1f, public val maxZoom: Float = 4f) {
    private var middle by mutableStateOf(Offset(image.width / 2f, image.height / 2f))

    /** From 1, where the picture just fills the frame, to [maxZoom]. */
    public var zoom: Float by mutableFloatStateOf(1f)
        private set

    private val part: Size
        get() {
            val width = min(image.width.toFloat(), image.height * aspect) / zoom
            return Size(width, width / aspect)
        }

    /** The chosen part, in pixels of the picture. */
    public val area: Rect get() = Rect(Offset(middle.x - part.width / 2, middle.y - part.height / 2), part)

    /** Zooms around the middle of the frame. */
    public fun zoomTo(value: Float) {
        zoom = value.coerceIn(1f, maxZoom)
        move(Offset.Zero)
    }

    /** Moves the frame over the picture, in pixels of the picture. */
    public fun move(by: Offset) {
        val room = part
        middle = Offset(
            (middle.x + by.x).coerceIn(room.width / 2, image.width - room.width / 2),
            (middle.y + by.y).coerceIn(room.height / 2, image.height - room.height / 2),
        )
    }

    /** A new picture with only the chosen part. Call it off the main thread for a large picture. */
    public fun crop(): ImageBitmap {
        val at = area
        val left = at.left.roundToInt().coerceIn(0, image.width - 1)
        val top = at.top.roundToInt().coerceIn(0, image.height - 1)
        val width = at.width.roundToInt().coerceIn(1, image.width - left)
        val height = at.height.roundToInt().coerceIn(1, image.height - top)
        return Bitmap.createBitmap(image.asAndroidBitmap(), left, top, width, height).asImageBitmap()
    }
}

@Composable
public fun rememberLiteImageCropperState(image: ImageBitmap, aspect: Float = 1f, maxZoom: Float = 4f): LiteImageCropperState =
    remember(image, aspect, maxZoom) { LiteImageCropperState(image, aspect, maxZoom) }

/**
 * Chooses the part of a picture to use. The frame stays and the picture moves under it: drag it, and zoom with two fingers or
 * the slider. The picture always fills the frame. Get the result from [LiteImageCropperState.crop].
 *
 * @param round a round frame, for profile pictures. The result itself is still a square.
 */
@Composable
public fun LiteImageCropper(state: LiteImageCropperState, modifier: Modifier = Modifier, round: Boolean = false) {
    val labels = LocalLiteNavigationLabels.current
    val colors = LiteTheme.colors
    var moving by remember { mutableStateOf(false) }
    var frame by remember { mutableStateOf(Size.Zero) }
    val lines by animateFloatAsState(if (moving) 1f else 0f, tween(LitePlatform.MotionNormal), label = "thirds")
    Column(modifier.fillMaxWidth(), Arrangement.spacedBy(LiteSpace.S3)) {
        Canvas(
            Modifier.fillMaxWidth().height(288.dp).clip(RoundedCornerShape(LiteRadius.Lg)).background(colors.muted)
                .pointerInput(state) {
                    awaitEachGesture {
                        awaitFirstDown(requireUnconsumed = false)
                        moving = true
                        do {
                            val event = awaitPointerEvent()
                            val pan = event.calculatePan()
                            val pinch = event.calculateZoom()
                            if (pinch != 1f) state.zoomTo(state.zoom * pinch)
                            if (pan != Offset.Zero && frame.width > 0) state.move(-pan * (state.area.width / frame.width))
                            event.changes.forEach { if (it.positionChanged()) it.consume() }
                        } while (event.changes.any { it.pressed })
                        moving = false
                    }
                }
                .semantics {
                    contentDescription = labels.picture
                    val step = state.area.width / 10
                    customActions = listOf(labels.moveLeft to Offset(step, 0f), labels.moveRight to Offset(-step, 0f), labels.moveUp to Offset(0f, step), labels.moveDown to Offset(0f, -step))
                        .map { (name, by) -> CustomAccessibilityAction(name) { state.move(by); true } }
                },
        ) {
            val room = Size(size.width - LiteSpace.S6.toPx() * 2, size.height - LiteSpace.S6.toPx() * 2)
            val width = min(room.width, room.height * state.aspect)
            frame = Size(width, width / state.aspect)
            val at = Rect(Offset((size.width - frame.width) / 2, (size.height - frame.height) / 2), frame)
            val scale = frame.width / state.area.width
            drawImage(
                state.image,
                dstOffset = IntOffset((at.left - state.area.left * scale).roundToInt(), (at.top - state.area.top * scale).roundToInt()),
                dstSize = IntSize((state.image.width * scale).roundToInt(), (state.image.height * scale).roundToInt()),
                filterQuality = FilterQuality.Medium,
            )
            val hole = Path().apply { if (round) addOval(at) else addRoundRect(RoundRect(at, CornerRadius(LiteRadius.Sm.toPx()))) }
            clipPath(hole, ClipOp.Difference) { drawRect(colors.bg.copy(alpha = 0.7f)) }
            clipPath(hole) {
                for (third in 1..2) {
                    val x = at.left + at.width * third / 3
                    val y = at.top + at.height * third / 3
                    drawLine(LitePrimitives.White, Offset(x, at.top), Offset(x, at.bottom), 1.dp.toPx(), alpha = 0.7f * lines)
                    drawLine(LitePrimitives.White, Offset(at.left, y), Offset(at.right, y), 1.dp.toPx(), alpha = 0.7f * lines)
                }
            }
            drawPath(hole, LitePrimitives.White, style = Stroke(LiteBorder.Strong.toPx()))
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
            Body(labels.zoom, Modifier.hidden())
            LiteSlider(state.zoom, state::zoomTo, Modifier.weight(1f).semantics { contentDescription = labels.zoom }, 1f..state.maxZoom)
        }
    }
}
