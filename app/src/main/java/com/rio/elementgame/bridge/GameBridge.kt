package com.rio.elementgame.bridge

import android.app.ActivityManager
import android.content.Context
import android.webkit.JavascriptInterface
import com.rio.elementgame.network.NetworkTransport
import com.rio.elementgame.network.SessionRole
import com.rio.elementgame.network.TransportListener
import com.rio.elementgame.storage.GameStateStore

/**
 * Exposes persistent native storage, hardware tier detection, and future network transport hooks
 * to window.AndroidBridge inside the offline WebView.
 */
class GameBridge(
    private val context: Context,
    private val store: GameStateStore,
    private val transport: NetworkTransport,
    private val dispatchJsEvent: (String) -> Unit
) {

    @JavascriptInterface
    fun getState(key: String): String {
        return store.read(key, "")
    }

    @JavascriptInterface
    fun setState(key: String, value: String) {
        store.write(key, value)
    }

    @JavascriptInterface
    fun getRecommendedGraphicsTier(): String {
        val am = context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager
        val isLowRam = am?.isLowRamDevice == true
        return if (isLowRam) "low" else "medium"
    }

    @JavascriptInterface
    fun getSessionMode(): String {
        return transport.role.name.lowercase()
    }

    @JavascriptInterface
    fun sendNetworkPacket(payloadJson: String) {
        transport.sendPacket(payloadJson)
    }

    @JavascriptInterface
    fun initOfflineSession() {
        transport.startHost(object : TransportListener {
            override fun onRoleChanged(role: SessionRole) {
                dispatchJsEvent("window.KinesisNetwork?.onNativeRole('${role.name.lowercase()}');")
            }

            override fun onPacketReceived(payloadJson: String) {
                val escaped = payloadJson.replace("\\", "\\\\").replace("'", "\\'")
                dispatchJsEvent("window.KinesisNetwork?.onNativePacket('$escaped');")
            }
        })
    }
}

================================================================================
