package com.rio.elementgame.webview

import android.content.Context
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * Serves app/src/main/assets over a strict https://appassets.androidplatform.net/assets/ origin
 * with explicit MIME types so ES modules (<script type="module">) work 100% offline on API 26+.
 */
class LocalWebAssetHandler(private val context: Context) {

    companion object {
        const val ASSET_HOST = "appassets.androidplatform.net"
        const val ASSET_PREFIX = "/assets/"
        const val BASE_URL = "https://$ASSET_HOST$ASSET_PREFIX"
    }

    fun intercept(request: WebResourceRequest): WebResourceResponse {
        val url = request.url
        if (url.scheme == "https" && url.host == ASSET_HOST) {
            val rawPath = (url.path ?: "").removePrefix(ASSET_PREFIX).ifEmpty { "index.html" }
            val safePath = sanitizeRelativePath(rawPath)
            if (safePath != null) {
                try {
                    var finalPath: String = safePath
                    var found: java.io.InputStream? = null
                    for (t in listOf(safePath, "$safePath.js", "$safePath/index.js")) {
                        try {
                            found = context.assets.open(t)
                            finalPath = t
                            break
                        } catch (_: IOException) {
                        }
                    }
                    val stream = found ?: return notFoundResponse()
                    val mimeType = resolveMimeType(finalPath)

                    return WebResourceResponse(
                        mimeType,
                        "utf-8",
                        200,
                        "OK",
                        mapOf("Cache-Control" to "no-store"),
                        stream
                    )
                } catch (_: IOException) {
                    return notFoundResponse()
                }
            }
        }
        return forbiddenOfflineResponse()
    }

    private fun sanitizeRelativePath(rawPath: String): String? {
        val normalized = rawPath.trimStart('/')
        if (normalized.contains("..")) return null
        return normalized
    }

    private fun resolveMimeType(assetPath: String): String {
        val lower = assetPath.lowercase()
        return when {
            lower.endsWith(".html") -> "text/html"
            lower.endsWith(".js") || lower.endsWith(".mjs") -> "text/javascript"
            lower.endsWith(".css") -> "text/css"
            lower.endsWith(".svg") -> "image/svg+xml"
            lower.endsWith(".json") -> "application/json"
            lower.endsWith(".wav") -> "audio/wav"
            else -> "text/plain"
        }
    }

    private fun notFoundResponse(): WebResourceResponse =
        WebResourceResponse(
            "text/plain",
            "utf-8",
            404,
            "Not Found",
            emptyMap(),
            ByteArrayInputStream(ByteArray(0))
        )

    private fun forbiddenOfflineResponse(): WebResourceResponse =
        WebResourceResponse(
            "text/plain",
            "utf-8",
            403,
            "Offline Mode",
            emptyMap(),
            ByteArrayInputStream(ByteArray(0))
        )
}
