package com.example.adbtool

import android.Manifest
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.ui.platform.LocalContext
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.List
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Settings
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Audit.init(applicationContext)
        enableEdgeToEdge()
        setContent { AppTheme { Home() } }
    }
}

@Composable
fun Home() {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    val status by Shell.status.collectAsState()
    val context = LocalContext.current
    LaunchedEffect(Unit) { Shell.autoConnect(context.applicationContext) }
    val pages = listOf(
        "التطبيقات" to Icons.AutoMirrored.Filled.List, "الأوامر" to Icons.Filled.Build,
        "الإعدادات" to Icons.Filled.Settings, "الجهاز" to Icons.Filled.Info, "السجل" to Icons.Filled.Refresh
    )
    Scaffold(bottomBar = {
        NavigationBar {
            pages.forEachIndexed { i, (title, icon) ->
                NavigationBarItem(tab == i, { tab = i }, { Icon(icon, null) }, label = { Text(title) })
            }
        }
    }) { insets ->
        Column(Modifier.padding(insets).padding(horizontal = 12.dp)) {
            Card(Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
                Column(Modifier.padding(12.dp)) {
                    Text(status, style = MaterialTheme.typography.titleSmall)
                    Connection()
                    if (Build.VERSION.SDK_INT < 30) Text(
                        "من الحاسوب بعد كل إعادة تشغيل: adb tcpip 5555 ثم اضغط «اتصال»",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
            }
            when (tab) {
                0 -> Apps()
                1 -> Console()
                2 -> Tweaks()
                3 -> Insights()
                else -> {
                    var page by remember { mutableIntStateOf(0) }
                    Chips(listOf("التغييرات", "الأوامر المنفذة"), page) { page = it }
                    if (page == 0) Changes() else AuditList()
                }
            }
        }
    }
}

@Composable
private fun Connection() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    fun startPairing() {
        context.startForegroundService(Intent(context, PairingService::class.java))
        context.startActivity(Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS))
    }
    val permission = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) startPairing()
        else Shell.status.value = "الاقتران يحتاج إذن الإشعارات"
    }

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        if (Build.VERSION.SDK_INT >= 30) OutlinedButton(onClick = {
            if (Build.VERSION.SDK_INT >= 33) permission.launch(Manifest.permission.POST_NOTIFICATIONS)
            else startPairing()
        }) { Text("اقتران (أول مرة)") }
        Button(onClick = { scope.launch { Shell.connect(context.applicationContext) } }) {
            Text("اتصال")
        }
        TextButton(onClick = { scope.launch { Shell.disconnect(context.applicationContext) } }) { Text("قطع") }
    }
}

@Composable
private fun Changes() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var changes by remember { mutableStateOf(History.load(context)) }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }

    fun undo(count: Int) {
        busy = true
        scope.launch {
            message = History.undo(context, count)
            changes = History.load(context)
            busy = false
        }
    }
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        val enabled = ready && !busy && changes.isNotEmpty()
        Button(onClick = { undo(1) }, enabled = enabled) { Text("تراجع عن الأخير") }
        OutlinedButton(onClick = { undo(changes.size) }, enabled = enabled) { Text("تراجع عن الكل") }
    }
    Text(message)
    if (changes.isEmpty()) Text("لا توجد تغييرات مسجلة")
    LazyColumn {
        items(changes.asReversed()) {
            Text(it.title, Modifier.padding(vertical = 8.dp))
            HorizontalDivider()
        }
    }
}
