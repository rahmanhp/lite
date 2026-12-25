package liteds.components

import androidx.compose.runtime.Immutable

// What the code components read from plain text: changes, ANSI colors and stack traces. No looks here.

internal enum class DiffKind { Same, Add, Remove }

/** A line with its number before and after. [mark] is the part of it that changed. */
internal class DiffLine(val kind: DiffKind, val text: String, val old: Int? = null, val new: Int? = null, var mark: IntRange? = null)

/** Above this many pairs of lines, a changed block is shown as removed and then added, without looking for equal lines. */
private const val DiffLimit = 4_000_000L

private fun split(text: String) = if (text.isEmpty()) emptyList() else text.removeSuffix("\n").split("\n")

/** Line by line, with the longest common run of lines kept. */
internal fun diffLines(before: String, after: String): List<DiffLine> {
    val a = split(before)
    val b = split(after)
    var start = 0
    while (start < a.size && start < b.size && a[start] == b[start]) start++
    var end = 0
    while (end < a.size - start && end < b.size - start && a[a.size - 1 - end] == b[b.size - 1 - end]) end++
    val n = a.size - start - end
    val m = b.size - start - end
    val lines = ArrayList<DiffLine>()
    fun same(i: Int, j: Int) = lines.add(DiffLine(DiffKind.Same, a[i], i + 1, j + 1))
    fun remove(i: Int) = lines.add(DiffLine(DiffKind.Remove, a[start + i], old = start + i + 1))
    fun add(j: Int) = lines.add(DiffLine(DiffKind.Add, b[start + j], new = start + j + 1))
    for (i in 0 until start) same(i, i)
    if (n.toLong() * m <= DiffLimit) {
        val longest = Array(n + 1) { IntArray(m + 1) }
        for (i in n - 1 downTo 0) for (j in m - 1 downTo 0) {
            longest[i][j] = if (a[start + i] == b[start + j]) longest[i + 1][j + 1] + 1 else maxOf(longest[i + 1][j], longest[i][j + 1])
        }
        var i = 0
        var j = 0
        while (i < n || j < m) {
            if (i < n && j < m && a[start + i] == b[start + j]) same(start + i++, start + j++)
            else if (i < n && (j == m || longest[i + 1][j] >= longest[i][j + 1])) remove(i++)
            else add(j++)
        }
    } else {
        for (i in 0 until n) remove(i)
        for (j in 0 until m) add(j)
    }
    for (i in 0 until end) same(a.size - end + i, b.size - end + i)
    return pairUp(lines)
}

/** In a block with as many removed as added lines, marks what changed inside each pair. */
private fun pairUp(lines: List<DiffLine>): List<DiffLine> {
    val result = ArrayList<DiffLine>(lines.size)
    var i = 0
    while (i < lines.size) {
        if (lines[i].kind == DiffKind.Same) {
            result.add(lines[i++])
            continue
        }
        var to = i
        while (to < lines.size && lines[to].kind != DiffKind.Same) to++
        val (removed, added) = lines.subList(i, to).partition { it.kind == DiffKind.Remove }
        if (removed.size == added.size) removed.zip(added).forEach { (old, new) -> markChange(old, new) }
        result.addAll(removed)
        result.addAll(added)
        i = to
    }
    return result
}

private fun markChange(old: DiffLine, new: DiffLine) {
    val from = old.text.commonPrefixWith(new.text).length
    val back = old.text.substring(from).commonSuffixWith(new.text.substring(from)).length
    // Two lines with little in common are simply different lines.
    if ((from + back) * 2 < minOf(old.text.length, new.text.length)) return
    old.mark = from until old.text.length - back
    new.mark = from until new.text.length - back
}

internal class DiffPart(val from: Int, val lines: List<DiffLine>, val hidden: Boolean)

/** Changes with [context] lines around them, and the runs of hidden lines between them. */
internal fun foldLines(lines: List<DiffLine>, context: Int): List<DiffPart> {
    val near = BooleanArray(lines.size)
    lines.forEachIndexed { i, line ->
        if (line.kind != DiffKind.Same) near.fill(true, maxOf(0, i - context), minOf(lines.size, i + context + 1))
    }
    val parts = ArrayList<DiffPart>()
    var from = 0
    while (from < lines.size) {
        var to = from
        while (to < lines.size && near[to] == near[from]) to++
        // One hidden line takes as much room as the button that hides it.
        parts.add(DiffPart(from, lines.subList(from, to), !near[from] && to - from > 1))
        from = to
    }
    return parts
}

