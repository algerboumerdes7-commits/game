package com.example.adbtool

import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private enum class State(val label: String) { ENABLED("مفعّل"), DISABLED("معطّل"), HIDDEN("مخفي"), REMOVED("محذوف") }
private enum class Filter(val label: String) { ALL("الكل"), BLOATWARE("زائدة"), USER("المستخدم"), SYSTEM("النظام"), OFF("المعطّلة والمخفية والمحذوفة") }
private data class App(val id: String, val name: String, val system: Boolean, val state: State)
private data class Action(
    val label: String, val command: List<String>, val undo: List<String>? = null,
    val warning: String? = null
)

/** Packages that must stay on, including the current launcher and keyboard. */
private fun protectedPackages(context: Context): Set<String> {
    val home = context.packageManager.resolveActivity(
        Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), PackageManager.MATCH_DEFAULT_ONLY
    )?.activityInfo?.packageName
    val keyboard = Settings.Secure.getString(
        context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD
    )?.substringBefore('/')
    return setOfNotNull(
        "android", "com.android.systemui", "com.android.settings", "com.android.shell",
        "com.android.phone", "com.android.providers.settings", "com.google.android.gms",
        "com.android.packageinstaller", "com.google.android.packageinstaller",
        "com.google.android.permissioncontroller", context.packageName, home, keyboard
    )
}

private suspend fun packages(vararg flags: String): Set<String>? {
    val result = Shell.run("pm", "list", "packages", *flags, "--user", "0")
    if (!result.succeeded()) return null
    return result.output.lines().filter { it.startsWith("package:") }
        .map { it.removePrefix("package:").trim() }.toSet()
}

private suspend fun hiddenPackages(): Set<String> {
    val result = Shell.script("dumpsys package packages | grep -E '^  Package \\[|User 0:'")
    var current = ""
    return buildSet {
        result.output.lines().forEach { line ->
            if (line.startsWith("  Package [")) current = line.substringAfter('[').substringBefore(']')
            else if (line.contains("hidden=true")) add(current)
        }
    }
}

private suspend fun loadApps(context: Context): List<App>? {
    val all = packages("-u") ?: return null
    val installed = packages() ?: return null
    val disabled = packages("-d") ?: return null
    val system = packages("-s", "-u") ?: return null
    val hidden = hiddenPackages()
    return withContext(Dispatchers.IO) {
        val pm = context.packageManager
        all.map { id ->
            val name = runCatching {
                pm.getApplicationInfo(id, PackageManager.MATCH_UNINSTALLED_PACKAGES)
                    .loadLabel(pm).toString()
            }.getOrDefault(id)
            val state = when {
                id in hidden -> State.HIDDEN
                id !in installed -> State.REMOVED
                id in disabled -> State.DISABLED
                else -> State.ENABLED
            }
            App(id, name, id in system, state)
        }.sortedBy { it.name.lowercase() }
    }
}

@Composable
private fun AppIcon(id: String) {
    val context = LocalContext.current
    val icon by produceState<Bitmap?>(null, id) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                val drawable = context.packageManager.getApplicationIcon(id)
                Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888).also {
                    drawable.setBounds(0, 0, 96, 96)
                    drawable.draw(Canvas(it))
                }
            }.getOrNull()
        }
    }
    Box(Modifier.size(40.dp)) { icon?.let { Image(it.asImageBitmap(), null, Modifier.fillMaxSize()) } }
}

private fun details(context: Context, id: String): String = runCatching {
    val info = context.packageManager.getPackageInfo(id, 0)
    val app = info.applicationInfo!!
    val bytes = (listOf(app.sourceDir) + app.splitSourceDirs.orEmpty()).sumOf { java.io.File(it).length() }
    val found = detectTrackers(context, id)
    "$id\nالإصدار: ${info.versionName ?: "-"}\nحجم APK: ${bytes / 1_048_576} MB\nيستهدف API ${app.targetSdkVersion}" +
        if (found.isEmpty()) "" else "\nإعلانات وتتبع: ${found.joinToString("، ")}"
}.getOrDefault(id)

private fun disable(id: String) = Action(
    "تعطيل", listOf("pm", "disable-user", "--user", "0", id), listOf("pm", "enable", "--user", "0", id)
)

