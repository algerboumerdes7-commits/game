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
        setContent { MaterialTheme { Surface(Modifier.fillMaxSize()) { Home() } } }
    }
}

@Composable
fun Home() {
    var tab by rememberSaveable { mutableIntStateOf(0) }
    val status by Shell.status.collectAsState()
    Column(Modifier.safeDrawingPadding().padding(horizontal = 12.dp)) {
        Connection()
        if (Build.VERSION.SDK_INT < 30) Text(
            "من الحاسوب بعد كل إعادة تشغيل: adb tcpip 5555 ثم اضغط «اتصال»",
            style = MaterialTheme.typography.bodySmall
        )
        Text(status)
        TabRow(selectedTabIndex = tab) {
            listOf("التطبيقات", "الأوامر", "الإعدادات", "السجل").forEachIndexed { i, title ->
                Tab(selected = tab == i, onClick = { tab = i }, text = { Text(title) })
            }
        }
        when (tab) {
            0 -> Apps()
            1 -> Console()
            2 -> Tweaks()
            else -> Changes()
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
        TextButton(onClick = { scope.launch { Shell.disconnect() } }) { Text("قطع") }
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