/** Rows of the split view: a removed line next to the added line that takes its place. */
internal fun pairLines(lines: List<DiffLine>): List<Pair<DiffLine?, DiffLine?>> {
    val rows = ArrayList<Pair<DiffLine?, DiffLine?>>()
    var i = 0
    while (i < lines.size) {
        if (lines[i].kind == DiffKind.Same) {
            rows.add(lines[i] to lines[i])
            i++
            continue
        }
        var to = i
        while (to < lines.size && lines[to].kind != DiffKind.Same) to++
        val (removed, added) = lines.subList(i, to).partition { it.kind == DiffKind.Remove }
        for (k in 0 until maxOf(removed.size, added.size)) rows.add(removed.getOrNull(k) to added.getOrNull(k))
        i = to
    }
    return rows
}

private val AnsiCode = Regex("\u001B\\[([0-9;?]*)([A-Za-z])")

internal fun plainText(text: String): String = AnsiCode.replace(text, "")

/** [color] is an ANSI number from 31 to 36, 90, or 0 for the color of the text around it. */
internal data class AnsiPart(val text: String, val color: Int, val bold: Boolean, val dim: Boolean)

internal fun ansiParts(text: String): List<AnsiPart> {
    val parts = ArrayList<AnsiPart>()
    var color = 0
    var bold = false
    var dim = false
    var from = 0
    fun push(to: Int) {
        if (to > from) parts.add(AnsiPart(text.substring(from, to), color, bold, dim))
    }
    for (match in AnsiCode.findAll(text)) {
        push(match.range.first)
        from = match.range.last + 1
        if (match.groupValues[2] != "m") continue
        for (code in match.groupValues[1].ifEmpty { "0" }.split(";").map { it.toIntOrNull() ?: 0 }) {
            when (code) {
                0 -> { color = 0; bold = false; dim = false }
                1 -> bold = true
                2 -> dim = true
                22 -> { bold = false; dim = false }
                39 -> color = 0
                in 31..36, 90 -> color = code
                // The bright colors look the same as the normal ones.
                in 91..96 -> color = code - 60
            }
        }
    }
    push(text.length)
    return parts
}

/** One call of a [LiteStackTrace]. [name] is null for a function without a name. */
@Immutable
public data class LiteStackFrame(
    public val name: String?,
    public val file: String,
    public val line: Int? = null,
    public val column: Int? = null,
) {
    internal val place: String get() = file + (line?.let { ":$it" } ?: "") + (column?.let { ":$it" } ?: "")

    /** True for Java, Kotlin, Android and packages from npm. */
    public fun isFromLibrary(): Boolean = LibraryName.containsMatchIn(name.orEmpty()) || LibraryFile.containsMatchIn(file)

    private companion object {
        val LibraryName = Regex("^(java|javax|jdk|sun|kotlin|kotlinx|android|androidx|dalvik|libcore|com\\.android|com\\.google\\.android)\\.")
        val LibraryFile = Regex("node_modules|^node:|^internal/|/deps/|<anonymous>|^webpack|\\[native code]|^(Native Method|Unknown Source)$")
    }
}

internal class StackError(val name: String, val message: String, val frames: List<LiteStackFrame>)

// "at name (file:1:2)" or "at file:1:2" on the JVM and in V8, "name@file:1:2" in Firefox and Safari.
private val AtFrame = Regex("^at (?:(.*?) ?\\()?(.*?)(?::(\\d+))?(?::(\\d+))?\\)?$")
private val SignFrame = Regex("^([^\\s@]*)@(.*?)(?::(\\d+))?(?::(\\d+))?$")
private val Head = Regex("^(?:Uncaught |Exception in thread \"[^\"]*\" )?(?:[\\w$]+\\.)*([\\w$]*(?:Error|Exception|Warning))(?:\\s\\[.*?])?:?\\s*([\\s\\S]*)$")

/** The name and message of an error, and its calls, from the text of a stack trace. */
internal fun parseStack(stack: String): StackError {
    val frames = ArrayList<LiteStackFrame>()
    val head = ArrayList<String>()
    for (row in stack.lines()) {
        val text = row.trim()
        val found = AtFrame.find(text) ?: SignFrame.find(text)
        if (found != null) {
            val (name, file, line, column) = found.destructured
            frames.add(LiteStackFrame(name.ifEmpty { null }, file.removePrefix("file://"), line.toIntOrNull(), column.toIntOrNull()))
        } else if (frames.isEmpty() && text.isNotEmpty()) {
            head.add(text)
        }
    }
    val text = head.joinToString("\n")
    val match = Head.find(text) ?: return StackError("Error", text, frames)
    return StackError(match.groupValues[1], match.groupValues[2], frames)
}
