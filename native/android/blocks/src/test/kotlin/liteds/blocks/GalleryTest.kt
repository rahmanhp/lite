package liteds.blocks

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.ViewRootForTest
import androidx.compose.ui.test.isRoot
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onLast
import java.io.File
import liteds.components.LiteMaterialTheme
import liteds.tokens.LiteSpace
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.ParameterizedRobolectricTestRunner
import org.robolectric.ParameterizedRobolectricTestRunner.Parameters
import org.robolectric.annotation.Config

/** Draws every block in Light and Dark to build/gallery, to look at. Fails when one can't be drawn. */
@RunWith(ParameterizedRobolectricTestRunner::class)
@Config(qualifiers = "w392dp-h800dp-xhdpi")
class GalleryTest(private val dark: Boolean) {
    @get:Rule
    val compose = createComposeRule()

    @Test
    fun signIn() = draw("sign-in") { LiteSignInBlock({ _, _ -> }, {}, {}) }

    @Test
    fun signUp() = draw("sign-up") { LiteSignUpBlock({ _, _, _ -> }, {}, {}) }

    @Test
    fun resetPassword() = draw("reset-password") { LiteResetPasswordBlock({}, {}) }

    @Test
    fun twoStep() = draw("two-step") { LiteTwoStepBlock({}, {}, {}) }

    @Test
    fun welcomeSteps() = draw("welcome-steps") { LiteWelcomeStepsBlock({}) }

    @Test
    fun choosePlan() = draw("choose-plan") { LiteChoosePlanBlock({}, {}) }

    @Test
    fun inviteTeam() = draw("invite-team") { LiteInviteTeamBlock({}, {}, {}, people = listOf("ana@example.com", "citra@example.com")) }

    @Test
    fun checklist() = draw("checklist") {
        Surface(Modifier.fillMaxSize()) { Box(Modifier.padding(LiteSpace.S4)) { LiteChecklistBlock({}) } }
    }

    @Test
    fun statsOverview() = draw("stats-overview") { LiteStatsOverviewBlock(initialPeriod = 1, bottomBar = { Bar() }) }

    @Test
    fun recentActivity() = draw("recent-activity") { LiteRecentActivityBlock({}, {}, bottomBar = { Bar() }) }

    @Test
    fun accountSettings() = draw("account-settings") { LiteAccountSettingsBlock(true, {}, false, {}, {}, {}, {}) }

    @Test
    fun filteredList() = draw("filtered-list") { LiteFilteredListBlock({}, bottomBar = { Bar() }) }

    @Test
    fun teamMembers() = draw("team-members") { LiteTeamMembersBlock({}, {}, {}, {}) }

    @Test
    fun emptyState() = draw("empty-state") { LiteEmptyStateBlock({}, bottomBar = { Bar() }) }

    @Test
    fun whatsNew() = draw("whats-new") { LiteWhatsNewBlock({}) }

    @Test
    fun upgrade() = draw("upgrade") { LiteUpgradeBlock({}, {}, {}) }

    @Test
    fun help() = draw("help") { LiteHelpBlock({}, {}) }

    @Test
    fun appShell() = draw("app-shell") { LiteAppShellBlock({}, initialDestination = 2) }

    @Test
    fun feedback() = draw("feedback") {
        LiteFeedbackBlock((1..5).map { LiteUpload("photo-0$it.jpg", it <= 3) }, {}, message = "photo-06.jpg removed", onUndo = {})
    }

    @Test
    fun confirmDelete() = draw("confirm-delete") { LiteConfirmDeleteBlock({}, {}, {}, {}, initiallyAsking = true) }

    @Test
    fun notFound() = draw("not-found") { LiteNotFoundBlock({}, {}) }

    @Test
    fun list() = draw("list-detail-list") { LiteListDetailBlock() }

    @Test
    fun detail() = draw("list-detail-detail") { LiteListDetailBlock(initialId = "website") }

    @Test
    @Config(qualifiers = "w880dp-h800dp-xhdpi")
    fun unfolded() = draw("list-detail-unfolded") { LiteListDetailBlock(initialId = "website") }

    @Test
    @Config(qualifiers = "w720dp-h800dp-xhdpi")
    fun tabletop() = draw("tabletop") { LiteTabletopBlock(0.6f, {}, false, {}, {}, {}, {}, isTabletop = true) }

    @Composable
    private fun Bar() = LiteAppNavigationBar(LiteAppShellContent().destinations, 0, {})

    private fun draw(name: String, content: @Composable () -> Unit) {
        compose.setContent { LiteMaterialTheme(dark) { content() } }
        compose.waitForIdle()
        // The last root is the open dialog when there is one: draw the screen first, then the dialog over it.
        val roots = compose.onAllNodes(isRoot())
        val screen = (roots[0].fetchSemanticsNode().root as ViewRootForTest).view.rootView
        val top = (roots.onLast().fetchSemanticsNode().root as ViewRootForTest).view.rootView
        val bitmap = Bitmap.createBitmap(screen.width, screen.height, Bitmap.Config.ARGB_8888)
        compose.runOnUiThread {
            val canvas = Canvas(bitmap)
            screen.draw(canvas)
            if (top !== screen) {
                canvas.drawColor(0x66000000)
                canvas.translate((screen.width - top.width) / 2f, (screen.height - top.height) / 2f)
                top.draw(canvas)
            }
        }
        val file = File("build/gallery/$name-${if (dark) "dark" else "light"}.png")
        file.parentFile?.mkdirs()
        file.outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    companion object {
        @JvmStatic
        @Parameters(name = "dark={0}")
        fun themes() = listOf(false, true)
    }
}
