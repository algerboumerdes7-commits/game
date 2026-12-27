package com.example.adbtool

import android.content.Context
import android.net.Uri
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import java.io.File

private data class Node(val path: String, val folder: Boolean, val label: String)

// The top level: internal storage and any SD card or USB drive.
private const val ROOT = ""

private suspend fun list(folder: String): List<Node>? {
    if (folder == ROOT) {
        val cards = Shell.run("ls", "/storage").output.lines().map { it.trim() }
            .filter { it.isNotEmpty() && it != "emulated" && it != "self" }
        return listOf(Node("/sdcard", true, "التخزين الداخلي")) +
            cards.map { Node("/storage/$it", true, "بطاقة أو قرص: $it") }
    }
    val result = Shell.script(
        "cd ${quote(folder)} || exit 1; for f in *; do if [ -d \"\$f\" ]; then echo \"D \$f\"; " +
            "else case \"\$f\" in *.[aA][pP][kK]|*.[aA][pP][kK][sS]) echo \"F \$f\";; esac; fi; done"
    )
    if (!result.succeeded() && result.code != 0) return null
    return result.output.lines().filter { it.startsWith("D ") || it.startsWith("F ") }
        .map { Node("$folder/${it.drop(2)}", it.startsWith("D "), it.drop(2)) }
        .sortedWith(compareBy<Node>({ !it.folder }, { it.label.lowercase() }))
}

private suspend fun findAll(): List<Node> = Shell.script(
    "find /sdcard/ /storage/????-???? -type f \\( -name '*.[aA][pP][kK]' -o -name '*.[aA][pP][kK][sS]' \\) 2>/dev/null",
    90_000
).output.lines().filter { it.startsWith("/") }
    .map { Node(it, false, it.substringAfterLast('/') + "\n" + it.substringBeforeLast('/')) }
    .sortedBy { it.label.lowercase() }

/** Lets the shell user copy the file where the app can read it, then installs it. */
suspend fun installPath(context: Context, path: String, stageChanged: (String) -> Unit): String {
    stageChanged("نسخ الملف من الهاتف…")
    val folder = File(context.externalCacheDir ?: return "لا يوجد تخزين متاح", "picked")
    val copy = File(folder, if (path.lowercase().endsWith(".apks")) "picked.apks" else "picked.apk")
    val result = Shell.script(
        "rm -rf ${quote(folder.path)}; mkdir -p ${quote(folder.path)} && cp ${quote(path)} ${quote(copy.path)}",
        300_000
    )
    return try {
        if (!result.succeeded()) "تعذّرت قراءة الملف: ${result.output.takeLast(200)}"
        else installApks(context, listOf(Uri.fromFile(copy)), stageChanged)
    } finally {
        folder.deleteRecursively()
    }
}

@Composable
fun ApkBrowser(onDismiss: () -> Unit, onPick: (String) -> Unit, onSystemPicker: () -> Unit) {
    var folder by remember { mutableStateOf(ROOT) }
    var search by remember { mutableStateOf(false) }
    var nodes by remember { mutableStateOf<List<Node>?>(null) }
    var failed by remember { mutableStateOf(false) }
    var chosen by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(folder, search) {
        nodes = null
        failed = false
        val result = if (search) findAll() else list(folder)
        failed = result == null
        nodes = result.orEmpty()
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("اختر ملف APK") },
        text = {
            Column(Modifier.height(420.dp)) {
                Row {
                    TextButton(enabled = folder != ROOT || search, onClick = {
                        if (search) search = false
                        else folder = if (folder == "/sdcard" || folder.count { it == '/' } <= 2) ROOT
                        else folder.substringBeforeLast('/')
                    }) { Text("رجوع") }
                    TextButton(enabled = !search, onClick = { search = true }) { Text("كل ملفات APK") }
                }
                Text(if (search) "نتائج البحث" else folder, style = MaterialTheme.typography.labelSmall)
                val shown = nodes
                if (shown == null) LinearProgressIndicator(Modifier.fillMaxWidth())
                else if (failed) Text("تعذّر فتح المجلد")
                else if (shown.isEmpty()) Text("لا توجد مجلدات أو ملفات APK هنا")
                LazyColumn {
                    items(shown.orEmpty(), key = { it.path }) { node ->
                        Text((if (node.folder) "📁 " else "📦 ") + node.label,
                            Modifier.fillMaxWidth().clickable {
                                if (node.folder) folder = node.path else chosen = node.path
                            }.padding(vertical = 10.dp))
                        HorizontalDivider()
                    }
                }
            }
        },
        confirmButton = { TextButton(onDismiss) { Text("إغلاق") } },
        dismissButton = { TextButton(onSystemPicker) { Text("منتقي النظام") } }
    )

    chosen?.let { path ->
        AlertDialog(
            onDismissRequest = { chosen = null },
            title = { Text("تثبيت ${path.substringAfterLast('/')}؟") },
            text = { Text("ثبّت فقط الملفات التي تثق بمصدرها.") },
            confirmButton = { TextButton({ chosen = null; onPick(path) }) { Text("تثبيت") } },
            dismissButton = { TextButton({ chosen = null }) { Text("إلغاء") } }
        )
    }
}
