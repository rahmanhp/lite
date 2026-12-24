package liteds.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.LocalContentColor
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ProvideTextStyle
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

// Pieces the AI chat components share.

internal val TileSize = 40.dp

/** A square with an icon that says what a card or row is about. */
@Composable
internal fun IconTile(
    icon: ImageVector?,
    modifier: Modifier = Modifier,
    size: Dp = TileSize,
    container: Color = LiteTheme.colors.muted,
    tint: Color = LiteTheme.colors.fgMuted,
) {
    Box(modifier.size(size).clip(RoundedCornerShape(LiteRadius.Md)).background(container), Alignment.Center) {
        if (icon == null) Working() else Icon(icon, contentDescription = null, Modifier.size(LitePlatform.IconControl), tint)
    }
}

/** The ring for something that is still going on. The words next to it say what. */
@Composable
internal fun Working(modifier: Modifier = Modifier) {
    CircularProgressIndicator(
        modifier.size(LitePlatform.IconInline),
        color = LiteTheme.colors.link,
        trackColor = LiteTheme.colors.lineStrong,
        strokeWidth = LiteBorder.Strong,
    )
}

/** A name with one line of details under it. */
@Composable
internal fun NameAndDetails(
    name: String,
    details: String?,
    modifier: Modifier = Modifier,
    detailsColor: Color = LiteTheme.colors.fgMuted,
    nameLines: Int = Int.MAX_VALUE,
    nameOverflow: TextOverflow = TextOverflow.Ellipsis,
) {
    Column(modifier, verticalArrangement = Arrangement.spacedBy(LiteBorder.Strong)) {
        Text(name, color = LiteTheme.colors.fg, style = MaterialTheme.typography.titleMedium, maxLines = nameLines, overflow = nameOverflow)
        if (details != null) Text(details, color = detailsColor, style = MaterialTheme.typography.bodySmall)
    }
}

/** The bordered card of Tool Call, Approval and Clarifying Question. */
@Composable
internal fun ChatCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Surface(
        modifier.fillMaxWidth(),
        shape = RoundedCornerShape(LitePlatform.RadiusCard),
        color = LiteTheme.colors.bg,
        contentColor = LiteTheme.colors.fg,
        border = BorderStroke(LiteBorder.Default, LiteTheme.colors.line),
    ) {
        Column(content = content)
    }
}

/** The assistant's avatar. */
@Composable
internal fun AssistantMark(modifier: Modifier = Modifier, size: Dp = 28.dp) {
    val label = LocalLiteChatLabels.current.assistant
    Box(modifier.size(size).clip(CircleShape).background(LiteTheme.colors.primarySubtle), Alignment.Center) {
        Icon(ChatIcons.Sparkle, label, Modifier.size(size * 0.57f), LiteTheme.colors.link)
    }
}

/** Has no looks: TalkBack reads [text] when it changes, and people can swipe to it. */
@Composable
internal fun Announcement(text: String?, modifier: Modifier = Modifier) {
    Box(
        modifier.size(LiteBorder.Default).semantics {
            liveRegion = LiveRegionMode.Polite
            if (text != null) contentDescription = text
        },
    )
}

/** Text and icons inside [content] start from this [style] and [color]. */
@Composable
internal fun WithText(style: TextStyle, color: Color, content: @Composable () -> Unit) {
    CompositionLocalProvider(LocalContentColor provides color) { ProvideTextStyle(style, content) }
}

/** A round letter in the color of its place in a list, for a site or file without an icon. */
@Composable
internal fun LetterMark(name: String, index: Int, size: Dp, modifier: Modifier = Modifier) {
    val colors = LiteTheme.colors
    val (container, text) = when (index % 3) {
        0 -> colors.primarySubtle to colors.link
        1 -> colors.successSubtle to colors.success
        else -> colors.warningSubtle to colors.warning
    }
    Box(modifier.size(size).clip(CircleShape).background(container), Alignment.Center) {
        Text(
            name.trim().take(1).uppercase(),
            color = text,
            style = MaterialTheme.typography.labelMedium.copy(fontWeight = FontWeight.Medium),
        )
    }
}

/** Takes something that only decorates out of what TalkBack reads. */
internal fun Modifier.hidden(): Modifier = clearAndSetSemantics {}

internal val CardPadding = Modifier.padding(LiteSpace.S4)
