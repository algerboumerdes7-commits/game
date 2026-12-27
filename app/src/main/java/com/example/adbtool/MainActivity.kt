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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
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
    var tab by remember { mutableIntStateOf(0) }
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

private enum class State { ENABLED, DISABLED, REMOVED }
private data class App(val name: String, val system: Boolean, val state: State)

// Removing or disabling these can leave the phone unusable.
private val protectedPackages = setOf(
    "android", "com.android.systemui", "com.android.settings", "com.android.shell",
    "com.android.phone", "com.android.providers.settings",
    "com.google.android.gms", BuildConfig.APPLICATION_ID
)

private suspend fun packages(vararg flags: String): Set<String>? {
    val result = Shell.run("pm", "list", "packages", *flags, "--user", "0")
    if (result.code != 0) return null
    return result.output.lines().filter { it.startsWith("package:") }
        .map { it.removePrefix("package:") }.toSet()
}

private suspend fun loadApps(): List<App>? {
    val all = packages("-u") ?: return null
    val installed = packages() ?: return null
    val disabled = packages("-d") ?: return null
    val system = packages("-s", "-u") ?: return null
    return all.sorted().map {
        val state = when {
            it !in installed -> State.REMOVED
            it in disabled -> State.DISABLED
            else -> State.ENABLED
        }
        App(it, it in system, state)
    }
}

@Composable
private fun Apps() {
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var apps by remember { mutableStateOf(emptyList<App>()) }
    var query by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var pending by remember { mutableStateOf<Pair<Change, List<String>>?>(null) }
    val context = LocalContext.current

    suspend fun refresh() {
        val loaded = loadApps()
        if (loaded == null) message = "تعذّر تحميل القائمة" else apps = loaded
    }
    LaunchedEffect(ready) { if (ready) refresh() }

    OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("بحث") })
    Text(message)
    LazyColumn {
        items(apps.filter { it.name.contains(query, ignoreCase = true) }, key = { it.name }) { app ->
            val label = when (app.state) {
                State.ENABLED -> "مفعّل"
                State.DISABLED -> "معطّل"
                State.REMOVED -> "محذوف"
            }
            Column(Modifier.fillMaxWidth().padding(vertical = 6.dp)) {
                Text(app.name)
                Text(if (app.system) "$label · نظام" else label,
                    style = MaterialTheme.typography.bodySmall)
                if (app.name !in protectedPackages) Row {
                    fun ask(title: String, vararg cmd: String) {
                        val undo = when (title) {
                            "تعطيل" -> listOf("pm", "enable", "--user", "0", app.name)
                            "تفعيل" -> listOf("pm", "disable-user", "--user", "0", app.name)
                            "حذف" -> listOf("cmd", "package", "install-existing", "--user", "0", app.name)
                            else -> listOf("pm", "uninstall", "-k", "--user", "0", app.name)
                        }
                        pending = Change("$title ${app.name}", undo) to cmd.toList()
                    }
                    when (app.state) {
                        State.ENABLED -> TextButton({
                            ask("تعطيل", "pm", "disable-user", "--user", "0", app.name)
                        }) { Text("تعطيل") }
                        State.DISABLED -> TextButton({
                            ask("تفعيل", "pm", "enable", "--user", "0", app.name)
                        }) { Text("تفعيل") }
                        State.REMOVED -> TextButton({
                            ask("استعادة", "cmd", "package", "install-existing", "--user", "0", app.name)
                        }) { Text("استعادة") }
                    }
                    // Only system apps can be restored after "uninstall for user 0".
                    if (Build.VERSION.SDK_INT >= 24 && app.system && app.state != State.REMOVED) TextButton({
                        ask("حذف", "pm", "uninstall", "-k", "--user", "0", app.name)
                    }) { Text("حذف") }
                }
            }
            HorizontalDivider()
        }
    }

    pending?.let { (change, command) ->
        AlertDialog(
            onDismissRequest = { pending = null },
            title = { Text("${change.title}؟") },
            text = { Text("تعطيل أو حذف تطبيق نظام قد يعطّل بعض وظائف الهاتف.") },
            confirmButton = {
                TextButton({
                    pending = null
                    scope.launch {
                        val result = Shell.run(*command.toTypedArray())
                        if (result.succeeded()) History.add(context, change)
                        message = result.output
                        refresh()
                    }
                }) { Text("تأكيد") }
            },
            dismissButton = { TextButton({ pending = null }) { Text("إلغاء") } }
        )
    }
}

@Composable
private fun Console() {
    val scope = rememberCoroutineScope()
    var command by remember { mutableStateOf("") }
    var output by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }

    OutlinedTextField(command, { command = it }, Modifier.fillMaxWidth(),
        label = { Text("أمر shell (بدون adb shell)") })
    Button(enabled = !busy && command.isNotBlank(), onClick = {
        busy = true
        scope.launch {
            val result = Shell.script(command)
            output = "[${result.code}]\n${result.output}"
            busy = false
        }
    }) { Text("تنفيذ") }
    SelectionContainer(Modifier.verticalScroll(rememberScrollState())) {
        Text(output, fontFamily = FontFamily.Monospace)
    }
}

@Composable
private fun Tweaks() {
    val scope = rememberCoroutineScope()
    var message by remember { mutableStateOf("") }
    val context = LocalContext.current
    Text("سرعة الحركات", Modifier.padding(vertical = 12.dp))
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        listOf("0", "0.5", "1").forEach { scale ->
            OutlinedButton({
                scope.launch {
                    val keys = listOf("window_animation_scale",
                        "transition_animation_scale", "animator_duration_scale")
                    val ok = keys.map { key ->
                        val old = Shell.run("settings", "get", "global", key)
                        val result = Shell.run("settings", "put", "global", key, scale)
                        if (old.succeeded() && result.succeeded()) {
                            // "null" means never set; the system default is 1.
                            val previous = old.output.takeUnless { it == "null" } ?: "1"
                            History.add(context, Change("$key = $scale",
                                listOf("settings", "put", "global", key, previous)))
                        }
                        result
                    }.all { it.succeeded() }
                    message = if (ok) "تم: ${scale}x" else "فشل التغيير"
                }
            }) { Text("${scale}x") }
        }
    }
    Text(message)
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
