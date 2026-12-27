package com.example.adbtool

import android.content.Context
import android.os.SystemClock
import android.util.Base64
import java.security.MessageDigest
import java.security.SecureRandom
import javax.crypto.SecretKeyFactory
import javax.crypto.spec.PBEKeySpec

/** Who may use the ADB service: the switch, the password, and per-app decisions. */
object Access {
    const val MIN_PASSWORD = 8
    private const val MAX_FAILURES = 5
    private const val LOCK_MS = 10 * 60_000L
    private val failures = HashMap<Int, Pair<Int, Long>>()

    private fun prefs(context: Context) = context.getSharedPreferences("access", Context.MODE_PRIVATE)

    fun enabled(context: Context) = prefs(context).getBoolean("enabled", false)
    fun setEnabled(context: Context, value: Boolean) =
        prefs(context).edit().putBoolean("enabled", value).apply()

    fun hasPassword(context: Context) = prefs(context).contains("hash")

    private fun hash(password: String, salt: ByteArray): ByteArray =
        SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1")
            .generateSecret(PBEKeySpec(password.toCharArray(), salt, 50_000, 160)).encoded

    /** An empty password removes it, so every app has to be approved. */
    fun setPassword(context: Context, password: String) {
        val edit = prefs(context).edit()
        if (password.isEmpty()) edit.remove("hash").remove("salt")
        else {
            val salt = ByteArray(16).also { SecureRandom().nextBytes(it) }
            edit.putString("salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                .putString("hash", Base64.encodeToString(hash(password, salt), Base64.NO_WRAP))
        }
        edit.apply()
    }

    /** Checks the password, locking an app out after repeated wrong attempts. */
    @Synchronized
    fun checkPassword(context: Context, uid: Int, password: String): Boolean {
        val (count, since) = failures[uid] ?: (0 to 0L)
        val now = SystemClock.elapsedRealtime()
        if (count >= MAX_FAILURES && now - since < LOCK_MS) return false
        val stored = prefs(context).getString("hash", null) ?: return false
        val salt = Base64.decode(prefs(context).getString("salt", ""), Base64.NO_WRAP)
        val ok = MessageDigest.isEqual(hash(password, salt), Base64.decode(stored, Base64.NO_WRAP))
        if (ok) failures.remove(uid)
        else failures[uid] = (if (count >= MAX_FAILURES) 1 else count + 1) to now
        return ok
    }

    /**
     * Identifies an app by package name and signing certificate, so a different
     * app later installed under the same name does not inherit the approval.
     */
    @Suppress("DEPRECATION")
    fun identity(context: Context, uid: Int): String? = runCatching {
        val pm = context.packageManager
        pm.getPackagesForUid(uid)!!.sorted().joinToString(",") { name ->
            val signature = pm.getPackageInfo(name, android.content.pm.PackageManager.GET_SIGNATURES)
                .signatures!![0].toByteArray()
            val digest = MessageDigest.getInstance("SHA-256").digest(signature)
            "$name:" + Base64.encodeToString(digest, Base64.NO_WRAP)
        }
    }.getOrNull()

    /** true = allowed, false = refused, null = not asked yet. */
    fun decision(context: Context, identity: String): Boolean? {
        val all = prefs(context)
        return when {
            identity in all.getStringSet("allowed", emptySet()).orEmpty() -> true
            identity in all.getStringSet("denied", emptySet()).orEmpty() -> false
            else -> null
        }
    }

    fun decide(context: Context, identity: String, allow: Boolean?) {
        val all = prefs(context)
        val allowed = all.getStringSet("allowed", emptySet()).orEmpty() - identity
        val denied = all.getStringSet("denied", emptySet()).orEmpty() - identity
        all.edit()
            .putStringSet("allowed", if (allow == true) allowed + identity else allowed)
            .putStringSet("denied", if (allow == false) denied + identity else denied)
            .apply()
    }

    fun decisions(context: Context): List<Pair<String, Boolean>> =
        prefs(context).getStringSet("allowed", emptySet()).orEmpty().map { it to true } +
            prefs(context).getStringSet("denied", emptySet()).orEmpty().map { it to false }

    fun names(identity: String) = identity.split(",").joinToString("، ") { it.substringBefore(':') }
}
