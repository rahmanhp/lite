package liteds.components

import androidx.compose.runtime.Immutable
import java.util.Locale
import kotlinx.coroutines.flow.filter

/** What a line of a [LiteRichText] is. */
public enum class LiteTextBlockKind { Paragraph, Heading, Subheading, Bullets, Numbers, Quote }

/** How some characters look. [link] is the address they open. */
@Immutable
public data class LiteTextStyle(
    public val bold: Boolean = false,
    public val italic: Boolean = false,
    public val underline: Boolean = false,
    public val strikethrough: Boolean = false,
    public val code: Boolean = false,
    public val link: String? = null,
)

/** Characters that look the same. */
@Immutable
public data class LiteTextRun(public val text: String, public val style: LiteTextStyle = LiteTextStyle())

/** One line: a paragraph, a heading, an item of a list or a quote. */
@Immutable
public data class LiteTextBlock(public val kind: LiteTextBlockKind, public val runs: List<LiteTextRun>) {
    public val text: String get() = runs.joinToString("") { it.text }
}

/**
 * Text with headings, lists, links and emphasis: the value of [LiteRichTextEditor]. It reads and writes the same HTML as the
 * editors of Lite on the Web, iOS, macOS and Windows.
 */
@Immutable
public data class LiteRichText(public val blocks: List<LiteTextBlock> = emptyList()) {
    public val text: String get() = blocks.joinToString("\n") { it.text }

    public val isEmpty: Boolean get() = blocks.all { it.text.isEmpty() && it.kind == LiteTextBlockKind.Paragraph }

    /** The text as HTML. Empty text gives an empty string. */
    public fun toHtml(): String {
        if (isEmpty) return ""
        val html = StringBuilder()
        var open: String? = null
        for (block in blocks) {
            val group = when (block.kind) {
                LiteTextBlockKind.Bullets -> "ul"
                LiteTextBlockKind.Numbers -> "ol"
                LiteTextBlockKind.Quote -> "blockquote"
                else -> null
            }
            if (group != open) {
                if (open != null) html.append("</$open>")
                if (group != null) html.append("<$group>")
                open = group
            }
            val tag = when (block.kind) {
                LiteTextBlockKind.Heading -> "h2"
                LiteTextBlockKind.Subheading -> "h3"
                LiteTextBlockKind.Bullets, LiteTextBlockKind.Numbers -> "li"
                LiteTextBlockKind.Paragraph, LiteTextBlockKind.Quote -> "p"
            }
            html.append("<$tag>")
            block.runs.forEach { html.append(it.html()) }
            html.append("</$tag>")
        }
        if (open != null) html.append("</$open>")
        return html.toString()
    }

    public companion object {
        /** Reads the HTML of [toHtml] and of other editors. Tags it does not know give only their text. */
        public fun fromHtml(html: String): LiteRichText = readHtml(html)
    }
}

private fun escaped(text: String) = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;")

private fun LiteTextRun.html(): String {
    val tags = listOfNotNull(
        if (style.bold) "strong" else null, if (style.italic) "em" else null, if (style.underline) "u" else null,
        if (style.strikethrough) "s" else null, if (style.code) "code" else null,
    )
    val inside = tags.joinToString("") { "<$it>" } + escaped(text) + tags.asReversed().joinToString("") { "</$it>" }
    return if (style.link == null) inside else "<a href=\"${escaped(style.link)}\">$inside</a>"
}

private val HtmlPart = Regex("<!--.*?-->|<(/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)", RegexOption.DOT_MATCHES_ALL)
private val Href = Regex("href\\s*=\\s*(\"([^\"]*)\"|'([^']*)')", RegexOption.IGNORE_CASE)
private val Entity = Regex("&(#x?[0-9a-fA-F]+|[a-zA-Z]+);")
private val Entities = mapOf("amp" to "&", "lt" to "<", "gt" to ">", "quot" to "\"", "apos" to "'", "nbsp" to "\u00A0")

private fun unescaped(text: String) = Entity.replace(text) { match ->
    val name = match.groupValues[1]
    val code = if (name.startsWith("#x")) name.drop(2).toIntOrNull(16) else if (name.startsWith("#")) name.drop(1).toIntOrNull() else null
    when {
        code != null && Character.isValidCodePoint(code) -> String(Character.toChars(code))
        else -> Entities[name] ?: match.value
    }
}

