package com.pocketdev.studio

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.File

class CodexRuntime(context: Context, private val onEvent: (JSONObject) -> Unit) {
    private val appContext = context.applicationContext
    private val store = ProjectStore(appContext)
    private val server = CodexAppServer(appContext, onEvent)

    fun invoke(method: String, payload: JSONObject): JSONObject = when (method) {
        "status" -> status()
        "connectChatGPT" -> server.connectChatGPT()
        "logoutChatGPT" -> server.logout()
        "syncProject" -> {
            ensureReady()
            val id = payload.getString("projectId")
            val files = payload.optJSONArray("files") ?: JSONArray()
            val result = store.sync(id, files)
            JSONObject().put("cwd", result.dir.absolutePath).put("filesSynced", result.syncedPaths.length()).put("syncedPaths", result.syncedPaths).put("skippedPaths", result.skippedPaths)
        }
        "startThread" -> {
            ensureReady()
            server.startThread(
                payload.getString("cwd"),
                payload.optJSONArray("dynamicTools") ?: JSONArray()
            )
        }
        "sendTurn" -> {
            ensureReady()
            server.sendTurn(payload.getString("threadId"), payload.getString("cwd"), payload.optString("mode", "conversation"), payload.getString("text"), payload.optJSONArray("imagePaths") ?: JSONArray())
        }
        "readProjectFiles" -> {
            val files = store.read(payload.getString("projectId"))
            JSONObject().put("files", files)
        }
        "respondApproval" -> server.respondApproval(payload.getString("requestId"), payload.optString("decision", "decline"))
        "respondToolCall" -> server.respondToolCall(
            payload.getString("requestId"),
            payload.optBoolean("success", false),
            payload.optJSONArray("contentItems") ?: JSONArray()
        )
        else -> error("Método nativo não reconhecido: $method")
    }

    private fun status(): JSONObject {
        val runtimeStatus = server.runtimeStatus()
        if (!runtimeStatus.optBoolean("runtimeAvailable")) {
            return JSONObject()
                .put("nativeAvailable", true)
                .put("runtimeAvailable", false)
                .put("runtimeVersion", JSONObject.NULL)
                .put("codeModeHostAvailable", false)
                .put("authenticated", false)
                .put("planType", JSONObject.NULL)
                .put("message", runtimeStatus.optString("message"))
        }
        return try { server.accountStatus() } catch (e: Exception) {
            JSONObject()
                .put("nativeAvailable", true)
                // A package/hash check alone is not enough: if the actual process
                // or initialize/account/read request fails, the runtime is not ready.
                .put("runtimeAvailable", false)
                .put("runtimePackageVerified", runtimeStatus.optBoolean("runtimeAvailable"))
                .put("runtimeVersion", runtimeStatus.opt("runtimeVersion"))
                .put("codeModeHostAvailable", false)
                .put("authenticated", false)
                .put("planType", JSONObject.NULL)
                .put("message", "O pacote nativo foi localizado, mas o Codex App Server não iniciou corretamente: ${e.message ?: "erro desconhecido"}")
        }
    }

    private fun ensureReady() {
        check(server.runtimeAvailable()) { "Runtime Codex compatível com Android ainda não instalado no companion." }
        val current = server.accountStatus()
        check(current.optBoolean("authenticated")) { "Conecte uma conta ChatGPT antes de iniciar o agente." }
    }

    fun close() = server.close()
}
