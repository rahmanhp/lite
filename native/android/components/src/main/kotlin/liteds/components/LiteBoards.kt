package liteds.components

import android.text.format.Formatter
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGesturesAfterLongPress
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Row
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
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusDirection
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.center
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.toSize
import kotlin.math.abs
import kotlin.math.roundToInt
import kotlinx.coroutines.flow.filter
import kotlinx.coroutines.launch
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteSpring
import liteds.tokens.LiteTheme

/** One card of a [LiteKanban]. */
@Immutable
public class LiteKanbanCard(
    public val id: String,
    public val title: String,
    public val details: String? = null,
    /** A short label on top, such as "Design", in the color of [tone]. */
    public val label: String? = null,
    public val tone: LiteDataTone = LiteDataTone.Neutral,
    public val person: LitePerson? = null,
    /** Something small at the bottom, such as a date. */
    public val note: String? = null,
)

/** A step of the work with its cards. More cards than the [limit] shows a warning, but people can still add them. */
@Immutable
public class LiteKanbanColumn(
    public val id: String,
    public val title: String,
    public val cards: List<LiteKanbanCard>,
    public val tone: LiteDataTone = LiteDataTone.Neutral,
    public val limit: Int? = null,
)

/**
 * Work in columns. People hold a card and drag it, or choose a column in its menu. A card moves only when it is dropped: a line
 * shows where.
 *
 * @param onMove gets the id of the card, the id of the column it goes to, and its place there once it has left its old one.
 * @param onAdd adds a button at the end of each column.
 * @param onOpen gets the card people tap.
 */
