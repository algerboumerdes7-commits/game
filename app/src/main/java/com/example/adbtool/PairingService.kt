package com.example.adbtool

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.RemoteInput
import android.app.Service
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.IBinder
import io.github.muntashirakon.adb.android.AdbMdns
import kotlin.concurrent.thread

/**
 * The pairing dialog closes when the user leaves Settings,
 * so the pairing code is typed into a notification instead.
 */
class PairingService : Service() {
    private var mdns: AdbMdns? = null
    @Volatile private var host: String? = null
    @Volatile private var port = -1

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val code = intent?.let { RemoteInput.getResultsFromIntent(it) }
            ?.getCharSequence(KEY)?.toString()?.trim()
        startForeground(
            ID, notification("افتح «إقران الجهاز برمز إقران» في التصحيح اللاسلكي", code == null && port > 0),
            ServiceInfo.FOREGROUND_SERVICE_TYPE_CONNECTED_DEVICE
        )
        if (code != null) pair(code) else discover()
        return START_NOT_STICKY
    }

    private fun discover() {
        if (mdns != null) return
        mdns = AdbMdns(this, AdbMdns.SERVICE_TYPE_TLS_PAIRING) { address, found ->
            if (address != null && found > 0) {
                host = address.hostAddress
                port = found
                show(notification("اكتب رمز الإقران هنا", true))
            }
        }.also { it.start() }
    }

    private fun pair(code: String) {
        val address = host
        val target = port
        show(notification("جارٍ الاقتران…", false))
        thread {
            val message = try {
                check(address != null && target > 0) { "لم يُعثر على نافذة الإقران" }
                AdbManager.get(this).pair(address, target, code)
                "تم الاقتران. ارجع إلى التطبيق واضغط «اتصال»"
            } catch (e: Exception) {
                "فشل الاقتران: ${e.message}. أعد المحاولة من التطبيق"
            }
            Shell.status.value = message
            stopForeground(STOP_FOREGROUND_DETACH)
            show(notification(message, false))
            stopSelf()
        }
    }

    private fun show(notification: Notification) =
        getSystemService(NotificationManager::class.java).notify(ID, notification)

    private fun notification(text: String, askCode: Boolean): Notification {
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CHANNEL, "الاقتران", NotificationManager.IMPORTANCE_HIGH)
        )
        val builder = Notification.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle("ADB Tool")
            .setContentText(text)
            .setStyle(Notification.BigTextStyle().bigText(text))
            .setOnlyAlertOnce(!askCode)
        if (askCode) {
            val reply = PendingIntent.getForegroundService(
                this, 0, Intent(this, PairingService::class.java),
                PendingIntent.FLAG_MUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
            )
            builder.addAction(
                Notification.Action.Builder(null, "إدخال الرمز", reply)
                    .addRemoteInput(RemoteInput.Builder(KEY).setLabel("رمز من 6 أرقام").build())
                    .build()
            )
        }
        return builder.build()
    }

    override fun onDestroy() {
        mdns?.stop()
        super.onDestroy()
    }

    private companion object {
        const val CHANNEL = "pairing"
        const val KEY = "code"
        const val ID = 1
    }
}
