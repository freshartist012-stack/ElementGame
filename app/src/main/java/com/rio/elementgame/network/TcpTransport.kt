package com.rio.elementgame.network

import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.ServerSocket
import java.net.Socket

class TcpTransport : NetworkTransport {
    companion object {
        const val PORT = 8765

        fun localAddress(): String {
            var best = ""
            try {
                val nics = NetworkInterface.getNetworkInterfaces() ?: return ""
                for (nic in nics) {
                    if (!nic.isUp || nic.isLoopback) continue
                    for (a in nic.inetAddresses) {
                        if (a is Inet4Address && a.isSiteLocalAddress) {
                            val n = nic.name.lowercase()
                            if (n.startsWith("wlan") || n.startsWith("ap") || n.startsWith("swlan")) return a.hostAddress ?: ""
                            if (best.isEmpty()) best = a.hostAddress ?: ""
                        }
                    }
                }
            } catch (e: Exception) {
            }
            return best
        }
    }

    override var role: SessionRole = SessionRole.OFFLINE_SOLO
        private set

    var onStatus: (String) -> Unit = {}
    private var listener: TransportListener? = null
    private var server: ServerSocket? = null
    private var socket: Socket? = null
    private var writer: OutputStreamWriter? = null
    private val lock = Any()
    @Volatile private var generation = 0

    override fun startHost(listener: TransportListener) {
        disconnect()
        this.listener = listener
        val gen = ++generation
        onStatus("Starting host...")
        Thread {
            try {
                val s = ServerSocket()
                s.reuseAddress = true
                s.bind(InetSocketAddress(PORT))
                server = s
                onStatus("Waiting for a player at " + localAddress() + ":" + PORT)
                val c = s.accept()
                if (gen != generation) { c.close(); return@Thread }
                attach(c, SessionRole.HOST, gen, "Player joined")
            } catch (e: Exception) {
                if (gen == generation) onStatus("Host stopped: " + (e.message ?: "error"))
            }
        }.start()
    }

    override fun joinSession(endpoint: String, listener: TransportListener) {
        disconnect()
        this.listener = listener
        val gen = ++generation
        val parts = endpoint.trim().split(":")
        val host = parts[0]
        val port = parts.getOrNull(1)?.toIntOrNull() ?: PORT
        if (host.isEmpty()) { onStatus("Type the host address first"); return }
        onStatus("Connecting to " + host + ":" + port + "...")
        Thread {
            try {
                val c = Socket()
                c.connect(InetSocketAddress(host, port), 6000)
                if (gen != generation) { c.close(); return@Thread }
                attach(c, SessionRole.JOINER, gen, "Connected to host")
            } catch (e: Exception) {
                if (gen == generation) onStatus("Could not connect: " + (e.message ?: "error"))
            }
        }.start()
    }

    private fun attach(c: Socket, r: SessionRole, gen: Int, msg: String) {
        c.tcpNoDelay = true
        synchronized(lock) {
            socket = c
            writer = OutputStreamWriter(c.getOutputStream(), Charsets.UTF_8)
        }
        role = r
        listener?.onRoleChanged(r)
        onStatus(msg)
        try {
            val reader = BufferedReader(InputStreamReader(c.getInputStream(), Charsets.UTF_8))
            while (true) {
                val line = reader.readLine() ?: break
                if (line.isNotEmpty()) listener?.onPacketReceived(line)
            }
        } catch (e: Exception) {
        }
        if (gen == generation) {
            closeAll()
            role = SessionRole.OFFLINE_SOLO
            listener?.onRoleChanged(role)
            onStatus("Disconnected")
        }
    }

    override fun sendPacket(payloadJson: String) {
        synchronized(lock) {
            val w = writer ?: return
            try {
                w.write(payloadJson)
                w.write("\n")
                w.flush()
            } catch (e: Exception) {
            }
        }
    }

    private fun closeAll() {
        synchronized(lock) {
            try { writer?.close() } catch (e: Exception) {}
            try { socket?.close() } catch (e: Exception) {}
            try { server?.close() } catch (e: Exception) {}
            writer = null
            socket = null
            server = null
        }
    }

    override fun disconnect() {
        generation++
        closeAll()
        role = SessionRole.OFFLINE_SOLO
    }
}
