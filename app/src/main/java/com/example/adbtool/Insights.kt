package com.example.adbtool

import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.text.format.DateFormat
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

@Composable
fun Chips(titles: List<String>, selected: Int, onSelect: (Int) -> Unit) {
    Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        titles.forEachIndexed { i, title -> FilterChip(selected == i, { onSelect(i) }, { Text(title) }) }
    }
}

@Composable
fun Insights() {
    var page by remember { mutableIntStateOf(0) }
    Chips(listOf("الجهاز", "الخصوصية", "غير المستعملة"), page) { page = it }
    when (page) {
        0 -> DeviceInfo()
        1 -> Privacy()
        else -> Unused()
    }
}

private val DENSITY = Regex("(Physical|Override) density:\\s*(\\d+)")

@Composable
private fun DeviceInfo() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var info by remember { mutableStateOf("") }
    var reload by remember { mutableIntStateOf(0) }

    LaunchedEffect(ready, reload) {
        if (!ready) return@LaunchedEffect
        val battery = Shell.run("dumpsys", "battery").output.lines().map { it.trim() }
        fun value(key: String) = battery.firstOrNull { it.startsWith("$key:") }?.substringAfter(':')?.trim()
        val memory = Shell.run("cat", "/proc/meminfo").output.lines()
        fun mb(key: String) = memory.firstOrNull { it.startsWith("$key:") }
            ?.filter { it.isDigit() }?.toLongOrNull()?.div(1024)
        val storage = Shell.run("df", "/data").output
        val processes = Shell.run("dumpsys", "meminfo").output
            .substringAfter("Total PSS by process:", "").lines().drop(1).take(8).joinToString("\n") { it.trim() }
        info = "البطارية: ${value("level") ?: "-"}%  ·  الحرارة: ${value("temperature")?.toIntOrNull()?.div(10.0) ?: "-"}°\n" +
            "الذاكرة المتاحة: ${mb("MemAvailable") ?: mb("MemFree") ?: "-"} من ${mb("MemTotal") ?: "-"} MB\n\n" +
            "التخزين:\n$storage\n\nأكثر العمليات استهلاكًا للذاكرة:\n$processes"
    }

    fun density(percent: Int) {
        scope.launch {
            val current = Shell.run("wm", "density")
            val values = DENSITY.findAll(current.output).associate { it.groupValues[1] to it.groupValues[2] }
            val physical = values["Physical"]?.toIntOrNull() ?: return@launch
            val command = if (percent == 100) arrayOf("wm", "density", "reset")
            else arrayOf("wm", "density", (physical * percent / 100).toString())
            if (Shell.run(*command).succeeded()) History.add(
                context, Change("كثافة الشاشة $percent%", listOf("wm", "density", values["Override"] ?: "reset"))
            )
        }
    }

    LazyColumn {
        item {
            Text("كثافة الشاشة (حجم العناصر)")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(85, 100, 115).forEach { OutlinedButton({ density(it) }, enabled = ready) { Text("$it%") } }
            }
            TextButton({ reload++ }, enabled = ready) { Text("تحديث") }
            Text(if (ready) info else "اتصل أولًا", style = MaterialTheme.typography.bodySmall)
        }
    }
}

private val groups = listOf(
    "الكاميرا" to setOf("CAMERA"), "الميكروفون" to setOf("RECORD_AUDIO"),
    "الموقع" to setOf("ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION"),
    "جهات الاتصال" to setOf("READ_CONTACTS", "WRITE_CONTACTS", "GET_ACCOUNTS"),
    "الرسائل" to setOf("READ_SMS", "SEND_SMS", "RECEIVE_SMS"),
    "الهاتف والمكالمات" to setOf("READ_PHONE_STATE", "CALL_PHONE", "READ_CALL_LOG", "WRITE_CALL_LOG")
)

private data class Holder(val id: String, val name: String, val permissions: List<Permission>)

