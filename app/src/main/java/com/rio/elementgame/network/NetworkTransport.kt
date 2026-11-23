package com.rio.elementgame.network

/**
 * Transport abstraction prepared for future local/online multiplayer.
 * Currently bound to OfflineLoopbackTransport so the game runs 100% offline.
 */
enum class SessionRole {
    OFFLINE_SOLO,
    HOST,
    JOINER
}

interface TransportListener {
    fun onRoleChanged(role: SessionRole)
    fun onPacketReceived(payloadJson: String)
}

interface NetworkTransport {
    val role: SessionRole
    fun startHost(listener: TransportListener)
    fun joinSession(endpoint: String, listener: TransportListener)
    fun sendPacket(payloadJson: String)
    fun disconnect()
}

class OfflineLoopbackTransport : NetworkTransport {
    override var role: SessionRole = SessionRole.OFFLINE_SOLO
        private set

    private var activeListener: TransportListener? = null

    override fun startHost(listener: TransportListener) {
        activeListener = listener
        role = SessionRole.OFFLINE_SOLO
        listener.onRoleChanged(role)
    }

    override fun joinSession(endpoint: String, listener: TransportListener) {
        activeListener = listener
        role = SessionRole.OFFLINE_SOLO
        listener.onRoleChanged(role)
    }

    override fun sendPacket(payloadJson: String) {
        // Offline mode: local AI drives CPU opponent; no external packets sent yet.
    }

    override fun disconnect() {
        activeListener = null
        role = SessionRole.OFFLINE_SOLO
    }
}

================================================================================
