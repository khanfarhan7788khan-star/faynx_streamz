package me.faynx.streamx

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.ui.graphics.Color
import me.faynx.streamx.ui.FaynxApp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Color(0xFFE50914),
                    secondary = Color(0xFFFF6B35),
                    background = Color(0xFF080808),
                    surface = Color(0xFF141414),
                    onPrimary = Color.White,
                    onBackground = Color(0xFFF5F5F5),
                    onSurface = Color(0xFFF5F5F5),
                ),
            ) {
                FaynxApp()
            }
        }
    }
}
