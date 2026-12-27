// Sample client. In your app:
// 1. Put IAdbService.aidl in src/main/aidl/com/example/adbtool/ and enable buildFeatures.aidl.
// 2. Add to the manifest:  <queries><package android:name="com.example.adbtool" /></queries>
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.ServiceConnection
import android.os.IBinder
import com.example.adbtool.IAdbService
import kotlin.concurrent.thread

fun runViaAdbTool(context: Context, command: Array<String>, password: String = "", done: (String) -> Unit) {
    val app = context.applicationContext
    val connection = object : ServiceConnection {
        override fun onServiceConnected(name: ComponentName, binder: IBinder) {
            val self = this
            thread {
                val reply = runCatching { IAdbService.Stub.asInterface(binder).exec(password, command) }
                    .getOrElse { "-1\n${it.message}" }
                app.unbindService(self)
                done(reply) // "code\noutput", on a background thread
            }
        }

        override fun onServiceDisconnected(name: ComponentName) {}
    }
    val intent = Intent().setClassName("com.example.adbtool", "com.example.adbtool.AdbService")
    if (!app.bindService(intent, connection, Context.BIND_AUTO_CREATE)) done("-1\nADB Tool غير مثبت")
}
