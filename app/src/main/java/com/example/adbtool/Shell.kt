package com.example.adbtool

import android.content.ComponentName
import android.content.ServiceConnection
import android.content.pm.PackageManager
import android.os.IBinder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.withContext
import rikka.shizuku.Shizuku

data class Result(val code: Int, val output: String)

object Shell {
    private const val REQUEST = 1
    private var service: IShellService? = null
    val status = MutableStateFlow("شغّل Shizuku ثم اضغط «اتصال»")
    val ready = MutableStateFlow(false)

    private val args = Shizuku.UserServiceArgs(
        ComponentName(BuildConfig.APPLICATION_ID, ShellService::class.java.name)
    ).daemon(false).processNameSuffix("shell").version(BuildConfig.VERSION_CODE)

    private val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName, binder: IBinder) {
            service = IShellService.Stub.asInterface(binder)
            ready.value = true
            status.value = "متصل"
        }

        override fun onServiceDisconnected(name: ComponentName) {
            service = null
            ready.value = false
            status.value = "انقطع الاتصال"
        }
    }

    fun connect() {
        when {
            !Shizuku.pingBinder() -> status.value = "Shizuku غير مشغّل"
            Shizuku.checkSelfPermission() != PackageManager.PERMISSION_GRANTED ->
                Shizuku.requestPermission(REQUEST)
            else -> Shizuku.bindUserService(args, connection)
        }
    }

    val permissionListener = Shizuku.OnRequestPermissionResultListener { _, result ->
        if (result == PackageManager.PERMISSION_GRANTED) connect()
        else status.value = "رُفض الإذن"
    }

    suspend fun run(vararg command: String): Result = withContext(Dispatchers.IO) {
        val current = service ?: return@withContext Result(-1, "غير متصل")
        runCatching {
            val raw = current.exec(arrayOf(*command))
            Result(raw.substringBefore('\n').toInt(), raw.substringAfter('\n').trim())
        }.getOrElse { Result(-1, it.message ?: "خطأ") }
    }
}
