package com.example.adbtool

import android.content.Context
import android.content.pm.PackageManager

/** Preinstalled packages that can usually be removed safely. */
val BLOAT = setOf(
    "com.facebook.appmanager", "com.facebook.services", "com.facebook.system",
    "com.samsung.android.bixby.wakeup", "com.samsung.android.bixby.agent",
    "com.samsung.android.game.gamehome", "com.samsung.android.app.tips",
    "com.samsung.android.kidsinstaller", "com.samsung.android.stickercenter",
    "com.miui.analytics", "com.miui.msa.global", "com.miui.bugreport",
    "com.xiaomi.mipicks", "com.miui.hybrid", "com.huawei.hwid.tools",
    "com.heytap.market", "com.coloros.gamespace",
    "com.netflix.partner.activation", "com.amazon.appmanager"
)

/** Families of packages the phone needs. */
val PROTECTED_PREFIXES = listOf(
    "com.android.providers.", "com.android.server.", "com.android.inputmethod",
    "com.google.android.inputmethod", "com.google.android.gsf", "com.android.vending",
    "com.android.permissioncontroller"
)

private val trackers = listOf(
    "com.google.android.gms.ads" to "Google AdMob", "com.google.android.gms.measurement" to "Firebase Analytics",
    "com.google.firebase.analytics" to "Firebase Analytics", "com.google.android.gms.analytics" to "Google Analytics",
    "com.facebook.ads" to "Facebook Ads", "com.flurry" to "Flurry", "com.appsflyer" to "AppsFlyer",
    "com.adjust.sdk" to "Adjust", "com.mixpanel" to "Mixpanel", "com.amplitude" to "Amplitude",
    "com.unity3d.ads" to "Unity Ads", "com.applovin" to "AppLovin", "com.ironsource" to "ironSource",
    "com.inmobi" to "InMobi", "com.startapp" to "StartApp", "com.onesignal" to "OneSignal"
)

/** Ad and analytics libraries, recognised by the app's component names (a partial list). */
@Suppress("DEPRECATION")
fun detectTrackers(context: Context, id: String): List<String> = runCatching {
    val info = context.packageManager.getPackageInfo(
        id, PackageManager.GET_ACTIVITIES or PackageManager.GET_SERVICES or
            PackageManager.GET_RECEIVERS or PackageManager.GET_PROVIDERS
    )
    val names = listOfNotNull(info.activities, info.services, info.receivers, info.providers)
        .flatMap { group -> group.map { it.name } }
    trackers.filter { (prefix, _) -> names.any { it.startsWith(prefix) } }.map { it.second }.distinct()
}.getOrDefault(emptyList())
