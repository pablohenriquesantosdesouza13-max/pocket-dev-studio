package com.pocketdev.studio

import android.content.Context
import org.json.JSONObject
import java.io.File
import java.security.MessageDigest

/**
 * Verifies Codex binaries embedded in the APK's native-library directory.
 * Android 10+ blocks execve() for files copied into writable app storage, so
 * this class intentionally never extracts or chmods executable code.
 */
internal class CodexRuntimeBundle(context: Context) {
    data class Runtime(
        val version: String,
        val codex: File,
        val codeModeHost: File,
        val libraries: List<File>,
        val nativeLibraryDir: File
    )

    data class Check(
        val available: Boolean,
        val message: String,
        val runtime: Runtime? = null
    )

    private data class BinarySpec(val fileName: String, val sha256: String)
    private data class ManifestSpec(
        val version: String,
        val codex: BinarySpec,
        val codeModeHost: BinarySpec,
        val libraries: List<BinarySpec>
    )

    private val appContext = context.applicationContext
    private val nativeLibraryDir = File(appContext.applicationInfo.nativeLibraryDir)

    @Volatile
    private var cachedCheck: Check? = null

    /** Verify APK-extracted native files and their hashes; never install to writable storage. */
    @Synchronized
    fun check(): Check {
        cachedCheck?.let { return it }
        val result = try {
            val spec = readManifest()
                ?: return unavailable("Runtime Codex Android não incluído neste APK. A versão-fonte não contém binários executáveis.")
            val root = nativeLibraryDir.canonicalFile
            require(root.isDirectory) { "Diretório de bibliotecas nativas do APK não está disponível." }

            val codex = verifyNativeFile(spec.codex, root)
            val helper = verifyNativeFile(spec.codeModeHost, root)
            val libraries = spec.libraries.map { verifyNativeFile(it, root) }
            val runtime = Runtime(spec.version, codex, helper, libraries, root)
            Check(true, "Runtime Codex ${spec.version} incorporado ao APK e validado por SHA-256.", runtime)
        } catch (error: Exception) {
            unavailable("Runtime Codex Android indisponível: ${error.message ?: "falha de validação"}")
        }
        cachedCheck = result
        return result
    }

    fun requireRuntime(): Runtime {
        val result = check()
        return result.runtime ?: error(result.message)
    }

    private fun unavailable(message: String) = Check(false, message, null)

    private fun readManifest(): ManifestSpec? = try {
        val manifest = appContext.assets.open("codex/runtime-manifest.json").bufferedReader(Charsets.UTF_8).use {
            JSONObject(it.readText())
        }
        require(manifest.optInt("schemaVersion", -1) == 2) { "Versão de manifesto não suportada." }
        require(manifest.optString("target") == TARGET) { "O alvo do runtime não é Android ARM64." }
        require(manifest.optString("abi") == ABI) { "A ABI do runtime não é arm64-v8a." }
        require(manifest.optString("packaging") == "apk-jni-libs") { "O runtime não foi preparado para a área nativa do APK." }

        val version = manifest.optString("version").trim()
        require(version.matches(Regex("[A-Za-z0-9._+-]{1,64}"))) { "Versão do runtime inválida." }

        val binaries = manifest.optJSONObject("binaries") ?: error("Manifesto sem a seção binaries.")
        val codex = readBinarySpec(binaries.optJSONObject("codex"), CODEX_FILE, "codex")
        val helper = readBinarySpec(binaries.optJSONObject("codex-code-mode-host"), HELPER_FILE, "codex-code-mode-host")

        val libraries = mutableListOf<BinarySpec>()
        val names = mutableSetOf(CODEX_FILE, HELPER_FILE)
        val entries = manifest.optJSONArray("libraries") ?: org.json.JSONArray()
        require(entries.length() <= MAX_LIBRARIES) { "Manifesto excede o limite de $MAX_LIBRARIES bibliotecas privadas." }
        for (index in 0 until entries.length()) {
            val item = entries.getJSONObject(index)
            val name = item.optString("fileName", "").trim()
            require(NATIVE_LIBRARY_NAME.matches(name)) { "Nome de biblioteca não compatível com extração Android: $name." }
            require(names.add(name)) { "Biblioteca duplicada no manifesto: $name." }
            libraries += BinarySpec(name, checkedHash(item, name))
        }
        ManifestSpec(version, codex, helper, libraries)
    } catch (_: java.io.FileNotFoundException) {
        null
    }

    private fun readBinarySpec(item: JSONObject?, expectedName: String, label: String): BinarySpec {
        val value = item ?: error("Manifesto sem o executável $label.")
        val name = value.optString("fileName", "").trim()
        require(name == expectedName) { "Nome inesperado para $label: $name." }
        return BinarySpec(name, checkedHash(value, label))
    }

    private fun checkedHash(item: JSONObject, name: String): String {
        val hash = item.optString("sha256", "").lowercase()
        require(hash.matches(Regex("[a-f0-9]{64}"))) { "SHA-256 inválido ou ausente para $name." }
        return hash
    }

    private fun verifyNativeFile(spec: BinarySpec, root: File): File {
        val file = File(root, spec.fileName)
        val canonical = file.canonicalFile
        require(canonical.parentFile == root && canonical.isFile) { "${spec.fileName} não está na área nativa extraída do APK." }
        require(canonical.canExecute()) { "${spec.fileName} não tem permissão de execução na área nativa do APK." }
        require(sha256(canonical) == spec.sha256) { "SHA-256 divergente para ${spec.fileName}. Reinstale o APK íntegro." }
        return canonical
    }

    private fun sha256(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        file.inputStream().buffered().use { input ->
            val buffer = ByteArray(BUFFER_SIZE)
            while (true) {
                val count = input.read(buffer)
                if (count < 0) break
                digest.update(buffer, 0, count)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    private companion object {
        const val TARGET = "aarch64-linux-android"
        const val ABI = "arm64-v8a"
        const val CODEX_FILE = "libpds_codex.so"
        const val HELPER_FILE = "libpds_codex_code_mode_host.so"
        const val BUFFER_SIZE = 64 * 1024
        const val MAX_LIBRARIES = 64
        val NATIVE_LIBRARY_NAME = Regex("lib[A-Za-z0-9_.+-]+\\.so")
    }
}
