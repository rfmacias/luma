package dev.lumo

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.*
import org.json.JSONObject
import java.io.InputStream
import java.time.LocalDate

internal object AndroidBackup {
    private const val format = "lumo.android.v1"
    private const val limit = 512 * 1024

    private fun validate(data: JSONObject, lessons: List<JSONObject>) {
        val ids = lessons.associate { it.str("id") to it.steps().size }
        val cards = lessons.flatMap { it.steps() }.map { it.str("id") }
        require(data.has("name"))
        data.keys().forEach { key ->
            val value = data.get(key)
            val id = key.substringAfter(':', "")
            val number = if (value is Int || value is Long) (value as Number).toLong() else -1L
            require(when {
                key == "name" -> value is String && value.length <= 30
                key == "current" -> value is String && value in ids
                key in cards -> number in 0L..8640000000000000L
                key in listOf("right", "retry", "reviews") -> number in 0L..1_000_000_000L
                key == "answer" || (key.startsWith("draft:") && id in ids) -> value is String && value.length <= 80
                key == "checked" || key == "correct" -> value is Boolean
                key.startsWith("day:") -> value == true && LocalDate.parse(id).toString() == id
                id !in ids -> false
                else -> when (key.substringBefore(':')) {
                    "index" -> number >= 0 && number < ids.getValue(id)
                    "done" -> value == true
                    "checked", "correct" -> value is Boolean
                    else -> false
                }
            })
        }
        if (data.optBoolean("checked")) require(data.has("current") && data.optString("answer").isNotBlank())
    }

    fun encode(data: JSONObject, lessons: List<JSONObject>): ByteArray {
        validate(data, lessons)
        return JSONObject().put("format", format).put("profile", data).toString().toByteArray().also { require(it.size <= limit) }
    }

    fun decode(input: InputStream, lessons: List<JSONObject>): JSONObject {
        val buffer = ByteArray(limit + 1)
        var size = 0
        while (size <= limit) {
            val n = input.read(buffer, size, buffer.size - size)
            if (n < 0) break
            require(n > 0)
            size += n
        }
        require(size <= limit)
        // Only accept the compact, flat format produced here, not arbitrary nested JSON.
        val text = buffer.decodeToString(0, size, throwOnInvalidSequence = true)
        var depth = 0
        var quoted = false
        var escaped = false
        for (c in text) when {
            escaped -> escaped = false
            quoted && c == '\\' -> escaped = true
            c == '"' -> quoted = !quoted
            !quoted && c == '{' -> require(++depth <= 2)
            !quoted && c == '}' -> require(--depth >= 0)
            !quoted -> require(c !in "[]/'#")
        }
        val data = JSONObject(text).getJSONObject("profile")
        require(encode(data, lessons).contentEquals(buffer.copyOf(size)))
        return data
    }
}

@Composable
internal fun BackupPanel(state: Screen, vm: Store) {
    val resolver = LocalContext.current.contentResolver
    val scope = rememberCoroutineScope()
    var pending by remember { mutableStateOf<JSONObject?>(null) }
    var busy by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("") }
    fun transfer(work: () -> JSONObject?) {
        busy = true
        scope.launch {
            try {
                pending = withContext(Dispatchers.IO) { work() }
                message = if (pending == null) "Backup saved." else ""
            } catch (e: Exception) {
                message = "Couldn’t read or write a valid Lumo Android backup. Your profile hasn’t changed."
            } finally { busy = false }
        }
    }
    val export = rememberLauncherForActivityResult(ActivityResultContracts.CreateDocument("application/json")) { uri ->
        if (uri != null) transfer {
            val bytes = AndroidBackup.encode(state.data, state.lessons)
            requireNotNull(resolver.openOutputStream(uri)).use { it.write(bytes) }
            null
        }
    }
    val load = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) transfer {
            requireNotNull(resolver.openInputStream(uri)).use { AndroidBackup.decode(it, state.lessons) }
        }
    }
    Text("Android backup", style = MaterialTheme.typography.titleLarge)
    Text("Includes your saved profile, drafts and review dates. Choose a private location. Files are not encrypted.")
    OutlinedButton({ export.launch("lumo-android.json") }, enabled = !busy) { Text("Export backup") }
    OutlinedButton({ load.launch(arrayOf("application/json", "text/plain")) }, enabled = !busy) { Text("Import backup") }
    if (busy) Text("Working…")
    if (message.isNotEmpty()) Text(message)
    pending?.let { data ->
        val completed = state.lessons.count { data.has("done:" + it.str("id")) }
        val saved = state.lessons.flatMap { it.steps() }.count { data.has(it.str("id")) }
        AlertDialog(onDismissRequest = { pending = null }, title = { Text("Replace your profile?") },
            text = { Text("${data.str("name").ifBlank { "Learner" }} · $completed lessons completed · $saved saved expressions. This replaces all current progress. Export first to keep a copy.") },
            confirmButton = { TextButton({ pending = null; vm.restore(data) }) { Text("Replace profile") } },
            dismissButton = { TextButton({ pending = null }) { Text("Cancel") } })
    }
}