private fun actions(app: App): List<Action> {
    val id = app.id
    fun hide(value: Boolean) = listOf("pm", if (value) "hide" else "unhide", "--user", "0", id)
    if (app.state == State.HIDDEN) return listOf(Action("إظهار", hide(false), hide(true)))
    if (app.state == State.REMOVED) return listOf(
        Action("استعادة", listOf("cmd", "package", "install-existing", "--user", "0", id),
            listOf("pm", "uninstall", "-k", "--user", "0", id))
    )
    return buildList {
        if (app.state == State.ENABLED) add(disable(id))
        else add(Action("تفعيل", listOf("pm", "enable", "--user", "0", id),
            listOf("pm", "disable-user", "--user", "0", id)))
        add(Action("إخفاء", hide(true), hide(false),
            "سيختفي التطبيق ولن يعمل حتى تُظهره من هنا."))
        add(Action("إيقاف إجباري", listOf("am", "force-stop", id)))
        val sdk = android.os.Build.VERSION.SDK_INT
        if (sdk >= 28) {
            add(Action("تعليق", listOf("pm", "suspend", "--user", "0", id),
                listOf("pm", "unsuspend", "--user", "0", id)))
            add(Action("رفع التعليق", listOf("pm", "unsuspend", "--user", "0", id),
                listOf("pm", "suspend", "--user", "0", id)))
            add(Action("تقييد العمل في الخلفية", listOf("cmd", "appops", "set", id, "RUN_ANY_IN_BACKGROUND", "ignore"),
                listOf("cmd", "appops", "set", id, "RUN_ANY_IN_BACKGROUND", "allow")))
            add(Action("السماح بالعمل في الخلفية", listOf("cmd", "appops", "set", id, "RUN_ANY_IN_BACKGROUND", "allow"),
                listOf("cmd", "appops", "set", id, "RUN_ANY_IN_BACKGROUND", "ignore")))
        }
        if (sdk >= 33) {
            fun network(on: String) = listOf("cmd", "connectivity", "set-package-networking-enabled", on, id)
            add(Action("حجب الإنترنت", listOf("sh", "-c",
                "cmd connectivity set-chain3-enabled true && cmd connectivity set-package-networking-enabled false $id"),
                network("true")))
            add(Action("السماح بالإنترنت", network("true"), network("false")))
        }
        add(Action("مسح البيانات", listOf("pm", "clear", id),
            warning = "سيُحذف كل ما في التطبيق من حسابات وملفات، ولا يمكن التراجع."))
        if (android.os.Build.VERSION.SDK_INT >= 24 && app.system) add(
            Action("حذف", listOf("pm", "uninstall", "-k", "--user", "0", id),
                listOf("cmd", "package", "install-existing", "--user", "0", id),
                "حذف تطبيق نظام قد يعطّل بعض وظائف الهاتف.")
        )
    }
}

