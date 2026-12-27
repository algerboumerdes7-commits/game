package com.example.adbtool

import android.Manifest
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp

@Composable
fun AccessSection() {
    val context = LocalContext.current
    var enabled by remember { mutableStateOf(Access.enabled(context)) }
    var hasPassword by remember { mutableStateOf(Access.hasPassword(context)) }
    var password by remember { mutableStateOf("") }
    var decisions by remember { mutableStateOf(Access.decisions(context)) }
    val notifications = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { }

    Card(Modifier.fillMaxWidth()) {
        Column(Modifier.padding(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("السماح لتطبيقات أخرى باستخدام ADB", Modifier.weight(1f))
                Switch(enabled, onCheckedChange = {
                    enabled = it
                    Access.setEnabled(context, it)
                    if (it && Build.VERSION.SDK_INT >= 33)
                        notifications.launch(Manifest.permission.POST_NOTIFICATIONS)
                })
            }
            if (!enabled) return@Column
            OutlinedTextField(password, { password = it }, Modifier.fillMaxWidth(),
                label = { Text("كلمة سر (${Access.MIN_PASSWORD} أحرف على الأقل)") },
                visualTransformation = PasswordVisualTransformation(), singleLine = true)
            Row(verticalAlignment = Alignment.CenterVertically) {
                TextButton(enabled = password.length >= Access.MIN_PASSWORD, onClick = {
                    Access.setPassword(context, password)
                    password = ""
                    hasPassword = true
                }) { Text("حفظ") }
                if (hasPassword) TextButton({
                    Access.setPassword(context, "")
                    hasPassword = false
                }) { Text("إزالة") }
                Text(if (hasPassword) "كلمة السر مضبوطة" else "لا توجد كلمة سر",
                    style = MaterialTheme.typography.bodySmall)
            }
            TextButton({ decisions = Access.decisions(context) }) { Text("تحديث قائمة التطبيقات") }
            decisions.forEach { (identity, allowed) ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(Access.names(identity))
                        Text(if (allowed) "مسموح" else "مرفوض",
                            style = MaterialTheme.typography.labelSmall)
                    }
                    TextButton({
                        Access.decide(context, identity, null)
                        decisions = Access.decisions(context)
                    }) { Text("إزالة") }
                }
            }
        }
    }
}
