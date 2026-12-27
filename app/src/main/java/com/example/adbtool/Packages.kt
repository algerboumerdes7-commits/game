package com.example.adbtool

import android.content.Context
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.content.pm.PermissionInfo
import android.net.Uri
import android.provider.OpenableColumns
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.util.zip.ZipEntry
import java.util.zip.ZipInputStream
import java.util.zip.ZipOutputStream

data class Permission(val id: String, val label: String, val granted: Boolean)

/** Runtime ("dangerous") permissions, the only ones pm can grant and revoke. */
@Suppress("DEPRECATION")
fun runtimePermissions(context: Context, packageName: String): List<Permission> = runCatching {
    val pm = context.packageManager
    val info = pm.getPackageInfo(packageName, PackageManager.GET_PERMISSIONS)
    val flags = info.requestedPermissionsFlags ?: return emptyList()
    info.requestedPermissions.orEmpty().mapIndexedNotNull { i, id ->
        val permission = runCatching { pm.getPermissionInfo(id, 0) }.getOrNull()
        if (permission == null ||
            permission.protectionLevel and PermissionInfo.PROTECTION_MASK_BASE != PermissionInfo.PROTECTION_DANGEROUS
        ) null
        else Permission(id, permission.loadLabel(pm).toString(),
            flags[i] and PackageInfo.REQUESTED_PERMISSION_GRANTED != 0)
    }
}.getOrDefault(emptyList())

private fun apkFiles(context: Context, packageName: String): List<File> {
    val info = context.packageManager.getApplicationInfo(packageName, 0)
    return (listOf(info.sourceDir) + info.splitSourceDirs.orEmpty()).map { File(it) }
}

fun apkFileName(context: Context, packageName: String): String =
    packageName + if (apkFiles(context, packageName).size > 1) ".apks" else ".apk"

/** Writes a single APK as is, and a split APK set as a zip (.apks). */
suspend fun extractApk(context: Context, packageName: String, target: Uri): String =
    withContext(Dispatchers.IO) {
        runCatching {
            val files = apkFiles(context, packageName)
            context.contentResolver.openOutputStream(target)!!.use { out ->
                if (files.size == 1) files[0].inputStream().use { it.copyTo(out) }
                else ZipOutputStream(out).use { zip ->
                    files.forEach { file ->
                        zip.putNextEntry(ZipEntry(file.name))
                        file.inputStream().use { it.copyTo(zip) }
                        zip.closeEntry()
                    }
                }
            }
            "تم الاستخراج"
        }.getOrElse { "فشل الاستخراج: ${it.message}" }
    }

internal fun quote(value: String) = "'" + value.replace("'", "'\\''") + "'"

/** Installs one APK, several split APKs, or a .apks/.zip archive of splits. */
suspend fun installApks(
    context: Context, sources: List<Uri>, stageChanged: (String) -> Unit = {}
): String = withContext(Dispatchers.IO) {
    // The shell user can read the app's external folder, but not its private one.
    val folder = File(context.externalCacheDir ?: return@withContext "لا يوجد تخزين متاح", "install")
    try {
        folder.deleteRecursively()
        folder.mkdirs()
        var count = 0
        stageChanged("1/3 قراءة الملف…")
        fun next() = File(folder, "${count++}.apk")
        sources.forEach { uri ->
            val name = context.contentResolver.query(uri, null, null, null, null)?.use {
                val column = it.getColumnIndex(OpenableColumns.DISPLAY_NAME)
                if (column >= 0 && it.moveToFirst()) it.getString(column) else null
            }.orEmpty().ifEmpty { uri.lastPathSegment.orEmpty() }.lowercase()
            context.contentResolver.openInputStream(uri)!!.use { input ->
                if (name.endsWith(".apks") || name.endsWith(".zip")) {
                    val zip = ZipInputStream(input)
                    generateSequence { zip.nextEntry }.filter { it.name.endsWith(".apk") }.forEach { _ ->
                        next().outputStream().use { zip.copyTo(it) }
                    }
                } else next().outputStream().use { input.copyTo(it) }
            }
        }
        val files = folder.listFiles().orEmpty()
        if (files.isEmpty()) return@withContext "لا توجد ملفات APK"

        // The package manager cannot read shared storage, so stage in /data/local/tmp.
        val stage = "/data/local/tmp/adbtool"
        val copies = files.joinToString(" && ") { "cp ${quote(it.path)} $stage/${it.name}" }
        val install = if (files.size == 1) "pm install -r $stage/${files[0].name}"
        else "S=\$(pm install-create -r | sed 's/.*\\[\\(.*\\)\\].*/\\1/') && " +
            files.joinToString(" && ") {
                "pm install-write -S ${it.length()} \$S ${it.name} $stage/${it.name}"
            } + " && pm install-commit \$S"
        stageChanged("2/3 نسخ الملف…")
        val staged = Shell.script("rm -rf $stage; mkdir -p $stage && $copies", 180_000)
        if (!staged.succeeded()) return@withContext "تعذّر النسخ: ${staged.output.takeLast(300)}"
        stageChanged("3/3 التثبيت… انظر إلى الشاشة فقد يطلب الهاتف موافقتك (المهلة 3 دقائق)")
        val result = Shell.script("$install; R=\$?; rm -rf $stage; (exit \$R)", 180_000)
        if (result.output.contains("Success") && result.succeeded()) "تم التثبيت"
        else "فشل التثبيت: ${result.output.takeLast(300)}"
    } catch (e: Exception) {
        "فشل التثبيت: ${e.message}"
    } finally {
        folder.deleteRecursively()
    }
}
