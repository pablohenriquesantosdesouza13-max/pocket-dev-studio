package com.pocketdev.studio

import android.content.Context
import android.util.Base64
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/** Private, bounded project mirror used as Codex' working directory. */
class ProjectStore(context: Context) {
    private val root = File(context.noBackupFilesDir, "projects").apply { mkdirs() }

    data class SyncResult(val dir: File, val syncedPaths: JSONArray, val skippedPaths: JSONArray)

    /**
     * Build a complete replacement beside the current project and swap it in only after
     * every file has passed validation and been written. The old copy is restored if the
     * final rename fails, so a malformed upload cannot erase the last good mirror.
     */
    @Synchronized
    fun sync(projectId: String, files: JSONArray): SyncResult {
        require(files.length() <= MAX_FILES) { "O projeto excede 2.500 arquivos." }
        val destination = projectDir(projectId)
        val suffix = UUID.randomUUID().toString().replace("-", "")
        val staging = File(root, ".$projectId.incoming-$suffix")
        val backup = File(root, ".$projectId.backup-$suffix")
        val syncedPaths = JSONArray()
        val skippedPaths = JSONArray()
        var total = 0L

        try {
            check(staging.mkdirs()) { "Não foi possível preparar a cópia temporária do projeto." }
            for (index in 0 until files.length()) {
                val item = files.getJSONObject(index)
                val relative = safeRelative(item.getString("path"))
                if (isSensitivePath(relative)) {
                    skippedPaths.put(relative)
                    continue
                }

                val target = File(staging, relative)
                val stagingRoot = staging.canonicalFile
                val canonicalTarget = target.canonicalFile
                require(canonicalTarget.path.startsWith(stagingRoot.path + File.separator)) {
                    "Caminho fora do projeto bloqueado."
                }
                target.parentFile?.mkdirs()

                val binary = item.optBoolean("binary", false)
                val content = item.optString("content", "")
                val bytes = if (binary) Base64.decode(content, Base64.DEFAULT) else content.toByteArray(Charsets.UTF_8)
                total += bytes.size
                require(total <= MAX_BYTES) { "O projeto excedeu 150 MB descompactados." }
                target.writeBytes(bytes)
                syncedPaths.put(relative.replace(File.separatorChar, '/'))
            }

            var movedOld = false
            if (destination.exists()) {
                check(destination.renameTo(backup)) { "Não foi possível preservar a versão anterior do projeto." }
                movedOld = true
            }
            if (!staging.renameTo(destination)) {
                if (movedOld && !backup.renameTo(destination)) {
                    error("Falha ao ativar a nova cópia e também ao restaurar o backup. O backup foi preservado em ${backup.name}.")
                }
                error("Não foi possível ativar a nova cópia do projeto.")
            }
            if (movedOld) backup.deleteRecursively()
            return SyncResult(destination, syncedPaths, skippedPaths)
        } catch (error: Exception) {
            staging.deleteRecursively()
            // A backup is intentionally retained if rollback itself failed.
            if (backup.exists() && !destination.exists()) backup.renameTo(destination)
            throw error
        }
    }

    @Synchronized
    fun read(projectId: String): JSONArray {
        val dir = projectDir(projectId)
        val output = JSONArray()
        if (!dir.exists()) return output
        var total = 0L
        dir.walkTopDown().filter { it.isFile }.take(MAX_FILES).forEach { file ->
            val relative = file.relativeTo(dir).invariantSeparatorsPath
            if (isSensitivePath(relative)) return@forEach
            val size = file.length()
            if (size > MAX_BYTES || total + size > MAX_BYTES) return@forEach
            val bytes = file.readBytes()
            total += bytes.size
            val binary = !isTextPath(relative)
            output.put(JSONObject()
                .put("path", relative)
                .put("binary", binary)
                .put("mime", mimeFor(relative))
                .put("content", if (binary) Base64.encodeToString(bytes, Base64.NO_WRAP) else bytes.toString(Charsets.UTF_8))
                .put("size", bytes.size))
        }
        return output
    }

    fun projectDir(projectId: String): File {
        require(projectId.matches(Regex("[A-Za-z0-9_-]{1,100}"))) { "ID de projeto inválido." }
        val dir = File(root, projectId)
        require(dir.canonicalPath.startsWith(root.canonicalPath + File.separator))
        return dir
    }

    private fun safeRelative(input: String): String {
        val path = input.replace('\\', '/').trim()
        require(path.isNotBlank() && !path.startsWith('/') && !path.contains('\u0000')) { "Caminho de arquivo inválido." }
        val parts = path.split('/')
        require(parts.none { it.isBlank() || it == "." || it == ".." }) { "Caminho inseguro bloqueado." }
        require(parts.size <= 20) { "Caminho com profundidade excessiva." }
        require(path.length <= 240) { "Nome de arquivo muito longo." }
        return parts.joinToString(File.separator)
    }

    private fun isSensitivePath(path: String): Boolean {
        val parts = path.split('/').map { it.lowercase() }
        val name = parts.lastOrNull().orEmpty()
        if (parts.any { it in setOf(".ssh", ".aws", ".gnupg") }) return true
        return name == ".env" || name.startsWith(".env.") ||
            name in setOf("auth.json", "credentials.json", ".netrc", ".npmrc", ".pypirc", ".git-credentials", "id_rsa", "id_ed25519") ||
            name.startsWith("id_rsa.") || name.startsWith("id_ed25519.") ||
            name.endsWith(".pem") || name.endsWith(".key") || name.endsWith(".p12") || name.endsWith(".pfx") ||
            name.contains("secret") || name.contains("credential")
    }

    private fun isTextPath(path: String) = path.matches(Regex("(?i).+\\.(html?|css|[cm]?js|json|xml|svg|txt|md|php|py|ts|tsx|jsx|yml|yaml|toml|webmanifest|sh|sql|csv|java|kt|c|cpp|h|hpp|go|rs)$"))

    private fun mimeFor(path: String): String = when (path.substringAfterLast('.', "").lowercase()) {
        "html", "htm" -> "text/html"; "css" -> "text/css"; "js", "mjs" -> "text/javascript"; "json" -> "application/json"
        "svg" -> "image/svg+xml"; "png" -> "image/png"; "jpg", "jpeg" -> "image/jpeg"; "webp" -> "image/webp"; "gif" -> "image/gif"
        "avif" -> "image/avif"; "mp3" -> "audio/mpeg"; "wav" -> "audio/wav"; "ogg" -> "audio/ogg"; "mp4" -> "video/mp4"
        else -> "application/octet-stream"
    }

    private companion object {
        const val MAX_FILES = 2500
        const val MAX_BYTES = 150L * 1024 * 1024
    }
}
