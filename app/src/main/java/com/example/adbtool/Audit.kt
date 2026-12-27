package com.example.adbtool

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

data class Entry(val time: Long, val source: String, val command: String, val code: Int)

/** Every command that changes something, and every command another app asked for. */
object Audit {
    private const val MAX = 300
    private val readOnly = listOf(
        "'pm' 'list'", "'settings' 'get'", "'dumpsys' 'battery'", "'dumpsys' 'meminfo'",
        "'dumpsys' 'deviceidle' 'whitelist'", "'cat' '/proc/meminfo'", "'df'"
    )
    private var file: File? = null

    fun init(context: Context) {
        file = File(context.filesDir, "audit.json")
    }

    @Synchronized
    fun load(): List<Entry> = runCatching {
        val array = JSONArray(file!!.readText())
        List(array.length()) {
            val o = array.getJSONObject(it)
            Entry(o.getLong("t"), o.getString("s"), o.getString("c"), o.getInt("r"))
        }
    }.getOrDefault(emptyList())

    @Synchronized
    fun add(source: String?, command: String, code: Int) {
        // A whole command matches, so "'pm' 'list'" never hides a longer typed line.
        if (source == null && readOnly.any { command == it || (command.startsWith("$it ") && command.endsWith("'")) }) return
        val entries = (load() + Entry(System.currentTimeMillis(), source ?: "هذا التطبيق", command.take(300), code))
            .takeLast(MAX)
        save(entries)
    }

    @Synchronized
    fun clear() = save(emptyList())

    private fun save(entries: List<Entry>) {
        runCatching {
            val array = JSONArray()
            entries.forEach {
                array.put(JSONObject().put("t", it.time).put("s", it.source).put("c", it.command).put("r", it.code))
            }
            file?.writeText(array.toString())
        }
    }
}
