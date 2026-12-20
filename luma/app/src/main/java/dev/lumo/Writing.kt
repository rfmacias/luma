package dev.lumo

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import org.json.JSONObject

private fun reply(text: String) = text.lowercase().replace('’', '\'').replace(',', ' ')
    .replace(Regex("\\s+"), " ").trim().trimEnd('.', '?', '!').trim().removePrefix("excuse me ")

@Composable
internal fun Writing(lesson: JSONObject, inContext: Boolean = false, finish: () -> Unit) {
    val tasks = if (inContext) listOf(lesson.getJSONObject("recall")) else lesson.getJSONArray("writing").objects()
    var index by rememberSaveable { mutableIntStateOf(0) }
    var independent by rememberSaveable { mutableIntStateOf(0) }
    var answer by rememberSaveable { mutableStateOf("") }
    var checked by rememberSaveable { mutableStateOf(false) }
    var hint by rememberSaveable { mutableStateOf(false) }
    var retry by rememberSaveable { mutableStateOf(false) }
    Text(if (inContext) "Recall in context" else "Writing · ${lesson.str("title")}")
    if (index == tasks.size) {
        Text("Practice complete!", style = MaterialTheme.typography.headlineSmall)
        Text("$independent of ${tasks.size} matched on your first try without a hint.")
        Text("${tasks.size - independent} with help or after a retry.")
        Text("Try saying both replies out loud without looking.")
        Button(finish) { Text("Done") }
        return
    }
    val task = tasks[index]
    Text("What would you say? · ${index + 1} / ${tasks.size}", style = MaterialTheme.typography.titleLarge)
    Text(task.str("scene"))
    if (!checked) {
        OutlinedTextField(answer, { answer = it.take(160) }, Modifier.fillMaxWidth(), label = { Text("Your reply") })
        if (hint) Text(task.str("hint")) else TextButton({ hint = true }) { Text("Show a hint") }
        Button({ checked = true }, enabled = answer.isNotBlank()) { Text("Check reply") }
    } else {
        val options = task.choices("answers")
        val matched = options.any { reply(it) == reply(answer) }
        Text("Your reply: $answer")
        Text(when {
            !matched -> "Compare your reply. Other replies may work. Try this pattern:"
            hint || retry -> "Matched with practice"
            else -> "Matched without help!"
        })
        Text(options.first(), style = MaterialTheme.typography.titleLarge)
        Text(task.str("why"))
        if (inContext) {
            Button(finish) { Text("Rate my recall") }
            if (matched) return
        }
        Button({
            if (matched) {
                if (!hint && !retry) independent++
                index++
            }
            retry = !matched
            answer = ""
            checked = false
            hint = false
        }) { Text(if (!matched) "Try again" else if (index == tasks.lastIndex) "See results" else "Next situation") }
    }
}
