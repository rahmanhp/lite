package liteds.components

import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.BottomSheetDefaults
import androidx.compose.material3.BottomSheetScaffold
import androidx.compose.material3.BottomSheetScaffoldState
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.SheetState
import androidx.compose.material3.rememberBottomSheetScaffoldState
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.Dp
import liteds.tokens.LitePlatform
import liteds.tokens.LiteTheme

private val SheetShape = RoundedCornerShape(topStart = LitePlatform.RadiusSheet, topEnd = LitePlatform.RadiusSheet)

/** A sheet over a scrim that blocks the screen. Show it only while it is open; it slides in by itself. */
@ExperimentalMaterial3Api
@Composable
public fun LiteModalBottomSheet(
    onDismissRequest: () -> Unit,
    modifier: Modifier = Modifier,
    sheetState: SheetState = rememberModalBottomSheetState(),
    content: @Composable ColumnScope.() -> Unit,
) {
    ModalBottomSheet(
        onDismissRequest = onDismissRequest,
        modifier = modifier,
        sheetState = sheetState,
        shape = SheetShape,
        containerColor = LiteTheme.colors.bg,
        contentColor = LiteTheme.colors.fg,
        scrimColor = LiteTheme.colors.materialScrim,
        dragHandle = { BottomSheetDefaults.DragHandle(color = LiteTheme.colors.lineStrong) },
        content = content,
    )
}

/** A screen with a sheet at the bottom that stays open next to the [content]. */
@ExperimentalMaterial3Api
@Composable
public fun LiteBottomSheetScaffold(
    sheetContent: @Composable ColumnScope.() -> Unit,
    modifier: Modifier = Modifier,
    scaffoldState: BottomSheetScaffoldState = rememberBottomSheetScaffoldState(),
    sheetPeekHeight: Dp = BottomSheetDefaults.SheetPeekHeight,
    topBar: (@Composable () -> Unit)? = null,
    content: @Composable (PaddingValues) -> Unit,
) {
    BottomSheetScaffold(
        sheetContent = sheetContent,
        modifier = modifier,
        scaffoldState = scaffoldState,
        sheetPeekHeight = sheetPeekHeight,
        sheetShape = SheetShape,
        sheetContainerColor = LiteTheme.colors.bg,
        sheetContentColor = LiteTheme.colors.fg,
        sheetDragHandle = { BottomSheetDefaults.DragHandle(color = LiteTheme.colors.lineStrong) },
        topBar = topBar,
        containerColor = LiteTheme.colors.bg,
        contentColor = LiteTheme.colors.fg,
        content = content,
    )
}
