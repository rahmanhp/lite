package liteds.components

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.view.ViewGroup
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import liteds.tokens.LiteBorder
import liteds.tokens.LitePlatform
import liteds.tokens.LiteSpace
import liteds.tokens.LiteTheme

/**
 * The place for work that is too big for a message: a page, a document, a drawing. A bar with the title, the version and
 * what you can do with it, then the work itself, as a preview or as code. Give it a height.
 *
 * @param details the kind of work, such as "Document" or "Web page".
 * @param code its source, for Copy. With both a [preview] and code, there is a switch between them.
 * @param writing shows that the work is still coming in.
 * @param version the version on screen, from 0, out of [versions].
 * @param onFullScreenChange shows Full screen.
 * @param preview the finished work, as people will see it.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
public fun LiteArtifactPanel(
    title: String,
    modifier: Modifier = Modifier,
    details: String? = null,
    icon: ImageVector? = null,
    code: String? = null,
    writing: Boolean = false,
    version: Int = 0,
    versions: Int = 1,
    onVersionChange: (Int) -> Unit = {},
    onDownload: (() -> Unit)? = null,
    fullScreen: Boolean = false,
    onFullScreenChange: ((Boolean) -> Unit)? = null,
    onClose: (() -> Unit)? = null,
    preview: (@Composable () -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    var showCode by rememberSaveable { mutableStateOf(false) }
    val both = code != null && preview != null
    ChatCard(modifier.semantics { isTraversalGroup = true }) {
        Row(
            Modifier.fillMaxWidth().padding(start = LiteSpace.S3, end = LiteSpace.S1, top = LiteSpace.S1, bottom = LiteSpace.S1),
            Arrangement.spacedBy(LiteSpace.S3),
            Alignment.CenterVertically,
        ) {
            if (writing) Box(Modifier.size(TileSize), Alignment.Center) { Working() }
            else IconTile(icon ?: ChatIcons.FileText, container = colors.primarySubtle, tint = colors.link)
            Column(Modifier.weight(1f)) {
                Text(
                    title, Modifier.semantics { heading() }, colors.fg,
                    overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.titleMedium,
                )
                val line = if (writing) labels.writing else details
                if (line != null) {
                    Text(
                        line, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, colors.fgMuted,
                        overflow = TextOverflow.Ellipsis, maxLines = 1, style = MaterialTheme.typography.bodySmall,
                    )
                }
            }
            if (onFullScreenChange != null) {
                PanelButton(
                    if (fullScreen) AgentIcons.FullscreenExit else AgentIcons.FullscreenEnter,
                    if (fullScreen) labels.exitFullScreen else labels.fullScreen,
                ) { onFullScreenChange(!fullScreen) }
            }
            if (onClose != null) PanelButton(ChatIcons.Cancel, labels.close, onClose)
        }
        if (versions > 1 || code != null || onDownload != null) {
            FlowRow(
                Modifier.fillMaxWidth().padding(start = LiteSpace.S3, end = LiteSpace.S1),
                Arrangement.SpaceBetween,
                itemVerticalAlignment = Alignment.CenterVertically,
            ) {
                if (both) {
                    LiteSegmentedButtons(listOf(labels.preview, labels.code), if (showCode) 1 else 0, { showCode = it == 1 }, Modifier.width(IntrinsicSize.Max))
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    LiteBranchSwitcher(version, versions, onVersionChange)
                    if (code != null) CopyButton(code)
                    if (onDownload != null) PanelButton(AgentIcons.Download, labels.download, onDownload)
                }
            }
        }
        HorizontalDivider(color = colors.line)
        Crossfade(both && showCode || preview == null, Modifier.fillMaxWidth().weight(1f), label = "view") { source ->
            if (source) {
                SelectionContainer(Modifier.fillMaxWidth().background(colors.surface).verticalScroll(rememberScrollState()).horizontalScroll(rememberScrollState())) {
                    Text(
                        code.orEmpty(), Modifier.padding(LiteSpace.S4), colors.fg, softWrap = false,
                        style = MaterialTheme.typography.bodyMedium.copy(fontFamily = FontFamily.Monospace),
                    )
                }
            } else {
                Box(Modifier.fillMaxWidth()) { preview?.invoke() }
            }
        }
    }
}

@Composable
private fun PanelButton(icon: ImageVector, label: String, onClick: () -> Unit) {
    LiteIconButton(onClick) { Icon(icon, label, Modifier.size(LitePlatform.IconControl), LiteTheme.colors.fgMuted) }
}

public enum class LiteWebDevice { Desktop, Tablet, Phone }

public enum class LiteWebPreviewStatus {
    Ready,

    /** The page is still being built. */
    Loading,
    Error,
}