private fun readHtml(html: String): LiteRichText {
    val blocks = mutableListOf<LiteTextBlock>()
    val lists = ArrayDeque<LiteTextBlockKind>()
    val styles = ArrayDeque<Pair<String, LiteTextStyle>>()
    var quotes = 0
    var kind: LiteTextBlockKind? = null
    var runs = mutableListOf<LiteTextRun>()
    val around = { lists.lastOrNull() ?: if (quotes > 0) LiteTextBlockKind.Quote else LiteTextBlockKind.Paragraph }
    fun end(keepEmpty: Boolean) {
        val now = kind ?: return
        if (runs.isNotEmpty()) runs[runs.lastIndex] = runs.last().copy(text = runs.last().text.trimEnd(' '))
        if (keepEmpty || runs.any { it.text.isNotEmpty() }) blocks += LiteTextBlock(now, runs.filter { it.text.isNotEmpty() })
        kind = null
        runs = mutableListOf()
    }
    fun begin(next: LiteTextBlockKind) {
        end(keepEmpty = false)
        kind = next
    }
    for (match in HtmlPart.findAll(html)) {
        val (slash, name, rest, words) = match.destructured
        val opens = slash.isEmpty()
        when (val tag = name.lowercase(Locale.ROOT)) {
            "" -> {
                var text = unescaped(words.replace(Regex("[ \\t\\r\\n]+"), " "))
                if (runs.isEmpty() || runs.last().text.endsWith(' ')) text = text.trimStart(' ')
                if (text.isNotEmpty()) {
                    if (kind == null) kind = around()
                    val style = styles.lastOrNull()?.second ?: LiteTextStyle()
                    if (runs.lastOrNull()?.style == style) runs[runs.lastIndex] = LiteTextRun(runs.last().text + text, style) else runs += LiteTextRun(text, style)
                }
            }
            "p", "div", "pre", "li" -> if (opens) begin(around()) else end(keepEmpty = tag != "div")
            "h1", "h2" -> if (opens) begin(LiteTextBlockKind.Heading) else end(keepEmpty = true)
            "h3", "h4", "h5", "h6" -> if (opens) begin(LiteTextBlockKind.Subheading) else end(keepEmpty = true)
            "br" -> (kind ?: around()).let {
                kind = it
                end(keepEmpty = true)
                kind = it
            }
            "ul", "ol" -> {
                end(keepEmpty = false)
                if (opens) lists.addLast(if (tag == "ul") LiteTextBlockKind.Bullets else LiteTextBlockKind.Numbers) else lists.removeLastOrNull()
            }
            "blockquote" -> {
                end(keepEmpty = false)
                quotes = maxOf(0, quotes + if (opens) 1 else -1)
            }
            "b", "strong", "i", "em", "u", "s", "del", "strike", "code", "a" -> if (opens) {
                val now = styles.lastOrNull()?.second ?: LiteTextStyle()
                styles.addLast(
                    tag to when (tag) {
                        "b", "strong" -> now.copy(bold = true)
                        "i", "em" -> now.copy(italic = true)
                        "u" -> now.copy(underline = true)
                        "code" -> now.copy(code = true)
                        "a" -> now.copy(link = Href.find(rest)?.let { unescaped(it.groupValues[2] + it.groupValues[3]) }?.let(::safeLink))
                        else -> now.copy(strikethrough = true)
                    },
                )
            } else {
                styles.indexOfLast { it.first == tag }.let { if (it >= 0) styles.removeAt(it) }
            }
        }
    }
    end(keepEmpty = false)
    return LiteRichText(blocks)
}

/** "example.com" means a website; only addresses that open a page or a mail are kept. */
internal fun safeLink(text: String): String? {
    val link = text.trim()
    return when {
        link.isEmpty() || link.any { it.isWhitespace() } -> null
        Regex("^(https?:|mailto:)", RegexOption.IGNORE_CASE).containsMatchIn(link) -> link
        Regex("^[a-z][a-z\\d+.-]*:(?!\\d)", RegexOption.IGNORE_CASE).containsMatchIn(link) -> null
        else -> "https://$link"
    }
}

/** The text while it is edited: one style for every character and one kind for every line. */
internal data class RichDraft(val text: String, val styles: List<LiteTextStyle>, val kinds: List<LiteTextBlockKind>) {
    fun lineAt(place: Int): Int = text.take(place).count { it == '\n' }

    fun startOf(line: Int): Int = if (line == 0) 0 else text.lineSequence().take(line).sumOf { it.length + 1 }

    /** The style of what people type next. */
    fun styleAt(place: Int): LiteTextStyle = styles.getOrNull(if (place > 0 && text[place - 1] != '\n') place - 1 else place)?.takeIf { text.getOrNull(place - 1) != '\n' || text.getOrNull(place) != '\n' } ?: LiteTextStyle()

