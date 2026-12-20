package dev.lumo

import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment

@RunWith(RobolectricTestRunner::class)
class AndroidTest {
    @Test fun reopenSQLite() {
        val app = RuntimeEnvironment.getApplication()
        val snapshot = JSONObject().put("name", "Ana").put("current", "town").put("index:town", 2)
            .put("answer", "le").put("turn", dueAt(120L, "Good")).put("reviews", 1)
        LocalStore(app).use { it.save(snapshot.toString()) }
        LocalStore(app).use { db ->
            val stored = db.read()
            snapshot.keys().forEach { assertEquals(snapshot.get(it).toString(), stored.get(it).toString()) }
        }
    }
    @Test fun content() {
        val file = RuntimeEnvironment.getApplication().assets.open("course.json")
        val course = file.bufferedReader().use { JSONObject(it.readText()) }
        assertEquals(1, course.getInt("version"))
        val ids = mutableSetOf<String>()
        val phrases = mutableSetOf<String>()
        val lessons = course.getJSONArray("lessons").objects()
        assertTrue(lessons.isNotEmpty())
        lessons.forEach { l ->
            assertTrue(ids.add(l.str("id")))
            listOf("title", "goal", "dialog", "scene", "model", "oral").forEach { assertTrue(l.str(it).isNotBlank()) }
            assertTrue(l.steps().any { it.choices("options").isEmpty() })
            l.steps().forEach { s ->
                assertTrue(ids.add(s.str("id")))
                assertTrue(phrases.add(s.str("phrase")))
                listOf("prompt", "why", "phrase", "cue").forEach { assertTrue(s.str(it).isNotBlank()) }
                val options = s.choices("options")
                val answers = s.choices("answers")
                assertTrue(answers.isNotEmpty() && answers.none { it.isBlank() })
                assertTrue(options.isEmpty() || (options.size > 1 && options.containsAll(answers)))
            }
        }
    }
    @Test fun recallCoverage() {
        fun read(name: String) = RuntimeEnvironment.getApplication().assets.open(name).bufferedReader().use { JSONObject(it.readText()) }
        val cards = read("course.json").getJSONArray("lessons").objects().flatMap { it.steps() }
        val recall = read("recall.json")
        assertEquals(cards.map { it.str("id") }.toSet(), recall.keys().asSequence().toSet())
        cards.forEach { card ->
            val task = recall.getJSONObject(card.str("id"))
            listOf("scene", "why", "hint").forEach { assertTrue(task.str(it).isNotBlank()) }
            val answers = task.choices("answers")
            assertTrue(answers.distinct().size >= 2 && answers.none { it.isBlank() })
        }
    }
    @Test fun listeningContent() {
        val assets = RuntimeEnvironment.getApplication().assets
        val tasks = assets.open("listening.json").bufferedReader().use { org.json.JSONArray(it.readText()).objects() }
        assertEquals(mapOf("town" to 2, "bus" to 2, "cafe" to 2), tasks.groupingBy { it.str("lesson") }.eachCount())
        assertEquals(tasks.size, tasks.distinctBy { it.str("id") }.size)
        tasks.forEach { task ->
            listOf("text", "ask", "hint", "why").forEach { assertTrue(task.str(it).isNotBlank()) }
            val options = task.choices("options")
            assertEquals(3, options.distinct().size)
            assertTrue(task.getInt("answer") in options.indices)
            assets.openFd("audio/${task.str("id")}.mp3").use { assertTrue(it.length > 10000) }
        }
    }
    @Test fun readingContent() {
        val assets = RuntimeEnvironment.getApplication().assets
        val notices = assets.open("reading.json").bufferedReader().use { org.json.JSONArray(it.readText()).objects() }
        assertEquals(listOf("town", "cafe", "bus"), notices.map { it.str("id") })
        notices.forEach { notice ->
            val lines = notice.choices("lines")
            val tasks = notice.getJSONArray("tasks").objects()
            assertEquals(2, tasks.size)
            tasks.forEach { task ->
                assertTrue(task.getInt("line") in lines.indices)
                assertTrue(task.getInt("answer") in task.choices("options").indices)
                listOf("ask", "hint", "why").forEach { assertTrue(task.str(it).isNotBlank()) }
            }
        }
    }
    @Test fun backupRoundTrip() {
        val app = RuntimeEnvironment.getApplication()
        val lessons = app.assets.open("course.json").bufferedReader().use { JSONObject(it.readText()).getJSONArray("lessons").objects() }
        val snapshot = JSONObject().put("name", "Ana").put("current", "town").put("index:town", 2)
            .put("answer", "le").put("turn", 1750000000000L).put("reviews", 1).put("day:2026-02-28", true)
            .put("draft:bus", "downtown").put("done:cafe", true).put("checked:bus", false)
        val bytes = AndroidBackup.encode(snapshot, lessons)
        val data = AndroidBackup.decode(bytes.inputStream(), lessons)
        LocalStore(app).use { it.save(data.toString()) }
        LocalStore(app).use { assertEquals(snapshot.toString(), it.read().toString()) }
        val json = bytes.decodeToString()
        listOf(json.dropLast(1), json + "{}", json.replace("android", "web"), json.replace("town", "other"),
            json.replace("2026-02-28", "2026-02-30"), json.replace(":2,", ":99,"), json.replace("turn", "unknown"),
            json.replace("1750000000000", "-1"), "[".repeat(600000)).forEach {
            assertTrue(runCatching { AndroidBackup.decode(it.byteInputStream(), lessons) }.isFailure)
        }
    }
    @Test fun launch() { Robolectric.buildActivity(MainActivity::class.java).use { it.setup(); assertFalse(it.get().isFinishing) } }
}
