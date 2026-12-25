package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.components.LiteCard
import liteds.components.LiteIconButton
import liteds.components.LiteListItem
import liteds.components.LiteTextField
import liteds.components.LiteTextFieldVariant
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** A group of articles in [LiteHelpCenterBlock]. */
public data class LiteHelpTopic(val id: String, val title: String, val details: String, val icon: ImageVector)

/** The words of [LiteHelpCenterBlock]. The defaults are an example: replace them with your own. */
public data class LiteHelpCenterContent(
    val title: String = "How can we help?",
    val back: String = "Back",
    val search: String = "Search the help center",
    val clear: String = "Clear search",
    val topics: List<LiteHelpTopic> = listOf(
        LiteHelpTopic("start", "Getting started", "Set up your workspace and first project.", LiteBlockIcons.Rocket),
        LiteHelpTopic("team", "Your team", "Invite people and choose what they can do.", LiteBlockIcons.Users),
        LiteHelpTopic("billing", "Billing", "Plans, invoices and payment methods.", LiteBlockIcons.Card),
        LiteHelpTopic("security", "Security", "Passkeys, sessions and two-step sign-in.", LiteBlockIcons.Shield),
        LiteHelpTopic("connections", "Connections", "Link the tools you already use.", LiteBlockIcons.Plug),
        LiteHelpTopic("problems", "Something is wrong", "Fix the most common problems.", LiteBlockIcons.Lifebuoy),
    ),
    val popular: String = "Popular articles",
    val articles: List<String> = listOf(
        "Invite people to your workspace",
        "Change your plan",
        "Sign in with a passkey",
        "Export your data",
        "Cancel a subscription",
    ),
    val results: (count: Int, text: String) -> String = { count, text ->
        if (count > 0) "$count for “$text”" else "Nothing for “$text”. Try another word, or ask us."
    },
    val contact: String = "Still stuck?",
    val contactText: String = "A person answers within one working day.",
    val ask: String = "Contact support",
)

/** Search first, then topics, popular articles and a way to reach a person. Results follow what people type. */
@Composable
public fun LiteHelpCenterBlock(
    onOpenTopic: (id: String) -> Unit,
    onOpenArticle: (title: String) -> Unit,
    onContact: () -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteHelpCenterContent = LiteHelpCenterContent(),
) {
    val colors = LiteTheme.colors
    var text by rememberSaveable { mutableStateOf("") }
    val query = text.trim()
    val articles = content.articles.filter { it.contains(query, ignoreCase = true) }

    Scaffold(modifier = modifier, topBar = { BackBar(content.title, content.back, onBack) }) { padding ->
        LazyColumn(Modifier.fillMaxSize(), contentPadding = padding) {
            item {
                LiteTextField(
                    text,
                    { text = it },
                    Modifier.fillMaxWidth().padding(LiteSpace.S4, LiteSpace.S2),
                    LiteTextFieldVariant.Filled,
                    label = { Text(content.search) },
                    leadingIcon = { Icon(LiteBlockIcons.Search, contentDescription = null) },
                    trailingIcon = if (text.isEmpty()) null else ({ LiteIconButton({ text = "" }) { Icon(LiteBlockIcons.Close, content.clear) } }),
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                )
            }
            if (query.isEmpty()) {
                items(content.topics, key = { it.id }) { topic ->
                    LiteListItem(
                        { Text(topic.title) },
                        supporting = { Text(topic.details) },
                        leading = { IconTile(topic.icon, colors.link, colors.primarySubtle) },
                        onClick = { onOpenTopic(topic.id) },
                    )
                }
                item { GroupTitle(content.popular) }
            } else {
                item {
                    Text(
                        content.results(articles.size, query),
                        Modifier.padding(LiteSpace.S4, LiteSpace.S2).semantics { liveRegion = LiveRegionMode.Polite },
                        color = colors.fgMuted,
                    )
                }
            }
            items(articles) { article ->
                LiteListItem(
                    { Text(article) },
                    trailing = { Icon(LiteBlockIcons.ChevronRight, contentDescription = null) },
                    onClick = { onOpenArticle(article) },
                )
            }
            item {
                LiteCard(Modifier.fillMaxWidth().padding(LiteSpace.S4)) {
                    Text(content.contact, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleMedium)
                    Text(content.contactText, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                    LiteButton(onContact, Modifier.padding(top = LiteSpace.S3), LiteButtonVariant.Tonal) { Text(content.ask) }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BackBar(title: String, back: String, onBack: () -> Unit) {
    LiteTopAppBar({ Text(title) }, navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, back) } })
}

@Composable
private fun IconTile(icon: ImageVector, color: Color = LiteTheme.colors.fgMuted, container: Color = LiteTheme.colors.muted) {
    Box(Modifier.size(LiteSpace.S10).background(container, CircleShape), Alignment.Center) { Icon(icon, contentDescription = null, tint = color) }
}

@Composable
private fun GroupTitle(text: String) {
    Text(
        text,
        Modifier.padding(horizontal = LiteSpace.S4, vertical = LiteSpace.S2).semantics { heading() },
        color = LiteTheme.colors.link,
        style = MaterialTheme.typography.titleSmall,
    )
}
