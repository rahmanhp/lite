package liteds.blocks

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import liteds.components.LiteButton
import liteds.components.LiteIconButton
import liteds.components.LiteTopAppBar
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/** One plan of [LiteChoosePlanBlock]. Say in [price] how often it is charged. */
public data class LitePricingPlan(val id: String, val name: String, val details: String, val price: String)

/** The words of [LiteChoosePlanBlock]. The defaults are an example: replace them with your own. */
public data class LiteChoosePlanContent(
    val title: String = "Choose a plan",
    val back: String = "Back",
    val plans: List<LitePricingPlan> = listOf(
        LitePricingPlan("free", "Free", "For one person", "Rp0"),
        LitePricingPlan("pro", "Pro", "Unlimited projects", "Rp49.000 / month"),
        LitePricingPlan("team", "Team", "Shared team spaces", "Rp39.000 / person / month"),
    ),
    val next: String = "Continue",
)

/** Plans as radio buttons, with the price of each. The first plan is selected; put the free one there. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
public fun LiteChoosePlanBlock(
    onContinue: (planId: String) -> Unit,
    onBack: () -> Unit,
    modifier: Modifier = Modifier,
    content: LiteChoosePlanContent = LiteChoosePlanContent(),
) {
    var selected by rememberSaveable { mutableStateOf(content.plans.first().id) }

    Scaffold(
        modifier = modifier,
        topBar = {
            LiteTopAppBar(
                { Text(content.title) },
                navigationIcon = { LiteIconButton(onBack) { Icon(LiteBlockIcons.Back, content.back) } },
            )
        },
        bottomBar = {
            LiteButton({ onContinue(selected) }, Modifier.navigationBarsPadding().padding(LiteSpace.S4).fillMaxWidth()) {
                Text(content.next)
            }
        },
    ) { padding ->
        Column(
            Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(padding).padding(LiteSpace.S4).selectableGroup(),
            verticalArrangement = Arrangement.spacedBy(LiteSpace.S3),
        ) {
            content.plans.forEach { plan -> PlanRow(plan, plan.id == selected) { selected = plan.id } }
        }
    }
}

@Composable
private fun PlanRow(plan: LitePricingPlan, selected: Boolean, onSelect: () -> Unit) {
    val colors = LiteTheme.colors
    val shape = RoundedCornerShape(LitePlatform.RadiusCard)
    Surface(
        Modifier.clip(shape).selectable(selected, role = Role.RadioButton, onClick = onSelect),
        shape,
        color = if (selected) colors.bg else colors.surface,
        border = if (selected) BorderStroke(LiteBorder.Strong, colors.link) else BorderStroke(LiteBorder.Default, colors.line),
    ) {
        Row(
            Modifier.fillMaxWidth().padding(LiteSpace.S4),
            horizontalArrangement = Arrangement.spacedBy(LiteSpace.S4),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            RadioButton(
                selected,
                onClick = null,
                colors = RadioButtonDefaults.colors(selectedColor = colors.link, unselectedColor = colors.fgMuted),
            )
            Column(verticalArrangement = Arrangement.spacedBy(LiteSpace.S1)) {
                Text(plan.name, style = MaterialTheme.typography.titleMedium)
                Text(plan.details, color = colors.fgMuted, style = MaterialTheme.typography.bodyMedium)
                Text(plan.price, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}