@Composable
public fun LiteKanban(
    columns: List<LiteKanbanColumn>,
    onMove: (cardId: String, columnId: String, index: Int) -> Unit,
    modifier: Modifier = Modifier,
    columnWidth: Dp = 272.dp,
    onAdd: ((columnId: String) -> Unit)? = null,
    onOpen: ((LiteKanbanCard) -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val current by rememberUpdatedState(columns)
    val scroll = rememberScrollState()
    val density = LocalDensity.current
    // Where everything is on the screen, to find the place under the finger.
    val places = remember { mutableStateMapOf<String, Rect>() }
    var board by remember { mutableStateOf(Rect.Zero) }
    var held by remember { mutableStateOf<LiteKanbanCard?>(null) }
    var finger by remember { mutableStateOf(Offset.Zero) }
    var grip by remember { mutableStateOf(Offset.Zero) }
    var news by remember { mutableStateOf<String?>(null) }

    val move = { card: LiteKanbanCard, to: LiteKanbanColumn, index: Int ->
        news = labels.movedTo(card.title, to.title, index + 1, to.cards.count { it.id != card.id } + 1)
        onMove(card.id, to.id, index)
    }
    // The column under the finger, and the place between the other cards.
    val target by remember {
        derivedStateOf {
            val card = held ?: return@derivedStateOf null
            val column = current.find { (places["column ${it.id}"] ?: Rect.Zero).let { at -> finger.x >= at.left && finger.x < at.right } } ?: return@derivedStateOf null
            column to column.cards.filter { it.id != card.id }.count { (places[it.id] ?: Rect.Zero).center.y < finger.y }
        }
    }
    // Near an edge, the board scrolls along.
    LaunchedEffect(held != null) {
        val edge = with(density) { LiteSpace.S12.toPx() }
        while (held != null) {
            withFrameNanos { }
            if (finger.x > board.right - edge) scroll.scrollBy(edge / 5) else if (finger.x < board.left + edge) scroll.scrollBy(-edge / 5)
        }
    }

    Box(modifier.onGloballyPositioned { board = it.boundsInRoot() }) {
        Row(Modifier.horizontalScroll(scroll), Arrangement.spacedBy(LiteSpace.S3)) {
            for (column in columns) {
                key(column.id) {
                    val over = column.limit != null && column.cards.size > column.limit
                    val line = target?.takeIf { it.first.id == column.id }?.second
                    Column(
                        Modifier.width(columnWidth).onGloballyPositioned { places["column ${column.id}"] = Rect(it.positionInRoot(), it.size.toSize()) }
                            .background(colors.surface, RoundedCornerShape(LitePlatform.RadiusCard)).group(column.title).padding(LiteSpace.S2),
                        Arrangement.spacedBy(LiteSpace.S2),
                    ) {
                        Row(
                            Modifier.padding(horizontal = LiteSpace.S2, vertical = LiteSpace.S1).semantics(mergeDescendants = true) { heading() },
                            Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically,
                        ) {
                            Dot(column.tone.solid())
                            Body(column.title, Modifier.weight(1f, fill = false), weight = FontWeight.SemiBold, lines = 1)
                            Small(
                                if (column.limit == null) "${column.cards.size}" else "${column.cards.size}/${column.limit}",
                                Modifier.semantics { contentDescription = labels.cards(column.cards.size) + if (over) ", ${labels.overLimit}" else "" },
                                if (over) colors.danger else colors.fgMuted, if (over) FontWeight.SemiBold else null,
                            )
                        }
                        val others = column.cards.filter { it.id != held?.id }
                        for (card in column.cards) {
                            key(card.id) {
                                if (line != null && card.id != held?.id && others.indexOf(card) == line) DropLine()
                                val drag = Modifier.pointerInput(card.id) {
                                    detectDragGesturesAfterLongPress(
                                        onDragStart = {
                                            grip = it
                                            finger = (places[card.id] ?: Rect.Zero).topLeft + it
                                            held = current.flatMap { column -> column.cards }.find { it.id == card.id }
                                        },
                                        onDragEnd = {
                                            val now = held
                                            val to = target
                                            held = null
                                            if (now != null && to != null) {
                                                val (goal, index) = to
                                                if (goal.cards.indexOfFirst { it.id == now.id } != index) move(now, goal, index)
                                            }
                                        },
                                        onDragCancel = { held = null },
                                    ) { pointer, by ->
                                        pointer.consume()
                                        finger += by
                                    }
                                }
                                KanbanCard(
                                    card,
                                    Modifier.fillMaxWidth().onGloballyPositioned { places[card.id] = Rect(it.positionInRoot(), it.size.toSize()) }
                                        .alpha(if (held?.id == card.id) 0.4f else 1f).then(drag),
                                    onOpen,
                                ) { close ->
                                    Small(labels.moveTo, Modifier.padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S1))
                                    for (to in columns.filter { it.id != column.id }) {
                                        LiteDropdownMenuItem({ Text(to.title) }, { close(); move(card, to, to.cards.size) }, leadingIcon = { Dot(to.tone.solid()) })
                                    }
                                    val at = column.cards.indexOf(card)
                                    if (at > 0) LiteDropdownMenuItem({ Text(labels.moveUp) }, { close(); move(card, column, at - 1) })
                                    if (at < column.cards.lastIndex) LiteDropdownMenuItem({ Text(labels.moveDown) }, { close(); move(card, column, at + 1) })
                                }
                            }
                        }
                        if (line == others.size) DropLine()
                        if (column.cards.isEmpty()) Small(labels.noCards, Modifier.fillMaxWidth().padding(vertical = LiteSpace.S5).wrapContentWidth())
                        if (onAdd != null) {
                            LiteButton({ onAdd(column.id) }, Modifier.fillMaxWidth(), LiteButtonVariant.Text) {
                                ButtonIcon(ChatIcons.Plus)
                                Text(labels.addCard(column.title), maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        }
        held?.let { card ->
            val at = finger - grip - board.topLeft
            KanbanCard(
                card,
                Modifier.offset { IntOffset(at.x.roundToInt(), at.y.roundToInt()) }.width(columnWidth - LiteSpace.S4).rotate(2f)
                    .shadow(LiteSpace.S3, RoundedCornerShape(LiteRadius.Md)).hidden(),
                null, null,
            )
        }
        Announcement(news)
    }
}

@Composable
private fun DropLine() {
    Box(Modifier.fillMaxWidth().height(LiteBorder.Strong).background(LiteTheme.colors.link, CircleShape))
}

@Composable
private fun KanbanCard(
    card: LiteKanbanCard, modifier: Modifier, onOpen: ((LiteKanbanCard) -> Unit)?, menu: (@Composable ColumnScope.(close: () -> Unit) -> Unit)?,
) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LiteRadius.Md)
    val open = if (onOpen == null) Modifier else Modifier.clickable { onOpen(card) }
    Row(modifier.clip(shape).background(colors.bg).border(LiteBorder.Default, colors.line, shape).then(open).padding(start = LiteSpace.S3)) {
        Column(Modifier.weight(1f).padding(vertical = LiteSpace.S3).semantics(mergeDescendants = true) {}, Arrangement.spacedBy(6.dp)) {
            if (card.label != null) Pill(card.label, container = card.tone.soft(), color = card.tone.solid())
            Body(card.title, weight = FontWeight.Medium)
            if (card.details != null) Small(card.details, lines = 3)
            if (card.person != null || card.note != null) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    if (card.person != null) {
                        PersonMark(card.person, LiteSpace.S6)
                        Small(card.person.name, Modifier.weight(1f, fill = false), lines = 1)
                    }
                    if (card.note != null) Small(card.note, lines = 1)
                }
            }
        }
        if (menu != null) MoreMenu(LocalLiteChatLabels.current.options(card.title), items = menu) else Spacer(Modifier.width(LiteSpace.S3))
    }
}

/** What a [LiteFile] is, for its icon and color. */
public enum class LiteFileKind { Folder, Document, Pdf, Image, Video, Audio, Archive, Code }

/**
 * A file or a folder.
 *
 * @param parent the id of the folder it is in, or null for the first level.
 * @param size in bytes.
 * @param changed as people read it: "Yesterday".
 */
@Immutable
public data class LiteFile(
    public val id: String,
    public val name: String,
    public val kind: LiteFileKind,
    public val parent: String? = null,
    public val size: Long? = null,
    public val changed: String? = null,
    public val picture: Painter? = null,
)

/** What people can do in a [LiteFileManager]. Leave out what they can't. */
@Immutable
public class LiteFileActions(
    public val onOpen: ((LiteFile) -> Unit)? = null,
    public val onRename: ((id: String, name: String) -> Unit)? = null,
    public val onDelete: ((id: String) -> Unit)? = null,
    public val onMove: ((id: String, parent: String?) -> Unit)? = null,
    public val onNewFolder: ((name: String, parent: String?) -> Unit)? = null,
)

/**
 * Folders and files: people look through them, search, and change them. It keeps no files itself, so change [files] in the
 * [actions].
 */
@Composable
public fun LiteFileManager(files: List<LiteFile>, actions: LiteFileActions, modifier: Modifier = Modifier, title: String? = null) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var folder by rememberSaveable { mutableStateOf<String?>(null) }
    var query by rememberSaveable { mutableStateOf("") }
    var grid by rememberSaveable { mutableStateOf(false) }
    // The file whose name is being changed. With an empty id, a new folder.
    var naming by remember { mutableStateOf<LiteFile?>(null) }
    var moving by remember { mutableStateOf<LiteFile?>(null) }
    // A folder that is gone sends people back to the first level.
    val at = folder?.takeIf { id -> files.any { it.id == id } }
    val path = generateSequence(files.find { it.id == at }) { one -> files.find { it.id == one.parent } }.take(files.size).toList().asReversed()
    val shown = files.filter { it.parent == at && it.name.contains(query.trim(), ignoreCase = true) }
        .sortedWith(compareBy({ it.kind != LiteFileKind.Folder }, { it.name.lowercase() }))
    val open = { file: LiteFile ->
        if (file.kind == LiteFileKind.Folder) {
            folder = file.id
            query = ""
        } else {
            actions.onOpen?.invoke(file)
        }
    }

    ChatCard(modifier) {
        Row(Modifier.padding(horizontal = LiteSpace.S2), verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f).horizontalScroll(rememberScrollState()), verticalAlignment = Alignment.CenterVertically) {
                val steps = listOf<LiteFile?>(null) + path
                steps.forEachIndexed { i, step ->
                    val last = i == steps.lastIndex
                    if (i > 0) Icon(ChatIcons.ChevronRight, null, Modifier.size(14.dp), colors.fgMuted)
                    Box(
                        Modifier.heightIn(min = LitePlatform.SizeTarget).clip(RoundedCornerShape(LiteRadius.Md)).clickable(!last) { folder = step?.id; query = "" }
                            .padding(horizontal = LiteSpace.S2),
                        Alignment.Center,
                    ) { Body(step?.name ?: title ?: labels.allFiles, color = if (last) colors.fg else colors.fgMuted, weight = if (last) FontWeight.SemiBold else null, lines = 1) }
                }
            }
            if (actions.onNewFolder != null) IconAction(DataIcons.FolderAdd, labels.newFolder) { naming = LiteFile("", "", LiteFileKind.Folder, at) }
            IconAction(if (grid) AgentIcons.Rows else DataIcons.Grid, if (grid) labels.showAsList else labels.showAsGrid) { grid = !grid }
        }
        LiteTextField(
            query, { query = it }, Modifier.fillMaxWidth().padding(horizontal = LiteSpace.S4).padding(bottom = LiteSpace.S3).semantics { contentDescription = labels.searchFolder },
            placeholder = { Text(labels.searchFolder) }, leadingIcon = { Icon(DataIcons.Search, null, Modifier.size(LitePlatform.IconControl)) }, singleLine = true,
        )
        Line()
        if (shown.isEmpty()) Body(if (query.isBlank()) labels.emptyFolder else labels.nothingFound, Modifier.fillMaxWidth().padding(LiteSpace.S8).wrapContentWidth(), colors.fgMuted)
        val menu: @Composable (LiteFile) -> Unit = { file ->
            if (actions.onRename != null || actions.onMove != null || actions.onDelete != null) {
                MoreMenu(LocalLiteChatLabels.current.options(file.name)) { close ->
                    if (actions.onRename != null) LiteDropdownMenuItem({ Text(labels.rename) }, { close(); naming = file })
                    if (actions.onMove != null) LiteDropdownMenuItem({ Text(labels.moveTo) }, { close(); moving = file })
                    if (actions.onDelete != null) LiteDropdownMenuItem({ Text(labels.delete) }, { close(); actions.onDelete.invoke(file.id) }, destructive = true)
                }
            }
        }
        if (grid) {
            BoxWithConstraints(Modifier.padding(LiteSpace.S3)) {
                val columns = (maxWidth / 150.dp).toInt().coerceAtLeast(2)
                Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                    for (row in shown.chunked(columns)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
                            for (file in row) {
                                key(file.id) {
                                    val shape = RoundedCornerShape(LiteRadius.Md)
                                    Column(Modifier.weight(1f).clip(shape).border(LiteBorder.Default, colors.line, shape).clickable { open(file) }) {
                                        Box(Modifier.fillMaxWidth().height(80.dp).background(colors.surface), Alignment.Center) {
                                            if (file.picture != null) Image(file.picture, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) else FileIcon(file.kind, 32.dp)
                                        }
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Small(file.name, Modifier.weight(1f).padding(start = LiteSpace.S3), colors.fg, FontWeight.Medium, 1)
                                            menu(file)
                                        }
                                    }
                                }
                            }
                            repeat(columns - row.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
            }
        } else {
            for (file in shown) {
                key(file.id) {
                    Row(Modifier.fillMaxWidth().clickable { open(file) }.heightIn(min = 56.dp).padding(start = LiteSpace.S4, end = LiteSpace.S1), Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically) {
                        FileIcon(file.kind, LiteSpace.S6)
                        Column(Modifier.weight(1f)) {
                            Body(file.name, weight = FontWeight.Medium, lines = 1)
                            val size = if (file.kind == LiteFileKind.Folder) labels.items(files.count { it.parent == file.id }) else file.size?.let { Formatter.formatShortFileSize(LocalContext.current, it) }
                            Small(listOfNotNull(size, file.changed).joinToString(" · "), lines = 1)
                        }
                        menu(file)
                    }
                }
            }
        }
    }

    naming?.let { file ->
        val isNew = file.id.isEmpty()
        var name by remember(file) { mutableStateOf(file.name) }
        LiteAlertDialog(
            { naming = null },
            confirmButton = {
                LiteButton(
                    {
                        naming = null
                        if (isNew) actions.onNewFolder?.invoke(name.trim(), at) else if (name.trim() != file.name) actions.onRename?.invoke(file.id, name.trim())
                    },
                    variant = LiteButtonVariant.Text, enabled = name.isNotBlank(),
                ) { Text(labels.save) }
            },
            dismissButton = { LiteButton({ naming = null }, variant = LiteButtonVariant.Text) { Text(labels.cancel) } },
            title = { Text(if (isNew) labels.newFolder else labels.rename) },
            text = { LiteTextField(name, { name = it }, label = { Text(labels.name) }, singleLine = true) },
        )
    }
    moving?.let { file ->
        // A folder can't go into itself or a folder inside it.
        val inside = { one: LiteFile -> generateSequence(one) { up -> files.find { it.id == up.parent } }.take(files.size).any { it.id == file.id } }
        LiteAlertDialog(
            { moving = null },
            confirmButton = {},
            dismissButton = { LiteButton({ moving = null }, variant = LiteButtonVariant.Text) { Text(labels.cancel) } },
            title = { Text(labels.moveTo) },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    for (to in listOf<LiteFile?>(null) + files.filter { it.kind == LiteFileKind.Folder && !inside(it) }) {
                        if (to?.id == file.parent) continue
                        Row(
                            Modifier.fillMaxWidth().clickable { moving = null; actions.onMove?.invoke(file.id, to?.id) }.heightIn(min = LitePlatform.SizeTarget),
                            Arrangement.spacedBy(LiteSpace.S3), Alignment.CenterVertically,
                        ) {
                            FileIcon(LiteFileKind.Folder, LiteSpace.S5)
                            Body(to?.name ?: title ?: labels.allFiles)
                        }
                    }
                }
            },
        )
    }
}

