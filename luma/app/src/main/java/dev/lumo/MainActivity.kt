package dev.lumo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.viewModels
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import org.json.JSONObject

private val violet = Color(0xFF5145DB)
private val mist = Color(0xFFF1F0FF)
private val wide = Modifier.fillMaxWidth()
private val shape = RoundedCornerShape(20.dp)

class MainActivity : ComponentActivity() {
    private val store by viewModels<Store>()
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme(colorScheme = lightColorScheme(primary = violet, surface = Color.White, background = Color.White)) {
                val screen by store.screen.collectAsState()
                Surface(Modifier.fillMaxSize().safeDrawingPadding()) {
                    if (screen.lessons.isEmpty()) Text(screen.error.ifBlank { "Opening Lumo…" }, Modifier.padding(24.dp))
                    else if (screen.restoring) Text("Restoring profile…", Modifier.padding(24.dp))
                    else key(screen.profileRevision) { Journey(screen, store) }
                }
            }
        }
    }
}

@Composable private fun Title(text: String) = Text(text, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
@Composable private fun Action(text: String, click: () -> Unit) {
    Button(click, wide.heightIn(min = 52.dp), shape = RoundedCornerShape(15.dp)) { Text(text) }
}
@Composable private fun Panel(body: @Composable ColumnScope.() -> Unit) {
    Column(wide.background(mist, shape).padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp), content = body)
}
@Composable private fun Phrase(step: JSONObject, saved: Boolean, toggle: () -> Unit) {
    Panel {
        Title(step.str("phrase"))
        Text(step.str("cue"))
        TextButton(toggle) { Text(if (saved) "Saved · Remove" else "Save expression") }
    }
}

