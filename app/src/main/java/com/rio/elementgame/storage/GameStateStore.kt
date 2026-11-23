package com.rio.elementgame.storage

import android.content.Context
import android.content.SharedPreferences

/**
 * Lightweight native SharedPreferences persistence backing WebView state
 * (graphics quality tier, selected element, arcade progress, and match snapshot JSON).
 */
class GameStateStore(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun read(key: String, defaultValue: String = ""): String {
        return prefs.getString(key, defaultValue) ?: defaultValue
    }

    fun write(key: String, value: String) {
        prefs.edit().putString(key, value).apply()
    }

    fun remove(key: String) {
        prefs.edit().remove(key).apply()
    }

    companion object {
        private const val PREFS_NAME = "kinesis_arena_state"
    }
}

================================================================================