    fun toRichText(): LiteRichText {
        var at = 0
        return LiteRichText(
            text.split('\n').mapIndexed { line, words ->
                val runs = mutableListOf<LiteTextRun>()
                words.forEachIndexed { i, char ->
                    val style = styles[at + i]
                    if (runs.lastOrNull()?.style == style) runs[runs.lastIndex] = LiteTextRun(runs.last().text + char, style) else runs += LiteTextRun("$char", style)
                }
                at += words.length + 1
                LiteTextBlock(kinds[line], runs)
            },
        )
    }

    /** The draft after people changed the text to [next], with the caret at [caret]. New characters get [typed]. */
    fun edited(next: String, caret: Int, typed: LiteTextStyle): RichDraft {
        val suffix = next.commonSuffixWith(text).length.coerceAtMost(next.length - caret)
        val prefix = next.commonPrefixWith(text).length.coerceAtMost(minOf(text.length, next.length) - suffix)
        val removed = text.substring(prefix, text.length - suffix)
        val added = next.substring(prefix, next.length - suffix)
        val line = lineAt(prefix)
        val kind = kinds[line]
        val words = text.split('\n')[line]
        // Enter in an empty item ends the list; Backspace in front of an item makes it a paragraph.
        if (added == "\n" && removed.isEmpty() && words.isEmpty() && kind != LiteTextBlockKind.Paragraph) return with(line, LiteTextBlockKind.Paragraph)
        if (removed == "\n" && added.isEmpty() && kinds[line + 1] != LiteTextBlockKind.Paragraph) return with(line + 1, LiteTextBlockKind.Paragraph)
        val heading = kind == LiteTextBlockKind.Heading || kind == LiteTextBlockKind.Subheading
        val after = if (heading) LiteTextBlockKind.Paragraph else kind
        val lines = added.count { it == '\n' }
        val pushesDown = lines > 0 && prefix == startOf(line) && removed.isEmpty() && words.isNotEmpty()
        return RichDraft(
            next,
            styles.take(prefix) + List(added.length) { typed } + styles.drop(prefix + removed.length),
            kinds.take(line) + (if (pushesDown) List(lines) { after } + kind else listOf(kind) + List(lines) { after }) +
                kinds.drop(line + 1 + removed.count { it == '\n' }),
        )
    }

    private fun with(line: Int, kind: LiteTextBlockKind) = copy(kinds = kinds.mapIndexed { i, now -> if (i == line) kind else now })

    /** "- " or "## " at the start of a paragraph turns it into a list or a heading. Null when there is nothing to turn. */
    fun shortcut(caret: Int): RichDraft? {
        val line = lineAt(caret)
        val start = startOf(line)
        if (kinds[line] != LiteTextBlockKind.Paragraph) return null
        val kind = when (text.substring(start, caret)) {
            "- ", "* " -> LiteTextBlockKind.Bullets
            "1. " -> LiteTextBlockKind.Numbers
            "## " -> LiteTextBlockKind.Heading
            "### " -> LiteTextBlockKind.Subheading
            "> " -> LiteTextBlockKind.Quote
            else -> return null
        }
        return RichDraft(text.removeRange(start, caret), styles.take(start) + styles.drop(caret), kinds).with(line, kind)
    }

    fun restyled(from: Int, to: Int, change: (LiteTextStyle) -> LiteTextStyle): RichDraft =
        copy(styles = styles.mapIndexed { i, style -> if (i in from until to) change(style) else style })

    /** Turns the lines from [from] to [to] into [kind], or back into paragraphs when they all are. */
    fun turned(from: Int, to: Int, kind: LiteTextBlockKind): RichDraft {
        val lines = lineAt(from)..lineAt(to)
        val next = if (lines.all { kinds[it] == kind }) LiteTextBlockKind.Paragraph else kind
        return copy(kinds = kinds.mapIndexed { i, now -> if (i in lines) next else now })
    }

    companion object {
        fun of(rich: LiteRichText): RichDraft {
            if (rich.blocks.isEmpty()) return RichDraft("", emptyList(), listOf(LiteTextBlockKind.Paragraph))
            val styles = mutableListOf<LiteTextStyle>()
            rich.blocks.forEachIndexed { i, block ->
                if (i > 0) styles += LiteTextStyle()
                block.runs.forEach { run -> repeat(run.text.length) { styles += run.style } }
            }
            return RichDraft(rich.text, styles, rich.blocks.map { it.kind })
        }
    }
}
