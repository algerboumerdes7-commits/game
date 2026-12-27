package com.example.adbtool

import android.content.Context
import android.os.Build
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import java.util.Timer
import java.util.concurrent.TimeUnit
import kotlin.concurrent.schedule

data class Result(val code: Int, val output: String)

object Shell {
    private const val MARK = "__EXIT__"
    private var manager: AdbManager? = null
    val status = MutableStateFlow("غير متصل")
    val ready = MutableStateFlow(false)

    // Before Android 11 every app shares the same adbd TCP port, and an idle connection of ours
    // was seen to stall another ADB client. So the connection is only held while it is in use.
    private val shared = Build.VERSION.SDK_INT < 30
    private val link = Any()
    private val releaser = Timer(true)
    private var release: java.util.TimerTask? = null
    private var active = 0

    private fun acquire(adb: AdbManager) = synchronized(link) {
        active++
        release?.cancel()
        if (shared && !adb.isConnected) check(adb.connect("127.0.0.1", 5555)) { "تعذّرت إعادة الاتصال" }
    }

    private fun done(adb: AdbManager) = synchronized(link) {
        if (--active == 0 && shared) release = releaser.schedule(3_000) {
            synchronized(link) { if (active == 0) runCatching { adb.disconnect() } }
        }
    }

    suspend fun connect(context: Context) = withContext(Dispatchers.IO) {
        Audit.init(context)
        status.value = "جارٍ الاتصال…"
        ready.value = false
        try {
            val adb = AdbManager.get(context)
            adb.disconnect()
            val ok = if (Build.VERSION.SDK_INT >= 30) {
                adb.isThrowOnUnauthorised = true
                adb.connectTls(context, 10_000)
            } else {
                // Before Android 11: adbd over TCP, enabled once per boot with "adb tcpip 5555".
                // Not throwing lets the phone show its "Allow USB debugging?" prompt.
                adb.isThrowOnUnauthorised = false
                adb.setTimeout(60, TimeUnit.SECONDS)
                adb.connect("127.0.0.1", 5555)
            }
            check(ok) { "رفض الجهاز الاتصال أو انتهت المهلة" }
            manager = adb
            acquire(adb)
            done(adb)
            ready.value = true
            status.value = "متصل"
            prefs(context).edit().putBoolean("auto", true).apply()
        } catch (e: Exception) {
            status.value = "تعذّر الاتصال (${e.message}). تأكد من خطوات التشغيل"
        }
    }

    private fun prefs(context: Context) = context.getSharedPreferences("app", Context.MODE_PRIVATE)

    private val autoLock = Mutex()

    suspend fun autoConnect(context: Context) = autoLock.withLock {
        if (!ready.value && prefs(context).getBoolean("auto", false)) connect(context)
    }

    suspend fun disconnect(context: Context) = withContext(Dispatchers.IO) {
        prefs(context).edit().putBoolean("auto", false).apply()
        runCatching { manager?.disconnect() }
        manager = null
        ready.value = false
        status.value = "غير متصل"
    }

    /** Runs one command, quoting every argument. */
    suspend fun run(vararg command: String, source: String? = null): Result =
        script(command.joinToString(" ") { "'" + it.replace("'", "'\\''") + "'" }, source = source)

    /** Runs a shell line as typed, with a time limit. */
    suspend fun script(command: String, limit: Long = 20_000, source: String? = null): Result =
        execute(command, limit).also { Audit.add(source, command, it.code) }

    private suspend fun execute(command: String, limit: Long): Result = withContext(Dispatchers.IO) {
        val adb = manager ?: return@withContext Result(-1, "غير متصل")
        try {
            acquire(adb)
            val stream = adb.openStream("shell:(\n$command\n) 2>&1; echo; echo $MARK\$?")
            val timer = Timer()
            timer.schedule(limit) { runCatching { stream.close() } }
            val bytes = java.io.ByteArrayOutputStream()
            try {
                val buffer = ByteArray(8192)
                val input = stream.openInputStream()
                while (true) {
                    val n = input.read(buffer, 0, buffer.size)
                    if (n < 0) break
                    bytes.write(buffer, 0, n)
                    check(bytes.size() < 1_000_000) { "المخرجات أكبر من الحد" }
                }
            } catch (_: java.io.IOException) {
                // The stream closed; the exit marker tells us whether the command finished.
            } finally {
                timer.cancel()
                runCatching { stream.close() }
            }
            val text = bytes.toString("UTF-8")
            val at = text.lastIndexOf(MARK)
            if (at < 0) Result(-1, "$text\nانتهت المهلة أو انقطع الاتصال")
            else Result(
                text.substring(at + MARK.length).trim().toIntOrNull() ?: -1,
                text.substring(0, at).trim()
            )
        } catch (e: Exception) {
            ready.value = false
            status.value = "انقطع الاتصال"
            Result(-1, e.message ?: "خطأ")
        } finally {
            done(adb)
        }
    }
}