@Composable
fun Apps() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    val protected = remember { protectedPackages(context) }
    var apps by remember { mutableStateOf(emptyList<App>()) }
    var query by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf(Filter.ALL) }
    var selected by remember { mutableStateOf(emptySet<String>()) }
    var message by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var opened by remember { mutableStateOf<App?>(null) }
    var pending by remember { mutableStateOf<Pair<String, List<Pair<App, Action>>>?>(null) }

    var permissionsOf by remember { mutableStateOf<App?>(null) }
    var permissions by remember { mutableStateOf(emptyList<Permission>()) }
    var extracting by rememberSaveable { mutableStateOf("") }
    val save = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("application/octet-stream")
    ) { uri ->
        if (uri != null) scope.launch {
            busy = true
            message = extractApk(context, extracting, uri)
            busy = false
        }
    }

    suspend fun refresh() {
        busy = true
        val loaded = loadApps(context)
        if (loaded == null) message = "تعذّر تحميل القائمة" else apps = loaded
        busy = false
    }
    LaunchedEffect(ready) { if (ready) refresh() }

    fun execute(work: List<Pair<App, Action>>) {
        busy = true
        scope.launch {
            var failed = 0
            var last = ""
            work.forEach { (app, action) ->
                val result = Shell.run(*action.command.toTypedArray())
                val wanted = when (action.command.getOrNull(1)) {
                    "hide" -> "new hidden state: true"
                    "unhide" -> "new hidden state: false"
                    else -> null
                }
                if (!result.succeeded() || (wanted != null && wanted !in result.output)) failed++
                else action.undo?.let {
                    History.add(context, Change("${action.label} ${app.name}", it))
                }
                last = result.output
            }
            if ("SecurityException" in last) last = "الهاتف يمنع هذا الإجراء. " +
                (if (work.any { it.second.label == "تعطيل" }) "جرّب «إخفاء». " else "") + last
            message = if (work.size == 1) last.ifBlank { if (failed == 0) "تم" else "فشل" }
            else "نجح ${work.size - failed}، وفشل $failed"
            selected = emptySet()
            refresh()
        }
    }

    val pick = rememberLauncherForActivityResult(
        ActivityResultContracts.OpenMultipleDocuments()
    ) { uris ->
        if (uris.isNotEmpty()) scope.launch {
            busy = true
            message = "جارٍ التثبيت…"
            val outcome = installApks(context, uris) { message = it }
            refresh()
            message = outcome
        }
    }

    val export = rememberLauncherForActivityResult(
        ActivityResultContracts.CreateDocument("text/plain")
    ) { uri ->
        if (uri != null) scope.launch {
            message = withContext(Dispatchers.IO) {
                runCatching {
                    val ids = apps.filter { it.state != State.ENABLED }.map { it.id }
                    context.contentResolver.openOutputStream(uri)!!.bufferedWriter().use {
                        it.write(ids.joinToString("\n"))
                    }
                    "تم تصدير ${ids.size}"
                }.getOrElse { "فشل التصدير: ${it.message}" }
            }
        }
    }
    val import = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) scope.launch {
            val ids = withContext(Dispatchers.IO) {
                runCatching {
                    context.contentResolver.openInputStream(uri)!!.bufferedReader().use { reader ->
                        reader.readLines().map { it.trim() }.toSet()
                    }
                }.getOrDefault(emptySet())
            }
            // Only installed, enabled and unprotected apps from the file are touched.
            val work = apps.filter { it.id in ids && it.id !in protected && it.state == State.ENABLED &&
                PROTECTED_PREFIXES.none { prefix -> it.id.startsWith(prefix) } }
                .map { it to disable(it.id) }
            if (work.isEmpty()) message = "لا يوجد في الملف ما يمكن تعطيله"
            else pending = "تعطيل ${work.size} تطبيق من الملف؟" to work
        }
    }

    var browsing by remember { mutableStateOf(false) }
    if (browsing) ApkBrowser(
        onDismiss = { browsing = false },
        onPick = { path ->
            browsing = false
            busy = true
            message = "جارٍ التثبيت…"
            scope.launch {
                val outcome = installPath(context, path) { message = it }
                refresh()
                message = outcome
            }
        },
        onSystemPicker = { browsing = false; pick.launch(arrayOf("*/*")) }
    )

    val shown = apps.filter {
        (it.name.contains(query, true) || it.id.contains(query, true)) && when (filter) {
            Filter.ALL -> true
            Filter.BLOATWARE -> it.id in BLOAT
            Filter.USER -> !it.system
            Filter.SYSTEM -> it.system
            Filter.OFF -> it.state != State.ENABLED
        }
    }

    OutlinedTextField(query, { query = it }, Modifier.fillMaxWidth(), label = { Text("بحث") })
    Row(Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Filter.values().forEach {
            FilterChip(filter == it, { filter = it; selected = emptySet() }, { Text(it.label) })
        }
    }
    Row(Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedButton(enabled = ready && !busy, onClick = { browsing = true }) {
            Text("تثبيت APK")
        }
        OutlinedButton(enabled = apps.isNotEmpty() && !busy,
            onClick = { export.launch("disabled-apps.txt") }) { Text("تصدير المعطّلة") }
        OutlinedButton(enabled = ready && apps.isNotEmpty() && !busy,
            onClick = { import.launch(arrayOf("text/*")) }) { Text("استيراد وتعطيل") }
    }
    if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
    Text("${shown.size} تطبيق  $message", style = MaterialTheme.typography.bodySmall)
    if (selected.isNotEmpty()) Button(enabled = ready && !busy, onClick = {
        val work = apps.filter { it.id in selected }.map { it to disable(it.id) }
        pending = "تعطيل ${work.size} تطبيق؟" to work
    }) { Text("تعطيل المحدد (${selected.size})") }

    LazyColumn {
        items(shown, key = { it.id }) { app ->
            val editable = app.id !in protected && PROTECTED_PREFIXES.none { app.id.startsWith(it) }
            Row(Modifier.fillMaxWidth().clickable(enabled = editable) { opened = app }
                .padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                AppIcon(app.id)
                Column(Modifier.weight(1f).padding(horizontal = 8.dp)) {
                    Text(app.name)
                    Text(app.id, style = MaterialTheme.typography.bodySmall)
                    Text(app.state.label + (if (app.system) " · نظام" else "") +
                        (if (editable) "" else " · محمي") + (if (app.id in BLOAT) " · زائد" else ""), style = MaterialTheme.typography.labelSmall)
                }
                if (editable && app.state == State.ENABLED) Checkbox(app.id in selected, { checked ->
                    selected = if (checked) selected + app.id else selected - app.id
                })
            }
            HorizontalDivider()
        }
    }

    opened?.let { app ->
        AlertDialog(
            onDismissRequest = { opened = null },
            title = { Text(app.name) },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    Text(details(context, app.id), style = MaterialTheme.typography.bodySmall)
                    val exempt by produceState<Boolean?>(null, app.id) {
                        val result = Shell.run("dumpsys", "deviceidle", "whitelist")
                        value = if (!result.succeeded()) null
                        else result.output.lines().any { it.split(',').getOrNull(1) == app.id }
                    }
                    exempt?.let { on ->
                        fun command(add: Boolean) =
                            listOf("dumpsys", "deviceidle", "whitelist", (if (add) "+" else "-") + app.id)
                        val label = if (on) "إلغاء استثناء البطارية" else "استثناء من توفير البطارية"
                        TextButton(enabled = !busy, onClick = {
                            opened = null
                            execute(listOf(app to Action(label, command(!on), command(on))))
                        }) { Text(label) }
                    }
                    actions(app).forEach { action ->
                        TextButton(enabled = ready && !busy, onClick = {
                            opened = null
                            if (action.label == "إيقاف إجباري") execute(listOf(app to action))
                            else pending = "${action.label} ${app.name}؟" to listOf(app to action)
                        }) { Text(action.label) }
                    }
                    if (app.state != State.REMOVED && app.state != State.HIDDEN) {
                        TextButton(enabled = ready, onClick = {
                            opened = null
                            permissions = runtimePermissions(context, app.id)
                            permissionsOf = app
                        }) { Text("الأذونات") }
                        TextButton({
                            opened = null
                            extracting = app.id
                            save.launch(apkFileName(context, app.id))
                        }) { Text("استخراج APK") }
                    }
                    context.packageManager.getLaunchIntentForPackage(app.id)?.let { intent ->
                        TextButton({ opened = null; context.startActivity(intent) }) { Text("فتح") }
                    }
                }
            },
            confirmButton = { TextButton({ opened = null }) { Text("إغلاق") } }
        )
    }

    permissionsOf?.let { app ->
        AlertDialog(
            onDismissRequest = { permissionsOf = null },
            title = { Text("أذونات ${app.name}") },
            text = {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    if (permissions.isEmpty()) Text("لا توجد أذونات يمكن تغييرها")
                    else Text(message, style = MaterialTheme.typography.bodySmall)
                    permissions.forEach { permission ->
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(permission.label)
                                Text(permission.id.substringAfterLast('.'),
                                    style = MaterialTheme.typography.labelSmall)
                            }
                            Switch(permission.granted, enabled = ready && !busy, onCheckedChange = { grant ->
                                busy = true
                                scope.launch {
                                    val verb = if (grant) "grant" else "revoke"
                                    val reverse = if (grant) "revoke" else "grant"
                                    val result = Shell.run("pm", verb, app.id, permission.id)
                                    if (result.succeeded()) History.add(context, Change(
                                        "${if (grant) "منح" else "سحب"} ${permission.label}: ${app.name}",
                                        listOf("pm", reverse, app.id, permission.id)
                                    ))
                                    message = if (result.succeeded()) "تم" else "فشل: ${result.output.take(200)}"
                                    permissions = runtimePermissions(context, app.id)
                                    busy = false
                                }
                            })
                        }
                    }
                }
            },
            confirmButton = { TextButton({ permissionsOf = null }) { Text("إغلاق") } }
        )
    }

    pending?.let { (title, work) ->
        AlertDialog(
            onDismissRequest = { pending = null },
            title = { Text(title) },
            text = {
                Text(work.firstNotNullOfOrNull { it.second.warning }
                    ?: "قد تتأثر بعض وظائف الهاتف. يمكن التراجع من تبويب السجل.")
            },
            confirmButton = { TextButton({ pending = null; execute(work) }) { Text("تأكيد") } },
            dismissButton = { TextButton({ pending = null }) { Text("إلغاء") } }
        )
    }
}
