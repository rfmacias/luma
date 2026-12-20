package dev.lumo

import android.app.Application
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate

fun JSONArray.objects() = List(length()) { getJSONObject(it) }
fun JSONObject.str(key: String) = getString(key)
fun JSONObject.steps() = getJSONArray("steps").objects()
fun JSONObject.choices(key: String) = getJSONArray(key).let { a -> List(a.length()) { a.getString(it) } }

internal class LocalStore(app: Application) : SQLiteOpenHelper(app, "lumo.db", null, 1) {
    override fun onCreate(db: SQLiteDatabase) = db.execSQL("CREATE TABLE learner (id INTEGER PRIMARY KEY, snapshot TEXT NOT NULL)")
    override fun onUpgrade(db: SQLiteDatabase, old: Int, new: Int) = error("Migration required: $old to $new")
    fun read() = readableDatabase.rawQuery("SELECT snapshot FROM learner WHERE id=1", null).use {
        if (it.moveToFirst()) JSONObject(it.getString(0)) else JSONObject()
    }
    fun save(value: String) = writableDatabase.execSQL("INSERT OR REPLACE INTO learner VALUES (1, ?)", arrayOf(value))
}

data class Screen(val lessons: List<JSONObject> = emptyList(), val data: JSONObject = JSONObject(), val error: String = "")
class Store(app: Application) : AndroidViewModel(app) {
    private val db = LocalStore(app)
    @OptIn(ExperimentalCoroutinesApi::class)
    private val io = Dispatchers.IO.limitedParallelism(1)
    private val state = MutableStateFlow(Screen())
    val screen = state.asStateFlow()
    init {
        viewModelScope.launch(io) {
            try {
                val course = app.assets.open("course.json").bufferedReader().use { JSONObject(it.readText()) }
                require(course.getInt("version") == 1)
                val lessons = course.getJSONArray("lessons").objects()
                val writing = app.assets.open("writing.json").bufferedReader().use { JSONObject(it.readText()) }
                lessons.forEach { it.put("writing", writing.getJSONArray(it.str("id"))) }
                val recall = app.assets.open("recall.json").bufferedReader().use { JSONObject(it.readText()) }
                lessons.flatMap { it.steps() }.forEach { step ->
                    step.put("recall", recall.getJSONObject(step.str("id")))
                }
                state.value = Screen(lessons, db.read())
            } catch (e: Exception) { state.value = Screen(error = "Couldn’t open your course. Restart Lumo.") }
        }
    }
    fun edit(change: JSONObject.() -> Unit) {
        val next = JSONObject(state.value.data.toString()).apply(change)
        state.value = state.value.copy(data = next)
        val snapshot = next.toString()
        viewModelScope.launch(io) {
            try { db.save(snapshot) }
            catch (e: Exception) { withContext(Dispatchers.Main) {
                state.value = state.value.copy(error = "Couldn’t save. Check device storage.")
            } }
        }
    }
    fun toggle(id: String) = edit { if (has(id)) remove(id) else put(id, 0L) }
    fun grade(id: String, rating: String) = edit {
        put(id, dueAt(System.currentTimeMillis(), rating))
        put("reviews", optInt("reviews") + 1)
        markDay()
    }
    fun check(step: JSONObject) = edit {
        val correct = matches(optString("answer"), step.choices("answers"))
        put("checked", true)
        put("correct", correct)
        val key = if (correct) "right" else "retry"
        put(key, optInt(key) + 1)
        markDay()
    }
}
fun JSONObject.markDay() { put("day:${LocalDate.now()}", true) }
fun JSONObject.clearAnswer() { remove("checked"); remove("answer"); remove("correct") }
