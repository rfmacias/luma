package dev.lumo

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.ScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import org.json.JSONObject
import kotlinx.coroutines.launch

@Composable
internal fun Reading(lessons: List<JSONObject>, scroll: ScrollState, finish: () -> Unit) {
    val tasks = remember(lessons) {
        lessons.flatMap { lesson ->
            val notice = lesson.getJSONObject("reading")
            notice.getJSONArray("tasks").objects().map { notice to it }
        }
    }
    val scope = rememberCoroutineScope()
    var index by rememberSaveable { mutableIntStateOf(0) }
    var first by rememberSaveable { mutableIntStateOf(0) }
    var answer by rememberSaveable { mutableIntStateOf(-1) }
    var line by rememberSaveable { mutableIntStateOf(-1) }
    var checked by rememberSaveable { mutableStateOf(false) }
    var hint by rememberSaveable { mutableStateOf(false) }
    var retry by rememberSaveable { mutableStateOf(false) }
    if (index == tasks.size) {
        Text("Reading complete!", style = MaterialTheme.typography.headlineSmall)
        Text("You matched the answer and the line on your first try without a hint in $first of ${tasks.size} tasks.")
        Text("Try explaining the last bus schedule to a friend without looking.")
        Button(finish) { Text("Done") }
        return
    }
    val (notice, task) = tasks[index]
    val correct = answer == task.getInt("answer") && line == task.getInt("line")
    Text("Reading · ${index + 1} / ${tasks.size}")
    Text(notice.str("title"), style = MaterialTheme.typography.titleLarge)
    Text(task.str("ask"))
    Text("Select the line that helps you.")
    ReadingOptions(notice.choices("lines"), line, checked) { line = it }
    Text("Choose your answer.")
    ReadingOptions(task.choices("options"), answer, checked) { answer = it }
    if (!checked) {
        if (hint) Text(task.str("hint")) else TextButton({ hint = true }) { Text("Show a hint") }
        Button({ checked = true }, enabled = line >= 0 && answer >= 0) { Text("Check both") }
    } else {
        Text(when {
            correct -> "Both match!"
            answer == task.getInt("answer") -> "Right answer. Check the line again."
            line == task.getInt("line") -> "Right line. Check your answer again."
            else -> "Read the sign again."
        })
        Text(task.str(if (correct) "why" else "hint"))
        Button({
            if (correct) {
                if (!hint && !retry) first++
                index++
                hint = false
            }
            retry = !correct
            checked = false
            answer = -1
            line = -1
            scope.launch { scroll.scrollTo(0) }
        }) { Text(if (!correct) "Try again" else if (index == tasks.lastIndex) "See results" else "Next question") }
    }
}

@Composable
private fun ReadingOptions(items: List<String>, choice: Int, checked: Boolean, choose: (Int) -> Unit) {
    items.forEachIndexed { i, label ->
        OutlinedButton({ choose(i) }, Modifier.fillMaxWidth().semantics { selected = choice == i }, enabled = !checked) {
            Text(if (choice == i) "✓ $label" else label)
        }
    }
}
