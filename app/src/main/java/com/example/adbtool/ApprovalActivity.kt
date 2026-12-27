package com.example.adbtool

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.*
import androidx.compose.foundation.layout.*

class ApprovalActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        show(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        show(intent)
    }

    private fun show(intent: Intent) {
        val identity = intent.getStringExtra("identity") ?: return finish()
        val command = intent.getStringExtra("command").orEmpty()
        // Ignore taps while another app draws over this window.
        window.decorView.filterTouchesWhenObscured = true
        fun decide(allow: Boolean) {
            Access.decide(applicationContext, identity, allow)
            finish()
        }
        setContent {
            AppTheme {
                AlertDialog(
                    onDismissRequest = { finish() },
                    title = { Text("السماح بصلاحيات ADB؟") },
                    text = {
                        Column {
                            Text(Access.names(identity), style = MaterialTheme.typography.titleMedium)
                            Text("سيتمكن من تنفيذ أي أمر ADB دون سؤالك مجددًا: حذف التطبيقات ومنح الأذونات وغيرها. لا تسمح إلا لتطبيق تثق به.")
                            Text("أول أمر طلبه:\n$command", style = MaterialTheme.typography.bodySmall)
                        }
                    },
                    confirmButton = { TextButton({ decide(true) }) { Text("السماح دائمًا") } },
                    dismissButton = { TextButton({ decide(false) }) { Text("رفض") } }
                )
            }
        }
    }
}
