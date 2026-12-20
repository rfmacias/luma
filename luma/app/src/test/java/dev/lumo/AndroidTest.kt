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
    @Test fun launch() { Robolectric.buildActivity(MainActivity::class.java).use { it.setup(); assertFalse(it.get().isFinishing) } }
}