@Composable private fun Journey(state: Screen, vm: Store) {
    val p = state.data
    val lessons = state.lessons
    val steps = lessons.flatMap { it.steps() }
    val saved = steps.filter { p.has(it.str("id")) }
    val active = lessons.find { it.str("id") == p.optString("current") }
    val lesson = active ?: lessons.find { !p.has("done:" + it.str("id")) } ?: lessons.first()
    val id = lesson.str("id")
    val tabs = listOf("Home", "Learn", "Explore", "Talk", "Me")
    var page by rememberSaveable { mutableStateOf(if (p.has("name")) "Home" else "Welcome") }
    var draft by rememberSaveable { mutableStateOf(p.optString("name")) }
    var writingId by rememberSaveable { mutableStateOf("") }
    var inContext by rememberSaveable { mutableStateOf(false) }
    var reviewId by rememberSaveable { mutableStateOf("") }
    var reveal by rememberSaveable { mutableStateOf(false) }
    var message by rememberSaveable { mutableStateOf("") }
    fun open(l: JSONObject) {
        val key = l.str("id")
        vm.edit {
            if (optString("current") != key) {
                val old = optString("current")
                if (old.isNotEmpty()) put("draft:$old", optString("answer")).put("checked:$old", optBoolean("checked")).put("correct:$old", optBoolean("correct"))
                put("answer", optString("draft:$key")).put("checked", optBoolean("checked:$key")).put("correct", optBoolean("correct:$key"))
                put("current", key)
            }
        }
        page = "Lesson"
    }
    fun review() {
        reviewId = saved.minByOrNull { p.optLong(it.str("id")) }?.str("id") ?: ""
        inContext = false; reveal = false; message = ""; page = "Review"
    }
    BackHandler(page != "Home") { page = "Home" }
    Column {
        if (page !in tabs && page != "Welcome") TextButton({ page = "Home" }) { Text("←  Home") }
        if (state.restored) Text("Profile restored.")
        if (state.error.isNotEmpty()) Text(state.error, color = MaterialTheme.colorScheme.error)
        key(page, p.optInt("index:$id")) {
            val scroll = rememberScrollState()
            Column(Modifier.weight(1f).verticalScroll(scroll).padding(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Text("✦  Lumo", color = violet, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleLarge)
                when (page) {
                    "Welcome", "Me" -> {
                        Title(if (page == "Welcome") "Welcome to Lumo" else "Your profile")
                        Text("Practice everyday American English. Your progress stays on this device.")
                        OutlinedTextField(draft, { draft = it.take(30) }, wide, label = { Text("First name (optional)") }, singleLine = true)
                        Action(if (page == "Welcome") "Get started" else "Save profile") { vm.edit { put("name", draft.trim()) }; page = "Home" }
                        if (page == "Welcome") TextButton({ draft = ""; vm.edit { put("name", "") }; page = "Home" }) { Text("Skip") }
                        else {
                            Panel {
                                Text("Lessons completed: ${lessons.count { p.has("done:" + it.str("id")) }}")
                                Text("Correct responses: ${p.optInt("right")} of ${p.optInt("right") + p.optInt("retry")}")
                                Text("Days practiced: ${p.keys().asSequence().count { it.startsWith("day:") }}")
                                Text("Reviews: ${p.optInt("reviews")}")
                            }
                            BackupPanel(state, vm)
                            Action("Review saved expressions (${saved.size})") { review() }
                            saved.forEach { Phrase(it, true) { vm.toggle(it.str("id")) } }
                        }
                    }
                    "Home" -> {
                        Title("Hello${p.optString("name").takeIf { it.isNotEmpty() }?.let { ", $it" } ?: ""}!")
                        Card(shape = shape, colors = CardDefaults.cardColors(containerColor = mist)) {
                            Image(painterResource(R.drawable.bay), null, wide.height(145.dp), contentScale = ContentScale.Crop)
                            Panel {
                                Text("TODAY’S LESSON   ·   A1", color = violet)
                                Title(lesson.str("title")); Text(lesson.str("goal"))
                                Action(if (active == null) "Start lesson  →" else "Resume lesson  →") { open(lesson) }
                            }
                        }
                        Title("Quick practice")
                        OutlinedButton({ page = "Reading" }, wide, shape = shape) { Text("Reading · City signs") }
                        OutlinedButton({ page = "Listening" }, wide, shape = shape) { Text("Listening · City life") }
                        val due = saved.count { p.optLong(it.str("id")) <= System.currentTimeMillis() }
                        listOf(
                            Triple(R.drawable.item0, "Review expressions · $due due", "Review"),
                            Triple(R.drawable.item1, "Read a conversation", "Explore"),
                            Triple(R.drawable.item2, "Speak out loud", "Talk")
                        ).forEach { (image, label, target) ->
                            OutlinedButton({ if (target == "Review") review() else page = target }, wide, shape = shape) {
                                Image(painterResource(image), null, Modifier.size(52.dp))
                                Text(label, Modifier.weight(1f).padding(start = 12.dp))
                                Text("→")
                            }
                        }
                    }
                    "Learn" -> {
                        Title("City life · A1")
                        lessons.forEachIndexed { i, l -> Panel {
                            val icons = listOf(R.drawable.item3, R.drawable.item4, R.drawable.item5)
                            Image(painterResource(icons.getOrElse(i) { R.drawable.item0 }), null, Modifier.size(70.dp))
                            Title(l.str("title")); Text(l.str("goal"))
                            Action(if (p.has("done:" + l.str("id"))) "Practice again" else "Open lesson") { open(l) }
                            TextButton({ writingId = l.str("id"); page = "Writing" }) { Text("Practice writing") }
                        } }
                    }
                    "Reading" -> Reading(lessons, scroll) { page = "Home" }
                    "Listening" -> Listening(lessons, scroll) { page = "Home" }
                    "Writing" -> Writing(lessons.first { it.str("id") == writingId }) { page = "Learn" }
                    "Explore" -> {
                        Title("Phrase book")
                        lessons.forEach { l -> Title(l.str("title")); Text(l.str("dialog"))
                            l.steps().forEach { s -> Phrase(s, p.has(s.str("id"))) { vm.toggle(s.str("id")) } }
                        }
                    }
                    "Talk" -> {
                        Title("Speak out loud")
                        Text("Respond in your own words. Compare with one possible answer. No recording.")
                        lessons.forEach { l -> Panel {
                            var shown by rememberSaveable { mutableStateOf(false) }
                            Text(l.str("oral")); if (shown) Title(l.str("model"))
                            TextButton({ shown = !shown }) { Text(if (shown) "Hide model" else "Show model") }
                        } }
                    }
                    "Lesson" -> {
                        val index = p.optInt("index:$id")
                        val items = lesson.steps()
                        val s = items[index]
                        val answer = p.optString("answer")
                        val checked = p.optBoolean("checked")
                        Text("${lesson.str("title")}   ·   ${index + 1} / ${items.size}", color = violet)
                        Text(lesson.str("scene")); Title(s.str("prompt"))
                        if (!checked) {
                            val options = s.choices("options")
                            if (options.isEmpty()) OutlinedTextField(answer, { vm.edit { put("answer", it.take(80)) } }, wide, label = { Text("Missing word") }, singleLine = true)
                            options.forEach { option -> OutlinedButton({ vm.edit { put("answer", option) } }, wide, colors = ButtonDefaults.outlinedButtonColors(containerColor = if (option == answer) mist else Color.White)) { Text(if (option == answer) "✓ $option" else option) } }
                            Button({ vm.check(s) }, wide, enabled = answer.isNotBlank()) { Text("Check answer") }
                        } else {
                            Text("Your answer: $answer")
                            Title(if (p.optBoolean("correct")) "That’s right!" else "Answer: ${s.choices("answers").first()}")
                            Text(s.str("why")); Phrase(s, p.has(s.str("id"))) { vm.toggle(s.str("id")) }
                            val last = index == items.lastIndex
                            Action(if (last) "Finish lesson" else "Continue") {
                                vm.edit {
                                    clearAnswer()
                                    if (last) {
                                        put("done:$id", true); remove("current"); remove("index:$id")
                                        remove("draft:$id"); remove("checked:$id"); remove("correct:$id")
                                    } else put("index:$id", index + 1)
                                }
                                if (last) { writingId = id; page = "Complete" }
                            }
                        }
                    }
                    "Complete" -> { Title("Lesson complete!"); Action("Practice writing") { page = "Writing" }; Action("Review expressions") { review() }; Action("Back home") { page = "Home" } }
                    "Review" -> {
                        Title("Recall practice")
                        if (message.isNotEmpty()) Text(message)
                        val s = saved.find { it.str("id") == reviewId }
                        if (s == null) {
                            if (saved.isEmpty()) { Text("Save a phrase first."); Action("Explore phrases") { page = "Explore" } }
                            else Action("Practice another") { review() }
                        } else {
                            if (p.optLong(reviewId) > System.currentTimeMillis()) Text("Practicing early")
                            if (inContext) {
                                Writing(s, inContext = true) { inContext = false; reveal = true }
                            } else if (!reveal) {
                                Text(s.str("cue"))
                                Action("Try a new situation") { inContext = true }
                                OutlinedButton({ reveal = true }, wide) { Text("Reveal expression") }
                            } else {
                                Text(s.str("cue"))
                                Title(s.str("phrase")); Text(s.str("why")); Text("How did recall feel?")
                                delays.keys.zip(listOf("now", "10 min", "1 day", "3 days")).forEach { (rating, wait) ->
                                    OutlinedButton({ vm.grade(reviewId, rating); reviewId = ""; message = "Saved · Next review: $wait" }, wide) { Text("$rating · $wait") }
                                }
                            }
                        }
                    }
                }
            }
        }
        if (page in tabs) Row(wide.padding(vertical = 6.dp)) {
            tabs.forEach { tab -> TextButton({ page = tab }, Modifier.weight(1f), contentPadding = PaddingValues(0.dp)) {
                Text(tab, color = if (tab == page) violet else Color.DarkGray, fontWeight = if (tab == page) FontWeight.Bold else FontWeight.Normal)
            } }
        }
    }
}