/** Apps the user can open that currently hold a permission of each group. */
private fun holders(context: Context): List<Pair<String, List<Holder>>> {
    val pm = context.packageManager
    val apps = pm.getInstalledApplications(0)
        .filter { it.packageName != context.packageName && pm.getLaunchIntentForPackage(it.packageName) != null }
        .map { app ->
            Holder(app.packageName, app.loadLabel(pm).toString(),
                runtimePermissions(context, app.packageName).filter { it.granted })
        }
    return groups.map { (title, names) ->
        title to apps.mapNotNull { holder ->
            val held = holder.permissions.filter { it.id.substringAfterLast('.') in names }
            if (held.isEmpty()) null else holder.copy(permissions = held)
        }.sortedBy { it.name.lowercase() }
    }
}

@Composable
private fun Privacy() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var data by remember { mutableStateOf<List<Pair<String, List<Holder>>>?>(null) }
    var group by remember { mutableIntStateOf(0) }
    var reload by remember { mutableIntStateOf(0) }

    LaunchedEffect(reload) { data = withContext(Dispatchers.IO) { holders(context) } }
    val loaded = data ?: return LinearProgressIndicator(Modifier.fillMaxWidth())

    Chips(loaded.map { "${it.first} (${it.second.size})" }, group) { group = it }
    LazyColumn {
        items(loaded[group].second, key = { it.id }) { holder ->
            Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(holder.name, Modifier.weight(1f))
                TextButton(enabled = ready, onClick = {
                    scope.launch {
                        holder.permissions.forEach {
                            if (Shell.run("pm", "revoke", holder.id, it.id).succeeded()) History.add(
                                context, Change("سحب ${it.label}: ${holder.name}", listOf("pm", "grant", holder.id, it.id))
                            )
                        }
                        reload++
                    }
                }) { Text("سحب") }
            }
            HorizontalDivider()
        }
    }
}

private fun unused(context: Context): List<String>? {
    val stats = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    val now = System.currentTimeMillis()
    val month = 30L * 86_400_000L
    val list = stats.queryUsageStats(UsageStatsManager.INTERVAL_BEST, now - month, now)
    if (list.isNullOrEmpty()) return null
    val used = list.filter { it.lastTimeUsed >= now - month }.map { it.packageName }.toSet()
    val pm = context.packageManager
    return pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)
        .map { it.activityInfo.packageName }.distinct()
        .filter { id ->
            // Freshly installed apps have had no chance to be used yet.
            id !in used && id != context.packageName &&
                now - pm.getPackageInfo(id, 0).firstInstallTime > month
        }
        .map { pm.getApplicationInfo(it, PackageManager.GET_META_DATA).loadLabel(pm).toString() + "\n" + it }
        .sortedBy { it.lowercase() }
}

@Composable
private fun Unused() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var apps by remember { mutableStateOf<List<String>?>(null) }
    var reload by remember { mutableIntStateOf(0) }

    LaunchedEffect(reload) { apps = withContext(Dispatchers.IO) { runCatching { unused(context) }.getOrNull() } }
    val list = apps
    if (list == null) {
        Text("يلزم السماح للتطبيق بقراءة إحصاءات الاستعمال")
        Button(enabled = ready, onClick = {
            scope.launch {
                Shell.run("appops", "set", context.packageName, "GET_USAGE_STATS", "allow")
                reload++
            }
        }) { Text("سماح") }
        return
    }
    Text("${list.size} تطبيق لم يُستعمل خلال 30 يومًا، حسب ما يسجله الهاتف")
    LazyColumn {
        items(list) {
            Text(it, Modifier.padding(vertical = 6.dp))
            HorizontalDivider()
        }
    }
}

@Composable
fun AuditList() {
    var entries by remember { mutableStateOf(Audit.load()) }
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        TextButton({ entries = Audit.load() }) { Text("تحديث") }
        TextButton({ Audit.clear(); entries = emptyList() }) { Text("مسح السجل") }
    }
    LazyColumn {
        items(entries.asReversed()) {
            Column(Modifier.padding(vertical = 6.dp)) {
                Text(it.command, style = MaterialTheme.typography.bodySmall)
                Text("${it.source} · ${DateFormat.format("MM-dd HH:mm", it.time)} · رمز ${it.code}",
                    style = MaterialTheme.typography.labelSmall)
            }
            HorizontalDivider()
        }
    }
}
