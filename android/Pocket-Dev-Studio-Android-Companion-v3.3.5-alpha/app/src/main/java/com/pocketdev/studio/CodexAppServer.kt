package com.pocketdev.studio

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.BufferedWriter
import java.io.File
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger

class CodexAppServer(
    private val context: Context,
    private val onEvent: (JSONObject) -> Unit
) {
    private val requestIds = AtomicInteger(10)
    private val pending = ConcurrentHashMap<Int, CompletableFuture<JSONObject>>()
    private val pendingServerRequests = ConcurrentHashMap<String, Any>()
    private val turnCaptures = ConcurrentHashMap<String, TurnCapture>()
    private val loadedThreads = ConcurrentHashMap.newKeySet<String>()
    @Volatile private var process: Process? = null
    @Volatile private var writer: BufferedWriter? = null
    @Volatile private var initialized = false
    @Volatile private var starting = false
    private val lock = Any()
    private val codexHome = File(context.noBackupFilesDir, "codex-home").apply { mkdirs() }
    private val runtimeBundle = CodexRuntimeBundle(context)

    /** Returns an explicit diagnostic; source-only builds remain safely unavailable. */
    fun runtimeStatus(): JSONObject {
        val checked = runtimeBundle.check()
        return JSONObject()
            .put("runtimeAvailable", checked.available)
            .put("runtimeVersion", checked.runtime?.version ?: JSONObject.NULL)
            .put("codeModeHostAvailable", checked.runtime?.codeModeHost?.canExecute() == true)
            .put("runtimeLibrariesCount", checked.runtime?.libraries?.size ?: 0)
            .put("message", checked.message)
    }

    fun runtimeAvailable(): Boolean = runtimeBundle.check().available

    data class TurnCapture(val text: StringBuilder = StringBuilder(), val done: CompletableFuture<String> = CompletableFuture(), @Volatile var turnId: String = "")

    @Synchronized
    fun ensureStarted() {
        if (process?.isAlive == true && (initialized || starting)) return
        val runtime = runtimeBundle.requireRuntime()

        process?.let { old -> runCatching { old.destroyForcibly() } }
        process = null
        writer = null
        initialized = false
        loadedThreads.clear()
        starting = true
        try {
            // Native executables are embedded in the APK and extracted by PackageManager.
            // Android 10+ blocks execve() from writable app-private storage.
            val runtimeDir = runtime.nativeLibraryDir
            val builder = ProcessBuilder(runtime.codex.absolutePath, "app-server", "--listen", "stdio://")
            builder.directory(context.filesDir)
            val environment = builder.environment()
            environment["CODEX_HOME"] = codexHome.absolutePath
            environment["HOME"] = context.noBackupFilesDir.absolutePath
            environment["TMPDIR"] = context.cacheDir.absolutePath
            environment["PATH"] = runtimeDir.absolutePath + File.pathSeparator + (environment["PATH"] ?: "/system/bin")
            environment["LD_LIBRARY_PATH"] = runtimeDir.absolutePath + File.pathSeparator + (environment["LD_LIBRARY_PATH"] ?: "")
            // The Android-patched Codex build accepts this override because APK JNI
            // filenames must end in .so, while upstream expects a fixed helper name.
            environment["CODEX_CODE_MODE_HOST_PATH"] = runtime.codeModeHost.absolutePath
            val started = builder.start()
            process = started
            writer = BufferedWriter(OutputStreamWriter(started.outputStream, Charsets.UTF_8))
            Thread({ readStdout(started) }, "codex-app-server-stdout").apply { isDaemon = true; start() }
            Thread({ drainStderr(started) }, "codex-app-server-stderr").apply { isDaemon = true; start() }
            val initParams = JSONObject()
                .put("clientInfo", JSONObject().put("name", "pocket-dev-studio-android").put("title", "Pocket Dev Studio").put("version", "3.3.5-alpha"))
                .put("capabilities", JSONObject().put("experimentalApi", true))
            request("initialize", initParams, 30)
            notify("initialized", JSONObject())
            initialized = true
        } catch (error: Exception) {
            process?.let { runCatching { it.destroyForcibly() } }
            process = null
            writer = null
            initialized = false
            loadedThreads.clear()
            pending.values.forEach { it.completeExceptionally(error) }
            pending.clear()
            throw error
        } finally {
            starting = false
        }
    }

    fun request(method: String, params: JSONObject = JSONObject(), timeoutSeconds: Long = 60): JSONObject {
        ensureStarted()
        val id = requestIds.incrementAndGet()
        val future = CompletableFuture<JSONObject>()
        pending[id] = future
        val request = JSONObject().put("id", id).put("method", method).put("params", params)
        writeLine(request)
        val response = try { future.get(timeoutSeconds, TimeUnit.SECONDS) } catch (e: Exception) {
            pending.remove(id)
            throw RuntimeException("Codex não respondeu a $method: ${e.message}", e)
        }
        if (response.has("error")) error(response.optJSONObject("error")?.optString("message") ?: "Falha no Codex App Server.")
        return response.optJSONObject("result") ?: JSONObject()
    }

    fun notify(method: String, params: JSONObject = JSONObject()) = writeLine(JSONObject().put("method", method).put("params", params))

    fun accountStatus(): JSONObject {
        ensureStarted()
        val response = request("account/read", JSONObject().put("refreshToken", false), 30)
        val account = response.optJSONObject("account")
        val authMode = account?.optString("type", "") ?: ""
        val isChatGpt = authMode == "chatgpt"
        return JSONObject()
            .put("nativeAvailable", true)
            .put("runtimeAvailable", true)
            .put("authenticated", isChatGpt)
            .put("authMode", if (authMode.isBlank()) JSONObject.NULL else authMode)
            .put("planType", account?.opt("planType") ?: JSONObject.NULL)
            .put("message", if (isChatGpt) "Conta ChatGPT conectada ao Codex neste aparelho." else "Runtime local pronto. Conecte sua conta ChatGPT para começar.")
    }

    fun connectChatGPT(): JSONObject {
        // Device-code sign-in avoids a localhost callback and remains robust when
        // Android pauses this app while the user authorizes in the external browser.
        val result = request("account/login/start", JSONObject().put("type", "chatgptDeviceCode"), 60)
        val verificationUrl = result.optString("verificationUrl")
        val userCode = result.optString("userCode")
        val uri = runCatching { java.net.URI(verificationUrl) }.getOrNull()
        require(uri?.scheme == "https" && uri.host == "auth.openai.com" && uri.path == "/codex/device") {
            "O Codex não retornou a página oficial de código de dispositivo."
        }
        require(userCode.matches(Regex("[A-Z0-9-]{4,20}"))) { "O Codex não retornou um código de dispositivo válido." }
        return JSONObject()
            .put("message", "Abra a página oficial, informe o código e volte ao Pocket Dev Studio.")
            .put("loginId", result.optString("loginId"))
            .put("verificationUrl", verificationUrl)
            .put("userCode", userCode)
    }

    fun logout(): JSONObject = request("account/logout", JSONObject(), 30)

    fun startThread(cwd: String, dynamicTools: JSONArray): JSONObject {
        // Project files are changed only through the browser-owned dynamic tools,
        // where the user reviews each complete proposal. Codex itself stays read-only.
        val params = JSONObject()
            .put("cwd", cwd)
            .put("approvalPolicy", "on-request")
            .put("sandbox", "read-only")
            .put("serviceName", "pocket-dev-studio")
            .put("dynamicTools", dynamicTools)
        val result = request("thread/start", params, 90)
        val threadId = result.optJSONObject("thread")?.optString("id") ?: error("Codex não retornou threadId.")
        loadedThreads.add(threadId)
        return JSONObject().put("threadId", threadId)
    }

    fun sendTurn(threadId: String, cwd: String, mode: String, text: String, imagePaths: JSONArray = JSONArray()): JSONObject {
        if (!loadedThreads.contains(threadId)) {
            request("thread/resume", JSONObject().put("threadId", threadId), 60)
            loadedThreads.add(threadId)
        }
        val capture = TurnCapture()
        turnCaptures[threadId] = capture
        // The local filesystem mirror is read-only for Codex in both modes.
        // Agent-mode mutations are executed by PDS dynamic tools against IndexedDB.
        val sandbox = JSONObject().put("type", "readOnly")
        val operatingRules = if (mode == "agent") {
            "Pocket Dev Studio: inspecione o projeto usando as ferramentas dinâmicas fornecidas. Para criar, alterar, renomear ou excluir arquivos, use somente create_project_file, write_project_file, rename_project_file ou delete_project_file. Essas ferramentas mostram a proposta completa e exigem aprovação explícita. Não tente alterar arquivos pelo shell ou por ferramentas nativas do Codex.\n\nPedido do usuário:\n"
        } else {
            "Pocket Dev Studio em modo conversa: não altere arquivos. Use somente as ferramentas de leitura e inspeção disponibilizadas.\n\nPedido do usuário:\n"
        }
        val input = JSONArray().put(JSONObject().put("type", "text").put("text", operatingRules + text))
        for (index in 0 until imagePaths.length()) {
            val relative = imagePaths.getString(index)
            val imageFile = File(cwd, relative)
            require(imageFile.canonicalPath.startsWith(File(cwd).canonicalPath + File.separator) && imageFile.isFile) { "Imagem local não encontrada ou caminho inválido." }
            input.put(JSONObject().put("type", "localImage").put("path", imageFile.absolutePath))
        }
        val started = request("turn/start", JSONObject()
            .put("threadId", threadId)
            .put("input", input)
            .put("cwd", cwd)
            .put("approvalPolicy", "on-request")
            .put("sandboxPolicy", sandbox), 90)
        capture.turnId = started.optJSONObject("turn")?.optString("id") ?: ""
        val answer = try { capture.done.get(240, TimeUnit.SECONDS) } catch (e: Exception) {
            throw RuntimeException("A tarefa do Codex excedeu o tempo de espera ou foi interrompida: ${e.message}", e)
        } finally { turnCaptures.remove(threadId) }
        return JSONObject().put("text", answer)
    }

    fun respondApproval(requestId: String, decision: String): JSONObject {
        require(decision in setOf("accept", "decline", "cancel", "acceptForSession")) { "Decisão de aprovação inválida." }
        val rawId = pendingServerRequests.remove(requestId) ?: error("A solicitação de aprovação não está mais pendente.")
        writeLine(JSONObject().put("id", rawId).put("result", JSONObject().put("decision", decision)))
        return JSONObject().put("resolved", true).put("decision", decision)
    }

    fun respondToolCall(requestId: String, success: Boolean, contentItems: JSONArray): JSONObject {
        val rawId = pendingServerRequests.remove(requestId) ?: error("A chamada de ferramenta não está mais pendente.")
        val result = JSONObject().put("success", success).put("contentItems", contentItems)
        writeLine(JSONObject().put("id", rawId).put("result", result))
        return JSONObject().put("resolved", true).put("success", success)
    }

    private fun writeLine(message: JSONObject) {
        synchronized(lock) {
            val out = writer ?: error("Codex App Server não está ativo.")
            out.write(message.toString())
            out.newLine()
            out.flush()
        }
    }

    private fun readStdout(proc: Process) {
        try {
            BufferedReader(InputStreamReader(proc.inputStream, Charsets.UTF_8)).useLines { lines ->
                lines.forEach { raw ->
                    val message = try { JSONObject(raw) } catch (_: Exception) { return@forEach }
                    if (message.has("id") && !message.has("method")) {
                        val id = message.optInt("id", -1)
                        pending.remove(id)?.complete(message)
                        return@forEach
                    }
                    val method = message.optString("method", "")
                    val params = message.optJSONObject("params") ?: JSONObject()
                    if (message.has("id") && method.isNotBlank()) {
                        val idValue = message.opt("id") ?: return@forEach
                        val key = idValue.toString()
                        when (method) {
                            "item/tool/call" -> {
                                pendingServerRequests[key] = idValue
                                onEvent(JSONObject().put("type", "dynamic-tool-call").put("requestId", key).put("params", params))
                            }
                            "item/commandExecution/requestApproval" -> {
                                pendingServerRequests[key] = idValue
                                onEvent(JSONObject().put("type", "approval-required").put("requestId", key).put("method", method).put("params", params))
                            }
                            "item/fileChange/requestApproval" -> {
                                // File writes must go through PDS dynamic tools so the
                                // browser-owned project store never diverges from a native mirror.
                                writeLine(JSONObject().put("id", idValue).put("result", JSONObject().put("decision", "decline")))
                                onEvent(JSONObject().put("type", "direct-file-change-blocked").put("params", params))
                            }
                            "item/permissions/requestApproval" -> {
                                // Deny permission escalation. PDS writes are available only
                                // through its reviewed dynamic tools, never direct Codex FS writes.
                                writeLine(JSONObject().put("id", idValue).put("result", JSONObject().put("permissions", JSONObject())))
                                onEvent(JSONObject().put("type", "permission-blocked").put("method", method).put("params", params))
                            }
                            else -> {
                                writeLine(JSONObject().put("id", idValue).put("error", JSONObject().put("code", -32601).put("message", "Solicitação do App Server não suportada pelo Pocket Dev Studio.")))
                            }
                        }
                        return@forEach
                    }
                    if (method == "serverRequest/resolved") {
                        params.optString("requestId").takeIf { it.isNotBlank() }?.let(pendingServerRequests::remove)
                        return@forEach
                    }
                    when (method) {
                        "item/agentMessage/delta" -> {
                            val threadId = params.optString("threadId")
                            val delta = params.optString("delta")
                            val capture = turnCaptures[threadId]
                            capture?.text?.append(delta)
                            onEvent(JSONObject().put("type", "turn-progress").put("threadId", threadId).put("text", delta))
                        }
                        "turn/completed" -> {
                            val threadId = params.optString("threadId")
                            val turn = params.optJSONObject("turn") ?: JSONObject()
                            val capture = turnCaptures[threadId]
                            val status = turn.optString("status", "completed")
                            if (capture != null && (capture.turnId.isBlank() || capture.turnId == turn.optString("id"))) {
                                if (status == "completed") capture.done.complete(capture.text.toString())
                                else capture.done.completeExceptionally(RuntimeException("Codex terminou com status: $status"))
                            }
                        }
                        "account/updated" -> onEvent(JSONObject().put("type", "account-updated").put("authMode", params.optString("authMode")).put("planType", params.optString("planType")))
                        "account/login/completed" -> onEvent(JSONObject().put("type", "login-completed").put("success", params.optBoolean("success")).put("error", params.optString("error")))
                        "error" -> onEvent(JSONObject().put("type", "codex-error").put("message", params.optJSONObject("error")?.optString("message") ?: params.toString()))
                    }
                }
            }
        } catch (e: Exception) {
            onEvent(JSONObject().put("type", "codex-error").put("message", e.message ?: "Falha ao ler Codex."))
        } finally {
            synchronized(this) {
                if (process === proc) {
                    process = null
                    writer = null
                    initialized = false
                    loadedThreads.clear()
                    val failure = RuntimeException("O processo local do Codex foi encerrado.")
                    pending.values.forEach { it.completeExceptionally(failure) }
                    pending.clear()
                    turnCaptures.values.forEach { it.done.completeExceptionally(failure) }
                    turnCaptures.clear()
                    pendingServerRequests.clear()
                    onEvent(JSONObject().put("type", "codex-process-exited"))
                }
            }
        }
    }

    private fun drainStderr(proc: Process) {
        try { BufferedReader(InputStreamReader(proc.errorStream, Charsets.UTF_8)).useLines { lines -> lines.forEach { line -> onEvent(JSONObject().put("type", "codex-log").put("text", line.take(1200))) } } } catch (_: Exception) { }
    }

    fun close() {
        try { process?.destroy() } catch (_: Exception) { }
        process = null
        writer = null
        initialized = false
        starting = false
        loadedThreads.clear()
        pendingServerRequests.clear()
        turnCaptures.values.forEach { it.done.completeExceptionally(RuntimeException("Companion encerrado.")) }
        turnCaptures.clear()
        pending.values.forEach { it.completeExceptionally(RuntimeException("Companion encerrado.")) }
        pending.clear()
    }
}
