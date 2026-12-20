package dev.lumo

import android.media.MediaPlayer
import androidx.compose.foundation.ScrollState
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.findViewTreeLifecycleOwner
import kotlinx.coroutines.launch
import org.json.JSONObject

@Composable
internal fun Listening(lessons: List<JSONObject>, scroll: ScrollState, finish: () -> Unit) {
    val tasks = remember(lessons) { lessons.flatMap { it.getJSONArray("listening").objects() } }
    var index by rememberSaveable { mutableIntStateOf(0) }
    var first by rememberSaveable { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()
    if (index == tasks.size) {
        Text("Listening complete!", style = MaterialTheme.typography.headlineSmall)
        Text("$first of ${tasks.size} correct on your first try at normal speed without the transcript.")
        Text("Tell a friend when the bus usually leaves and what changed today.")
        Button(finish) { Text("Done") }
        return
    }
    key(index) {
        val task = tasks[index]
        var ready by rememberSaveable { mutableStateOf(false) }
        var assisted by rememberSaveable { mutableStateOf(false) }
        var shown by rememberSaveable { mutableStateOf(false) }
        var answer by rememberSaveable { mutableIntStateOf(-1) }
        var checked by rememberSaveable { mutableStateOf(false) }
        val correct = answer == task.getInt("answer")
        Text("Listening · ${index + 1} / ${tasks.size}")
        Text(task.str("ask"), style = MaterialTheme.typography.titleLarge)
        Text("Play the full clip or read the transcript. Slow audio and text count as help.")
        Clip(task.str("id"), { if (!checked) assisted = true }, { ready = true })
        TextButton({ shown = !shown; ready = true; if (!checked) assisted = true }) {
            Text(if (shown) "Hide transcript" else "Show transcript")
        }
        if (shown) Text(task.str("text"))
        task.choices("options").forEachIndexed { i, label ->
            OutlinedButton({ answer = i }, Modifier.fillMaxWidth().semantics { selected = answer == i }, enabled = !checked) {
                Text(if (answer == i) "✓ $label" else label)
            }
        }
        if (!checked) {
            Button({ checked = true; if (!correct) assisted = true }, enabled = answer >= 0 && ready) { Text("Check answer") }
        } else {
            Text(if (correct) "That’s right!" else "Listen again.")
            Text(task.str(if (correct) "why" else "hint"))
            Button({
                if (correct) {
                    if (!assisted) first++
                    index++
                } else {
                    checked = false
                    answer = -1
                }
                scope.launch { scroll.scrollTo(0) }
            }) { Text(if (!correct) "Try again" else if (index == tasks.lastIndex) "See results" else "Next clip") }
        }
    }
}

@Composable
private fun Clip(id: String, help: () -> Unit, complete: () -> Unit) {
    val context = LocalContext.current
    val lifecycle = LocalView.current.findViewTreeLifecycleOwner()?.lifecycle
    var player by remember { mutableStateOf<MediaPlayer?>(null) }
    var failed by remember { mutableStateOf(false) }
    fun stop() {
        val active = player
        player = null
        active?.release()
    }
    DisposableEffect(lifecycle) {
        val observer = LifecycleEventObserver { _, event -> if (event == Lifecycle.Event.ON_PAUSE) stop() }
        lifecycle?.addObserver(observer)
        onDispose { lifecycle?.removeObserver(observer); stop() }
    }
    fun play(slow: Boolean) {
        stop()
        failed = false
        if (slow) help()
        fun fail() { stop(); failed = true }
        try {
            val audio = MediaPlayer()
            player = audio
            context.assets.openFd("audio/$id.mp3").use { audio.setDataSource(it.fileDescriptor, it.startOffset, it.length) }
            audio.setOnErrorListener { source, _, _ -> if (player === source) fail(); true }
            audio.setOnCompletionListener { if (player === it) { stop(); complete() } }
            audio.setOnPreparedListener {
                if (player === it) try {
                    if (slow) it.playbackParams = it.playbackParams.setSpeed(0.8f)
                    it.start()
                } catch (_: RuntimeException) { fail() }
            }
            audio.prepareAsync()
        } catch (_: Exception) { fail() }
    }
    if (player != null) Button({ stop() }) { Text("Stop audio") }
    else {
        Button({ play(false) }) { Text("Play clip") }
        OutlinedButton({ play(true) }) { Text("Slow audio · 0.8×") }
    }
    if (failed) Text("Audio unavailable. Try again or read the transcript.")
}