@Composable
private fun FileIcon(kind: LiteFileKind, size: Dp) {
    val colors = LiteTheme.colors
    val (icon, tint) = when (kind) {
        LiteFileKind.Folder -> DataIcons.Folder to colors.link
        LiteFileKind.Document -> ChatIcons.FileText to colors.fgMuted
        LiteFileKind.Pdf -> DataIcons.FilePdf to colors.danger
        LiteFileKind.Image -> DataIcons.FileImage to colors.success
        LiteFileKind.Video -> DataIcons.FileVideo to colors.warning
        LiteFileKind.Audio -> DataIcons.MusicNote to colors.info
        LiteFileKind.Archive -> DataIcons.FileZip to colors.fgMuted
        LiteFileKind.Code -> AgentIcons.FileCode to colors.fgMuted
    }
    Icon(icon, null, Modifier.size(size), tint)
}

/** What people write in a column of a [LiteEditableGrid]. The cells of a [Check] column are "true" or "false". */
public enum class LiteGridKind { Text, Number, Check }

/**
 * A column of a [LiteEditableGrid].
 *
 * @param check looks at what people wrote and says what is wrong, or gives null when it is fine.
 */
@Immutable
public class LiteGridColumn(
    public val key: String,
    public val title: String,
    public val width: Dp = 120.dp,
    public val kind: LiteGridKind = LiteGridKind.Text,
    public val isReadOnly: Boolean = false,
    public val check: ((String) -> String?)? = null,
)