/**
 * A page the assistant built, running in a small browser: an address, back, forward, reload, and a switch between the widths
 * of a desktop, a tablet and a phone. The page cannot read files or data of your app. Give it a height.
 *
 * Your app needs the `INTERNET` permission to show a [url].
 *
 * @param html the page itself, instead of a [url].
 * @param address the text of the address bar. The [url] when left out.
 * @param onAddressChange lets people type another address. Called with Go on the keyboard.
 * @param onDeviceChange shows the switch, on wide screens.
 * @param onOpen shows Open in the browser.
 */
@Composable
public fun LiteWebPreview(
    title: String,
    modifier: Modifier = Modifier,
    url: String? = null,
    html: String? = null,
    address: String? = null,
    onAddressChange: ((String) -> Unit)? = null,
    status: LiteWebPreviewStatus = LiteWebPreviewStatus.Ready,
    device: LiteWebDevice = LiteWebDevice.Desktop,
    onDeviceChange: ((LiteWebDevice) -> Unit)? = null,
    onOpen: (() -> Unit)? = null,
) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val page = remember { WebPage() }
    val loading = status == LiteWebPreviewStatus.Loading || (status == LiteWebPreviewStatus.Ready && page.loading)
    val failed = status == LiteWebPreviewStatus.Error || (status == LiteWebPreviewStatus.Ready && page.failed)
    ChatCard(modifier.semantics { isTraversalGroup = true; contentDescription = title }) {
        BoxWithConstraints {
            val wide = maxWidth >= 560.dp
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                if (wide || page.canGoBack || page.canGoForward) {
                    LiteIconButton({ page.view?.goBack() }, enabled = page.canGoBack) { Icon(AgentIcons.ArrowLeft, labels.back, Modifier.size(LitePlatform.IconControl)) }
                    LiteIconButton({ page.view?.goForward() }, enabled = page.canGoForward) { Icon(ChatIcons.ArrowRight, labels.forward, Modifier.size(LitePlatform.IconControl)) }
                }
                LiteIconButton({ page.failed = false; page.view?.reload() }) {
                    val turn = if (loading) turning(LitePlatform.MotionLoop) else 0f
                    Icon(ChatIcons.Retry, labels.reload, Modifier.size(LitePlatform.IconControl).graphicsLayer { rotationZ = turn }, colors.fgMuted)
                }
                AddressBar(address ?: url.orEmpty(), onAddressChange, Modifier.weight(1f).padding(end = LiteSpace.S2))
                if (wide && onDeviceChange != null) {
                    for ((name, icon, label) in listOf(
                        Triple(LiteWebDevice.Desktop, AgentIcons.Desktop, labels.desktop),
                        Triple(LiteWebDevice.Tablet, AgentIcons.Tablet, labels.tablet),
                        Triple(LiteWebDevice.Phone, AgentIcons.Phone, labels.phone),
                    )) {
                        val on = device == name
                        LiteIconButton(
                            { onDeviceChange(name) },
                            Modifier.semantics { selected = on },
                            if (on) LiteIconButtonVariant.Tonal else LiteIconButtonVariant.Standard,
                        ) { Icon(icon, label, Modifier.size(LitePlatform.IconControl)) }
                    }
                }
                if (onOpen != null) PanelButton(AgentIcons.OpenOutside, labels.openInBrowser, onOpen)
            }
        }
        HorizontalDivider(color = colors.line)
        Box(Modifier.fillMaxWidth().weight(1f).heightIn(min = 160.dp).background(colors.surface), Alignment.TopCenter) {
            if (status == LiteWebPreviewStatus.Ready) {
                val width = when (device) { LiteWebDevice.Desktop -> null; LiteWebDevice.Tablet -> 768.dp; LiteWebDevice.Phone -> 375.dp }
                Page(
                    page, url, html,
                    Modifier
                        .then(if (width == null) Modifier else Modifier.widthIn(max = width).border(LiteBorder.Default, colors.line))
                        .fillMaxSize()
                        .graphicsLayer { alpha = if (failed) 0f else 1f },
                )
            }
            if (loading) LinearProgressIndicator(Modifier.fillMaxWidth(), color = colors.primary, trackColor = colors.line)
            if (failed) {
                Column(
                    Modifier.align(Alignment.Center).widthIn(max = 280.dp).padding(LiteSpace.S6).semantics(mergeDescendants = true) { liveRegion = LiveRegionMode.Assertive },
                    Arrangement.spacedBy(LiteSpace.S1),
                    Alignment.CenterHorizontally,
                ) {
                    StatusMark(LiteWorkStatus.Error, Modifier.padding(bottom = LiteSpace.S2), size = LiteSpace.S8)
                    Text(labels.pageFailed, color = colors.fg, textAlign = TextAlign.Center, style = MaterialTheme.typography.titleMedium)
                    Text(labels.pageFailedHint, color = colors.fgMuted, textAlign = TextAlign.Center, style = MaterialTheme.typography.bodyMedium)
                }
            }
            Announcement(if (loading) labels.loading else null)
        }
    }
}

