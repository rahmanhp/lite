package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import java.text.NumberFormat
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.components.LiteUsageMeter
import liteds.components.LiteUsagePart
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** The words of [LiteLimitReachedBlock]. The defaults are an example: replace them with your own. */
public data class LiteLimitReachedContent(
    val back: String = "Back",
    val title: String = "Your storage is full",
    val text: String = "Everything you saved is safe and you can still open it. New uploads wait until there is room.",
    val meter: String = "Storage",
    val note: String = "Files in the trash count too.",
    val amount: (Double) -> String = { "${NumberFormat.getInstance().format(it)} GB" },
    val parts: List<LiteUsagePart> = listOf(
        LiteUsagePart("Videos", 8.6), LiteUsagePart("Images", 4.1), LiteUsagePart("Documents", 1.5), LiteUsagePart("Trash", 0.8),
    ),
    val limit: Double = 15.0,
    val room: String = "Make room",
    val roomText: String = "Empty the trash and remove large files. This frees 3.2 GB right away.",
    val review: String = "Review large files",
    val more: String = "Get more space",
    val moreText: String = "100 GB for $2 a month. You can go back at any time.",
    val upgrade: String = "Upgrade",
)

/** A limit that people ran into: what still works, what fills it up, and two ways on. One of them is free. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteLimitReachedBlock(
    onReview: () -> Unit,
    onUpgrade: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteLimitReachedContent = LiteLimitReachedContent(),
) {
    val colors = LiteTheme.colors
    Scaffold(
        modifier = modifier,
        topBar = { LiteTopAppBar({}, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } }) },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().padding(padding).verticalScroll(rememberScrollState()).padding(LiteSpace.S4),
            Arrangement.spacedBy(LiteSpace.S4),
            Alignment.CenterHorizontally,
        ) {
            Column(
                Modifier
                    .widthIn(max = 640.dp)
                    .fillMaxWidth()
                    .background(colors.warningSubtle, RoundedCornerShape(LitePlatform.RadiusCard))
                    .padding(LiteSpace.S4),
                Arrangement.spacedBy(LiteSpace.S1),
            ) {
                Text(
                    content.title,
                    Modifier.semantics { heading() },
                    color = colors.warning,
                    style = MaterialTheme.typography.titleLarge,
                )
                Text(content.text)
            }
            LiteCard(Modifier.widthIn(max = 640.dp).fillMaxWidth(), LiteCardVariant.Outlined) {
                val used = content.parts.sumOf { it.value }
                LiteUsageMeter(content.meter, used, content.limit, parts = content.parts, format = content.amount, note = content.note)
            }
            Choice(content.room, content.roomText) { LiteButton(onReview, variant = LiteButtonVariant.Outlined) { Text(content.review) } }
            Choice(content.more, content.moreText) { LiteButton(onUpgrade) { Text(content.upgrade) } }
        }
    }
}

@Composable
private fun Choice(title: String, text: String, button: @Composable () -> Unit) {
    LiteCard(Modifier.widthIn(max = 640.dp).fillMaxWidth(), LiteCardVariant.Outlined) {
        Text(title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
        Text(
            text,
            Modifier.padding(top = LiteSpace.S1, bottom = LiteSpace.S3),
            color = LiteTheme.colors.fgMuted,
            style = MaterialTheme.typography.bodyMedium,
        )
        button()
    }
}
