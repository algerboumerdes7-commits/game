package com.example.adbtool

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val light = lightColorScheme(
    primary = Color(0xFF00696B), onPrimary = Color.White,
    primaryContainer = Color(0xFF9CF1F2), onPrimaryContainer = Color(0xFF002021),
    secondaryContainer = Color(0xFFCCE8E8), onSecondaryContainer = Color(0xFF051F20)
)
private val dark = darkColorScheme(
    primary = Color(0xFF80D4D6), onPrimary = Color(0xFF003738),
    primaryContainer = Color(0xFF004F51), onPrimaryContainer = Color(0xFF9CF1F2),
    secondaryContainer = Color(0xFF324B4C), onSecondaryContainer = Color(0xFFCCE8E8)
)

@Composable
fun AppTheme(content: @Composable () -> Unit) =
    MaterialTheme(colorScheme = if (isSystemInDarkTheme()) dark else light, content = content)