@Composable
private fun AddressBar(address: String, onChange: ((String) -> Unit)?, modifier: Modifier) {
    val colors = LiteTheme.colors
    val labels = LocalLiteAgentLabels.current
    val focus = LocalFocusManager.current
    var draft by remember(address) { mutableStateOf(address) }
    Row(
        modifier.background(colors.muted, CircleShape).heightIn(min = LiteSpace.S10).padding(horizontal = LiteSpace.S3),
        Arrangement.spacedBy(6.dp),
        Alignment.CenterVertically,
    ) {
        Icon(AgentIcons.Lock, null, Modifier.size(LitePlatform.IconInline), colors.fgMuted)
        BasicTextField(
            draft, { draft = it },
            Modifier.weight(1f).semantics { contentDescription = labels.address },
            readOnly = onChange == null,
            textStyle = MaterialTheme.typography.bodySmall.copy(color = colors.fg),
            keyboardOptions = KeyboardOptions(KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Uri, imeAction = ImeAction.Go),
            keyboardActions = KeyboardActions(onGo = { onChange?.invoke(draft.trim()); focus.clearFocus() }),
            singleLine = true,
            cursorBrush = SolidColor(colors.primary),
        )
    }
}

/** What the web view of a preview is doing. */
private class WebPage {
    var view: WebView? = null
    var shown: Pair<String?, String?>? = null
    var loading by mutableStateOf(false)
    var failed by mutableStateOf(false)
    var canGoBack by mutableStateOf(false)
    var canGoForward by mutableStateOf(false)
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun Page(page: WebPage, url: String?, html: String?, modifier: Modifier) {
    val current by rememberUpdatedState(page)
    AndroidView(
        factory = { context ->
            WebView(context).apply {
                layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                settings.javaScriptEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                settings.useWideViewPort = true
                webViewClient = object : WebViewClient() {
                    override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
                        current.loading = true
                        current.failed = false
                    }

                    override fun onPageFinished(view: WebView, url: String?) {
                        current.loading = false
                        current.canGoBack = view.canGoBack()
                        current.canGoForward = view.canGoForward()
                    }

                    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                        // An image that is missing is not a page that failed.
                        if (request.isForMainFrame) current.failed = true
                    }
                }
                page.view = this
            }
        },
        modifier = modifier,
        onRelease = { page.view = null; page.shown = null; it.destroy() },
        update = {
            if (page.shown != url to html) {
                page.shown = url to html
                // Without an address of its own, the page gets no cookies or storage.
                if (html != null) it.loadDataWithBaseURL(null, html, "text/html", "utf-8", null) else if (url != null) it.loadUrl(url)
            }
        },
    )
}
