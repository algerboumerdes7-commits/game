package com.example.adbtool

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

/** One change made by the app, and the command that reverses it. */
data class Change(val title: String, val undo: List<String>)

object History {
    private fun file(context: Context) = File(context.filesDir, "history.json")

    fun load(context: Context): List<Change> = runCatching {
        val array = JSONArray(file(context).readText())
        List(array.length()) { i ->
            val item = array.getJSONObject(i)
            val undo = item.getJSONArray("undo")
            Change(item.getString("title"), List(undo.length()) { undo.getString(it) })
        }
    }.getOrDefault(emptyList())

    private fun save(context: Context, changes: List<Change>) {
        val array = JSONArray()
        changes.forEach {
            array.put(JSONObject().put("title", it.title).put("undo", JSONArray(it.undo)))
        }
        file(context).writeText(array.toString())
    }

    fun add(context: Context, change: Change) = save(context, load(context) + change)

    /** Undoes newest first and stops at the first failure, so the order stays correct. */
    suspend fun undo(context: Context, count: Int): String {
        var done = 0
        while (done < count) {
            val changes = load(context)
            val last = changes.lastOrNull() ?: break
            val result = Shell.run(*last.undo.toTypedArray())
            if (!result.succeeded()) return "فشل التراجع عن «${last.title}»: ${result.output}"
            save(context, changes.dropLast(1))
            done++
        }
        return "تم التراجع عن $done"
    }
}

/** Old Android versions may exit with 0 even when pm fails, so check the text too. */
fun Result.succeeded() =
    code == 0 && listOf("Error", "Failure", "Exception").none { output.contains(it) }
