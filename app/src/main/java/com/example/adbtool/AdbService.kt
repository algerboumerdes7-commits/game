package com.example.adbtool

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Intent
import android.os.Binder
import android.os.Build
import android.os.IBinder
import kotlinx.coroutines.runBlocking

/** Lets other apps run commands, after a password or the user's approval. */
class AdbService : Service() {
    private val binder = object : IAdbService.Stub() {
        override fun exec(password: String?, command: Array<String>?): String {
            val uid = Binder.getCallingUid()
            val context = applicationContext
            if (!Access.enabled(context)) return "-3\nالخدمة متوقفة"
            val identity = Access.identity(context, uid) ?: return "-4\nتطبيق غير معروف"
            if (command.isNullOrEmpty()) return "-1\nلا يوجد أمر"

            // A refusal by the user wins over the password.
            val decision = Access.decision(context, identity)
            if (decision == false) return "-4\nرفض المستخدم هذا التطبيق"
            if (!password.isNullOrEmpty()) {
                if (!Access.checkPassword(context, uid, password)) return "-4\nكلمة سر خاطئة أو محظور مؤقتًا"
            } else if (decision != true) {
                ask(uid, identity, command.joinToString(" "))
                return "-2\nبانتظار موافقة المستخدم، أعد المحاولة بعدها"
            }

            return runBlocking {
                Shell.autoConnect(context)
                if (!Shell.ready.value) "-5\nADB غير متصل"
                else {
                    Audit.init(context)
                    val result = Shell.run(*command, source = Access.names(identity))
                    // Binder transactions are limited in size.
                    "${result.code}\n${result.output.take(200_000)}"
                }
            }
        }
    }

    override fun onBind(intent: Intent?): IBinder = binder

    private fun ask(uid: Int, identity: String, command: String) {
        val manager = getSystemService(NotificationManager::class.java)
        val builder = if (Build.VERSION.SDK_INT >= 26) {
            manager.createNotificationChannel(
                NotificationChannel("access", "طلبات الصلاحية", NotificationManager.IMPORTANCE_HIGH)
            )
            Notification.Builder(this, "access")
        } else @Suppress("DEPRECATION") Notification.Builder(this).setPriority(Notification.PRIORITY_HIGH)

        val open = Intent(this, ApprovalActivity::class.java)
            .putExtra("identity", identity).putExtra("command", command.take(500))
        val tap = PendingIntent.getActivity(
            this, uid, open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )
        manager.notify(
            uid, builder.setSmallIcon(android.R.drawable.ic_dialog_alert)
                .setContentTitle("طلب صلاحيات ADB")
                .setContentText(Access.names(identity))
                .setContentIntent(tap).setAutoCancel(true).build()
        )
    }
}
