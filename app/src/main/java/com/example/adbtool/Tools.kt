package com.example.adbtool

import android.content.Context
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch

private val presets = listOf(
    "البطارية" to "dumpsys battery",
    "الذاكرة" to "cat /proc/meminfo",
    "التخزين" to "df /data",
    "إصدار أندرويد" to "getprop ro.build.version.release",
    "الشاشة" to "wm size; wm density",
    "آخر السجلات" to "logcat -d -t 200"
)

@Composable
fun Console() {
    val scope = rememberCoroutineScope()
    var command by remember { mutableStateOf("") }
    var output by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val prefs = remember { context.getSharedPreferences("commands", Context.MODE_PRIVATE) }
    var saved by remember { mutableStateOf(prefs.getStringSet("saved", null).orEmpty().toSet()) }
    fun store(commands: Set<String>) {
        saved = commands
        prefs.edit().putStringSet("saved", commands).apply()
    }

    OutlinedTextField(command, { command = it }, Modifier.fillMaxWidth(),
        label = { Text("أمر shell (بدون adb shell)") })
    Row(Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        presets.forEach { (name, value) -> AssistChip({ command = value }, { Text(name) }) }
    }
    if (saved.isNotEmpty()) Row(Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        saved.sorted().forEach { SuggestionChip({ command = it }, { Text(it.take(30)) }) }
    }
    if (command.isNotBlank()) TextButton({
        store(if (command in saved) saved - command else saved + command)
    }) { Text(if (command in saved) "إزالة من المحفوظة" else "حفظ الأمر") }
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

private class Tweak(
    val title: String, val namespace: String, val keys: List<String>,
    val fallback: String, val options: List<Pair<String, String>>
)

private val tweaks = listOf(
    Tweak("سرعة الحركات", "global",
        listOf("window_animation_scale", "transition_animation_scale", "animator_duration_scale"),
        "1", listOf("بلا" to "0", "0.5x" to "0.5", "1x" to "1")),
    Tweak("حجم الخط", "system", listOf("font_scale"), "1.0",
        listOf("صغير" to "0.85", "عادي" to "1.0", "كبير" to "1.15")),
    Tweak("مهلة إطفاء الشاشة", "system", listOf("screen_off_timeout"), "60000",
        listOf("30 ثا" to "30000", "دقيقتان" to "120000", "10 دقائق" to "600000")),
    Tweak("إبقاء الشاشة مضاءة أثناء الشحن", "global", listOf("stay_on_while_plugged_in"), "0",
        listOf("إيقاف" to "0", "تشغيل" to "7")),
    Tweak("إظهار اللمسات", "system", listOf("show_touches"), "0",
        listOf("إيقاف" to "0", "تشغيل" to "1"))
)

@Composable
fun Tweaks() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val ready by Shell.ready.collectAsState()
    var message by remember { mutableStateOf("") }

    Column(Modifier.verticalScroll(rememberScrollState())) {
        AccessSection()
        Text(message)
        tweaks.forEach { tweak ->
            Text(tweak.title, Modifier.padding(top = 12.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                tweak.options.forEach { (label, value) ->
                    OutlinedButton(enabled = ready, onClick = {
                        scope.launch {
                            var ok = true
                            tweak.keys.forEach { key ->
                                val old = Shell.run("settings", "get", tweak.namespace, key)
                                val result = Shell.run("settings", "put", tweak.namespace, key, value)
                                if (old.succeeded() && result.succeeded()) {
                                    // "null" means never set.
                                    val previous = old.output.takeUnless { it == "null" } ?: tweak.fallback
                                    History.add(context, Change("${tweak.title}: $label",
                                        listOf("settings", "put", tweak.namespace, key, previous)))
                                } else ok = false
                            }
                            message = if (ok) "تم: ${tweak.title} ($label)" else "فشل التغيير"
                        }
                    }) { Text(label) }
                }
            }
        }
    }
}