/** A row, with the text of each cell by the key of its column. */
@Immutable
public data class LiteGridRow(public val id: String, public val cells: Map<String, String>)

/**
 * A small sheet: people change the cells in place, and Next on the keyboard goes on to the next one.
 *
 * @param onChange gets a new value when it is right: when people leave the cell, and at once for a check.
 * @param onAddRow adds a button under the rows.
 */
@Composable
public fun LiteEditableGrid(
    columns: List<LiteGridColumn>,
    rows: List<LiteGridRow>,
    label: String,
    onChange: (rowId: String, key: String, value: String) -> Unit,
    modifier: Modifier = Modifier,
    onAddRow: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    var problem by remember { mutableStateOf<Pair<String, String>?>(null) }
    ChatCard(modifier.group(label)) {
        Column(Modifier.horizontalScroll(rememberScrollState())) {
            Row(Modifier.background(colors.surface).height(LiteSpace.S10), verticalAlignment = Alignment.CenterVertically) {
                Spacer(Modifier.width(LiteSpace.S10))
                for (column in columns) {
                    Text(
                        column.title, Modifier.width(column.width).padding(horizontal = LiteSpace.S3).semantics { heading() }, colors.fgMuted, maxLines = 1, overflow = TextOverflow.Ellipsis,
                        textAlign = if (column.kind == LiteGridKind.Number) TextAlign.End else null, style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
            rows.forEachIndexed { i, row ->
                key(row.id) {
                    Row(
                        Modifier.height(LitePlatform.SizeTarget).drawBehind {
                            drawLine(colors.line, Offset.Zero, Offset(size.width, 0f), LiteBorder.Default.toPx())
                        },
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Small("${i + 1}", Modifier.width(LiteSpace.S10).wrapContentWidth().hidden())
                        for (column in columns) {
                            val value = row.cells[column.key].orEmpty()
                            val name = "${column.title}, ${labels.row(i + 1)}"
                            VerticalDivider(color = colors.line)
                            Box(Modifier.width(column.width - LiteBorder.Default).fillMaxHeight(), Alignment.CenterStart) {
                                if (column.kind == LiteGridKind.Check) {
                                    LiteCheckbox(value == "true", { onChange(row.id, column.key, "$it") }, Modifier.semantics { contentDescription = name }, enabled = !column.isReadOnly)
                                } else {
                                    val id = "${row.id} ${column.key}"
                                    GridCell(column, value, name, { wrong -> if (wrong != null) problem = id to wrong else if (problem?.first == id) problem = null }) { onChange(row.id, column.key, it) }
                                }
                            }
                        }
                    }
                }
            }
        }
        problem?.let { (_, wrong) ->
            Line()
            Row(Modifier.padding(LiteSpace.S3).semantics { liveRegion = LiveRegionMode.Polite }, Arrangement.spacedBy(LiteSpace.S2), Alignment.CenterVertically) {
                Icon(ChatIcons.WarningCircle, null, Modifier.size(LitePlatform.IconInline), colors.danger)
                Body(wrong, color = colors.danger)
            }
        }
        if (onAddRow != null) {
            Line()
            LiteButton(onAddRow, variant = LiteButtonVariant.Text) {
                ButtonIcon(ChatIcons.Plus)
                Text(labels.addRow)
            }
        }
    }
}

@Composable
private fun GridCell(column: LiteGridColumn, value: String, name: String, onProblem: (String?) -> Unit, onChange: (String) -> Unit) {
    val colors = LiteTheme.colors
    val focus = LocalFocusManager.current
    var text by remember(value) { mutableStateOf(value) }
    var focused by remember { mutableStateOf(false) }
    var wrong by remember { mutableStateOf<String?>(null) }
    val edge = if (wrong != null) colors.danger else if (focused) colors.link else Color.Transparent
    BasicTextField(
        text, { text = it },
        Modifier.fillMaxSize()
            .onFocusChanged {
                // What people wrote counts when they leave the cell.
                if (focused && !it.isFocused) {
                    wrong = if (text == value) null else column.check?.invoke(text)
                    onProblem(wrong)
                    if (wrong == null && text != value) onChange(text)
                }
                focused = it.isFocused
            }
            .semantics {
                contentDescription = name
                wrong?.let { error(it) }
            }
            .border(LiteBorder.Strong, edge)
            .padding(horizontal = LiteSpace.S3)
            .wrapContentHeight(),
        readOnly = column.isReadOnly,
        textStyle = MaterialTheme.typography.bodyMedium.copy(
            color = if (column.isReadOnly) colors.fgMuted else colors.fg,
            textAlign = if (column.kind == LiteGridKind.Number) TextAlign.End else TextAlign.Start,
        ),
        keyboardOptions = KeyboardOptions(keyboardType = if (column.kind == LiteGridKind.Number) KeyboardType.Decimal else KeyboardType.Text, imeAction = ImeAction.Next),
        keyboardActions = KeyboardActions(onNext = { if (!focus.moveFocus(FocusDirection.Next)) focus.clearFocus() }),
        singleLine = true,
        cursorBrush = SolidColor(colors.link),
    )
}

/**
 * Cards on a pile. People swipe the top one to the right or to the left, or use the buttons.
 *
 * @param key something that is different for each card.
 * @param left what a swipe to the left means, such as "Skip".
 * @param right what a swipe to the right means, such as "Save".
 * @param onChoose gets the card and whether it went to the right.
 * @param onUndo gets the card that came back. Without it, there is no undo button.
 */
@Composable
public fun <T : Any> LiteSwipeDeck(
    cards: List<T>,
    key: (T) -> Any,
    left: String,
    right: String,
    onChoose: (card: T, right: Boolean) -> Unit,
    modifier: Modifier = Modifier,
    onUndo: ((card: T) -> Unit)? = null,
    height: Dp = 320.dp,
    card: @Composable BoxScope.(T) -> Unit,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteDataLabels.current
    val scope = rememberCoroutineScope()
    // For each card that went away, whether it went to the right.
    var gone by rememberSaveable { mutableStateOf(listOf<Boolean>()) }
    var width by remember { mutableIntStateOf(1) }
    val offset = remember { Animatable(0f) }
    val at = gone.size
    val throwAway = { toRight: Boolean ->
        val top = cards.getOrNull(at)
        if (top != null && !(offset.isRunning && abs(offset.targetValue) > width)) {
            scope.launch {
                offset.animateTo(width * if (toRight) 1.5f else -1.5f, tween(LitePlatform.MotionSlow))
                gone = gone + toRight
                offset.snapTo(0f)
                onChoose(top, toRight)
            }
        }
    }
    Column(modifier, Arrangement.spacedBy(LiteSpace.S4), Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth().height(height).onSizeChanged { width = maxOf(1, it.width) }) {
            if (at >= cards.size) {
                val shape = RoundedCornerShape(LiteRadius.Xl)
                Box(Modifier.matchParentSize().border(LiteBorder.Default, colors.lineStrong, shape), Alignment.Center) { Body(labels.deckEmpty, color = colors.fgMuted) }
            }
            for (i in minOf(at + 2, cards.lastIndex) downTo at) {
                key(key(cards[i])) {
                    val depth = i - at
                    val top = depth == 0
                    val shape = RoundedCornerShape(LiteRadius.Xl)
                    val drag = if (!top) Modifier.hidden() else Modifier
                        .pointerInput(at) {
                            detectHorizontalDragGestures(
                                onDragEnd = {
                                    if (abs(offset.value) > width * 0.3f) throwAway(offset.value > 0) else scope.launch { offset.animateTo(0f, spring(LiteSpring.GentleDampingRatio, LiteSpring.SnappyStiffness)) }
                                },
                                onDragCancel = { scope.launch { offset.animateTo(0f) } },
                            ) { pointer, by ->
                                pointer.consume()
                                scope.launch { offset.snapTo(offset.value + by) }
                            }
                        }
                        .semantics {
                            customActions = listOf(
                                CustomAccessibilityAction(right) { throwAway(true); true },
                                CustomAccessibilityAction(left) { throwAway(false); true },
                            )
                        }
                    Box(
                        Modifier.fillMaxSize().padding(bottom = LiteSpace.S4)
                            .graphicsLayer {
                                // The cards under it grow while the top one goes away.
                                val away = minOf(1f, abs(offset.value) / width)
                                val back = if (top) 0f else depth - away
                                translationX = if (top) offset.value else 0f
                                rotationZ = if (top) offset.value / width * 12 else 0f
                                translationY = back * LiteSpace.S2.toPx()
                                scaleX = 1 - back * 0.05f
                                scaleY = scaleX
                            }
                            .then(drag)
                            .shadow(LiteSpace.S1, shape).clip(shape).background(colors.bg).border(LiteBorder.Default, colors.line, shape),
                    ) {
                        card(cards[i])
                        if (top) {
                            val away = offset.value / width
                            Stamp(right, colors.success, Modifier.align(Alignment.TopStart).alpha((away * 4).coerceIn(0f, 1f)))
                            Stamp(left, colors.danger, Modifier.align(Alignment.TopEnd).alpha((-away * 4).coerceIn(0f, 1f)))
                        }
                    }
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3), verticalAlignment = Alignment.CenterVertically) {
            LiteButton({ throwAway(false) }, variant = LiteButtonVariant.Outlined, enabled = at < cards.size) { Text(left) }
            if (onUndo != null) {
                IconAction(AgentIcons.Undo, labels.undo, enabled = at > 0) {
                    val back = cards[at - 1]
                    val from = if (gone.last()) 1.5f else -1.5f
                    gone = gone.dropLast(1)
                    scope.launch {
                        offset.snapTo(width * from)
                        offset.animateTo(0f, tween(LitePlatform.MotionSlow))
                    }
                    onUndo(back)
                }
            }
            LiteButton({ throwAway(true) }, enabled = at < cards.size) { Text(right) }
        }
        Small(labels.cardsLeft(maxOf(0, cards.size - at)), Modifier.semantics { liveRegion = LiveRegionMode.Polite })
    }
}

@Composable
private fun Stamp(text: String, color: Color, modifier: Modifier) {
    Text(
        text, modifier.padding(LiteSpace.S4).background(LiteTheme.colors.bg, CircleShape).border(LiteBorder.Strong, color, CircleShape)
            .padding(horizontal = LiteSpace.S3, vertical = LiteSpace.S1).hidden(),
        color, style = MaterialTheme.typography.titleSmall,
    )
}
