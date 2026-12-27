package com.example.adbtool

import java.util.concurrent.TimeUnit
import kotlin.concurrent.thread
import kotlin.system.exitProcess

/** Runs inside a Shizuku process with shell (ADB) identity. */
class ShellService : IShellService.Stub() {
    override fun destroy() {
        exitProcess(0)
    }

    override fun exec(command: Array<String>): String = try {
        val process = ProcessBuilder(*command).redirectErrorStream(true).start()
        process.outputStream.close()
        val output = StringBuilder()
        val reader = thread {
            runCatching {
                process.inputStream.bufferedReader().forEachLine { line ->
                    // Binder transactions are limited in size, so cap the output.
                    synchronized(output) {
                        if (output.length < 200_000) output.appendLine(line.take(4_000))
                    }
                }
            }
        }
        val finished = process.waitFor(20, TimeUnit.SECONDS)
        if (!finished) process.destroyForcibly()
        reader.join(1_000)
        val code = if (finished) process.exitValue() else -1
        "$code\n" + synchronized(output) { output.toString() }
    } catch (e: Exception) {
        "-1\n${e.message}"
    }
}
