package liteds.blocks

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import liteds.components.LiteButton
import liteds.components.LiteButtonVariant
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One page of [LiteWelcomeStepsBlock]. */
public data class LiteWelcomeStep(val icon: ImageVector, val title: String, val text: String)

/** The words of [LiteWelcomeStepsBlock]. The defaults are an example: replace them with your own. */
public data class LiteWelcomeStepsContent(
    val steps: List<LiteWelcomeStep> = listOf(
        LiteWelcomeStep(LiteBlockIcons.StarFilled, "Everything in one place", "Keep notes, tasks and files together, on every device."),
        LiteWelcomeStep(LiteBlockIcons.Search, "Find it fast", "Search reads titles, text and tags."),
        LiteWelcomeStep(LiteBlockIcons.Users, "Work together", "Share a project and edit at the same time."),
    ),
    val skip: String = "Skip",
    val next: String = "Next",
    val start: String = "Get started",
    val position: (step: Int, count: Int) -> String = { step, count -> "Step $step of $count" },
)

/** A few short steps that explain the app, with a way to skip. Keep it to three steps at most. */
@Composable
public fun LiteWelcomeStepsBlock(
    onFinish: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteWelcomeStepsContent = LiteWelcomeStepsContent(),
) {
    val pager = rememberPagerState { content.steps.size }
    val scope = rememberCoroutineScope()
    val last = pager.currentPage == content.steps.lastIndex

    Scaffold(
        modifier = modifier,
        bottomBar = {
            Row(
                Modifier.navigationBarsPadding().fillMaxWidth().padding(LiteSpace.S4),
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                if (last) Box(Modifier) else LiteButton(onFinish, variant = LiteButtonVariant.Text) { Text(content.skip) }
                LiteButton({ if (last) onFinish() else scope.launch { pager.animateScrollToPage(pager.currentPage + 1) } }) {
                    Text(if (last) content.start else content.next)
                }
            }
        },
    ) { padding ->
        Column(Modifier.fillMaxSize().padding(padding), horizontalAlignment = Alignment.CenterHorizontally) {
            HorizontalPager(pager, Modifier.weight(1f)) { page -> Step(content.steps[page]) }
            Dots(pager.currentPage, content.steps.size, content.position(pager.currentPage + 1, content.steps.size))
        }
    }
}

@Composable
private fun Step(step: LiteWelcomeStep) {
    Column(
        Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(LiteSpace.S6),
        verticalArrangement = Arrangement.spacedBy(LiteSpace.S3, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(Modifier.size(220.dp).background(LiteTheme.colors.primarySubtle, CircleShape), Alignment.Center) {
            Icon(step.icon, contentDescription = null, Modifier.size(LiteSpace.S12), LiteTheme.colors.link)
        }
        Text(
            step.title,
            Modifier.padding(top = LiteSpace.S4).semantics { heading() },
            textAlign = TextAlign.Center,
            style = MaterialTheme.typography.headlineMedium,
        )
        Text(step.text, color = LiteTheme.colors.fgMuted, textAlign = TextAlign.Center)
    }
}

@Composable
private fun Dots(current: Int, count: Int, description: String) {
    Row(
        Modifier.padding(LiteSpace.S4).semantics { contentDescription = description },
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S2),
    ) {
        repeat(count) { index ->
            val color = if (index == current) LiteTheme.colors.link else LiteTheme.colors.lineStrong
            Box(Modifier.height(LiteSpace.S2).width(if (index == current) LiteSpace.S6 else LiteSpace.S2).background(color, CircleShape))
        }
    }
}
