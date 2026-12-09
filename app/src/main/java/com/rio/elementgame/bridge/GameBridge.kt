package com.rio.elementgame.bridge

import android.app.ActivityManager
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.webkit.JavascriptInterface
import com.rio.elementgame.network.NetworkTransport
import com.rio.elementgame.network.SessionRole
import com.rio.elementgame.network.TcpTransport
import com.rio.elementgame.network.TransportListener
import com.rio.elementgame.storage.GameStateStore

class GameBridge(
    private val context: Context,
    private val store: GameStateStore,
    private val transport: NetworkTransport,
    private val dispatchJsEvent: (String) -> Unit
) {
    private val main = Handler(Looper.getMainLooper())
    private val tcp = TcpTransport()

    private fun js(s: String): String = s.replace("\\", "\\\\").replace("'", "\\'")

    private fun run(code: String) {
        main.post { dispatchJsEvent(code) }
    }

    private val tcpListener = object : TransportListener {
        override fun onRoleChanged(role: SessionRole) {
            val r = js(role.name.lowercase())
            run("window.KinesisNetwork?.onNativeRole('" + r + "');window.dispatchEvent(new CustomEvent('kinesis:net-role',{detail:'" + r + "'}));")
        }

        override fun onPacketReceived(payloadJson: String) {
            run("window.KinesisNetwork?.onNativePacket('" + js(payloadJson) + "');")
        }
    }

    init {
        tcp.onStatus = { text ->
            run("window.dispatchEvent(new CustomEvent('kinesis:net-status',{detail:'" + js(text) + "'}));")
        }
    }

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
        val mi = ActivityManager.MemoryInfo()
        am?.getMemoryInfo(mi)
        val gb = mi.totalMem / 1073741824.0
        val isLowRam = am?.isLowRamDevice == true || gb < 4.5
        return if (isLowRam) "low" else "medium"
    }

    @JavascriptInterface
    fun getSessionMode(): String {
        return if (tcp.role != SessionRole.OFFLINE_SOLO) tcp.role.name.lowercase() else transport.role.name.lowercase()
    }

    @JavascriptInterface
    fun sendNetworkPacket(payloadJson: String) {
        if (tcp.role != SessionRole.OFFLINE_SOLO) tcp.sendPacket(payloadJson) else transport.sendPacket(payloadJson)
    }

    @JavascriptInterface
    fun initOfflineSession() {
        transport.startHost(object : TransportListener {
            override fun onRoleChanged(role: SessionRole) {
                dispatchJsEvent("window.KinesisNetwork?.onNativeRole('" + role.name.lowercase() + "');")
            }

            override fun onPacketReceived(payloadJson: String) {
                dispatchJsEvent("window.KinesisNetwork?.onNativePacket('" + js(payloadJson) + "');")
            }
        })
    }

    @JavascriptInterface
    fun getLocalAddress(): String {
        return TcpTransport.localAddress() + ":" + TcpTransport.PORT
    }

    @JavascriptInterface
    fun hostGame() {
        tcp.startHost(tcpListener)
    }

    @JavascriptInterface
    fun joinGame(address: String) {
        tcp.joinSession(address, tcpListener)
    }

    @JavascriptInterface
    fun disconnectGame() {
        tcp.disconnect()
        run("window.KinesisNetwork?.onNativeRole('offline_solo');window.dispatchEvent(new CustomEvent('kinesis:net-role',{detail:'offline_solo'}));window.dispatchEvent(new CustomEvent('kinesis:net-status',{detail:'Disconnected'}));")
    }
}
