package liteds.blocks

import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import liteds.components.LiteCard
import liteds.components.LiteCardVariant
import liteds.components.LiteLinearProgressIndicator
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteRadius
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One step of [LiteChecklistBlock]. */
public data class LiteChecklistStep(val id: String, val title: String, val text: String, val isDone: Boolean = false)

/** The words of [LiteChecklistBlock]. The defaults are an example: replace them with your own. */
public data class LiteChecklistContent(
    val title: String = "Finish setting up",
    val steps: List<LiteChecklistStep> = listOf(
        LiteChecklistStep("account", "Create your account", "Name, email and password", isDone = true),
        LiteChecklistStep("kit", "Duplicate a Figma kit", "Start from ready-made parts", isDone = true),
        LiteChecklistStep("team", "Invite your team", "Share a link or send emails"),
        LiteChecklistStep("library", "Publish your library", "Make components available to every file"),
    ),
    val progress: (done: Int, total: Int) -> String = { done, total -> "$done of $total done" },
    val done: String = "Done",
)

/** What is done and what is next, with progress at the top and the open steps as buttons. Put it on a home screen. */
@Composable
public fun LiteChecklistBlock(
    onOpen: (stepId: String) -> Unit,
    modifier: Modifier = Modifier,
    content: LiteChecklistContent = LiteChecklistContent(),
) {
    val colors = LiteTheme.colors
    val done = content.steps.count { it.isDone }
    LiteCard(modifier.fillMaxWidth(), LiteCardVariant.Outlined) {
        Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S3)) {
            Text(content.title, Modifier.semantics { heading() }, style = MaterialTheme.typography.titleLarge)
            LiteLinearProgressIndicator({ done.toFloat() / content.steps.size }, Modifier.fillMaxWidth())
            Text(content.progress(done, content.steps.size), color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
            content.steps.forEach { step -> StepRow(step, content.done) { onOpen(step.id) } }
        }
    }
}

@Composable
private fun StepRow(step: LiteChecklistStep, done: String, onOpen: () -> Unit) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LiteRadius.Md)
    // An open step is a button with a line around it; a done step is only text.
    val row = if (step.isDone) {
        Modifier.semantics(mergeDescendants = true) {}
    } else {
        Modifier.clip(shape).border(LiteBorder.Default, colors.line, shape).clickable(role = Role.Button, onClick = onOpen)
    }
    Row(
        row.fillMaxWidth().heightIn(min = LitePlatform.SizeTarget).padding(LiteSpace.S3),
        horizontalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(
            if (step.isDone) LiteBlockIcons.CheckCircle else LiteBlockIcons.Add,
            contentDescription = null,
            Modifier.size(LitePlatform.IconControl),
            if (step.isDone) colors.success else colors.fgMuted,
        )
        Column(Modifier.weight(1f)) {
            Text(step.title, style = MaterialTheme.typography.titleSmall)
            Text(if (step.isDone) done else step.text, color = colors.fgMuted, style = MaterialTheme.typography.bodySmall)
        }
        if (!step.isDone) {
            Icon(LiteBlockIcons.ChevronRight, contentDescription = null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
        }
    }
}
