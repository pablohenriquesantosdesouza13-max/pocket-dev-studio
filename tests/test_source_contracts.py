from pathlib import Path
import re
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
ANDROID = ROOT / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha" / "app" / "src" / "main"
JAVA = ANDROID / "java" / "com" / "pocketdev" / "studio"

class PocketDevSourceContracts(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.js = (WEB / "js" / "app.js").read_text(encoding="utf-8")
        cls.server = (JAVA / "CodexAppServer.kt").read_text(encoding="utf-8")
        cls.bundle = (JAVA / "CodexRuntimeBundle.kt").read_text(encoding="utf-8")
        cls.runtime = (JAVA / "CodexRuntime.kt").read_text(encoding="utf-8")
        cls.activity = (JAVA / "MainActivity.kt").read_text(encoding="utf-8")
        cls.store = (JAVA / "ProjectStore.kt").read_text(encoding="utf-8")
        cls.gradle = (ROOT / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha" / "app" / "build.gradle.kts").read_text(encoding="utf-8")

    def test_codex_dynamic_tools_are_mapped_to_app_server_schema(self):
        self.assertIn("function getCodexDynamicTools(mode)", self.js)
        self.assertIn("inputSchema:tool.parameters", self.js)

    def test_mutating_tools_are_exposed_only_in_agent_mode(self):
        self.assertIn("if(mode==='agent')tools.push(", self.js)
        for name in ("create_project_file", "write_project_file", "rename_project_file", "delete_project_file"):
            self.assertIn(name, self.js)
        self.assertIn("dynamic-tools-readonly-v1:${chat.mode}", self.js)

    def test_agent_mutations_require_explicit_review(self):
        self.assertIn("await approvalDialog", self.js)
        self.assertIn("Nada será gravado antes da sua aprovação.", self.js)

    def test_proposal_dialog_keeps_complete_text(self):
        self.assertIn("const beforeText=String(before??''),afterText=String(after??'')", self.js)
        self.assertNotIn("String(before??'').slice(0,12000)", self.js)

    def test_sensitive_paths_are_excluded_from_agent_reads(self):
        self.assertIn("function isAgentSensitivePath(path)", self.js)
        self.assertIn("filter(([path])=>!isAgentSensitivePath(path))", self.js)
        self.assertIn("isAgentSensitivePath(path)||/(^|\\/)config\\.php$/i.test(path)", self.js)

    def test_sensitive_paths_are_blocked_from_mutations(self):
        self.assertIn("isAgentSensitivePath(path))return {error:'Caminho inválido", self.js)
        self.assertIn("Renomeação de arquivos sensíveis bloqueada.", self.js)
        self.assertIn("Exclusão de arquivos sensíveis bloqueada.", self.js)

    def test_agent_mutations_are_serialized_per_project(self):
        self.assertIn("const agentMutationQueues=new Map()", self.js)
        self.assertIn("agentMutationQueues.set(key,tail)", self.js)

    def test_stale_file_changes_abort_after_approval(self):
        self.assertIn("function sameAgentFile(a,b)", self.js)
        self.assertIn("const latest=await dbGet(project.id)", self.js)
        self.assertIn("!sameAgentFile(latestFiles[path],priorFile)", self.js)

    def test_project_thread_is_resolved_by_original_project(self):
        self.assertIn("candidate=>(candidate.chats||[]).some(chat=>chat.nativeThreadId===threadId)", self.js)
        self.assertIn("A chamada foi bloqueada.", self.js)

    def test_browser_indexeddb_remains_authoritative(self):
        self.assertIn("browser IndexedDB is the authoritative project store", self.js)
        self.assertIn("never overwrite them with the", self.js)

    def test_codex_filesystem_is_read_only(self):
        # thread/start uses SandboxMode (kebab-case); turn/start uses the
        # SandboxPolicy tagged enum (camelCase). These wire values differ.
        self.assertIn('.put("sandbox", "read-only")', self.server)
        self.assertIn('.put("type", "readOnly")', self.server)
        self.assertNotIn('.put("sandbox", "readOnly")', self.server)

    def test_direct_file_change_requests_are_declined(self):
        self.assertIn('"item/fileChange/requestApproval"', self.server)
        self.assertIn('.put("decision", "decline")', self.server)

    def test_permission_escalation_is_denied(self):
        self.assertIn('"item/permissions/requestApproval"', self.server)
        self.assertIn('.put("permissions", JSONObject())', self.server)

    def test_dynamic_tool_calls_return_to_app_server(self):
        self.assertIn('"item/tool/call"', self.server)
        self.assertIn('"respondToolCall"', self.runtime)
        self.assertIn('"contentItems", contentItems', self.server)

    def test_device_code_login_is_used_and_validated(self):
        self.assertIn('put("type", "chatgptDeviceCode")', self.server)
        self.assertIn('uri.host == "auth.openai.com"', self.server)
        self.assertIn('uri.path == "/codex/device"', self.server)
        self.assertIn('userCode.matches(Regex("[A-Z0-9-]{4,20}"))', self.server)

    def test_native_bridge_is_restricted_to_bundled_web_asset_origin_and_main_frame(self):
        self.assertIn('private val trustedHost = "appassets.androidplatform.net"', self.activity)
        self.assertIn('private val appPath = "/assets/pocket-dev-studio-web/"', self.activity)
        self.assertIn('setOf(appOrigin)', self.activity)
        self.assertIn('WebViewAssetLoader.AssetsPathHandler(this)', self.activity)
        self.assertIn('assetLoader.shouldInterceptRequest(request.url)', self.activity)
        self.assertIn('if (!isMainFrame || sourceOrigin.host != trustedHost || !isTrustedDocument)', self.activity)

    def test_embedded_android_pwa_origin_skips_service_worker_cache(self):
        self.assertIn("location.hostname!=='appassets.androidplatform.net'", self.js)

    def test_android_companion_bundles_the_pwa_during_gradle_build(self):
        self.assertIn('rootProject.projectDir.parentFile.parentFile.resolve("web")', self.gradle)
        self.assertIn('generated/pds-web-assets', self.gradle)
        self.assertIn('pocket-dev-studio-web', self.gradle)
        self.assertIn('class StagePocketDevWebAssets', self.gradle)
        self.assertIn('androidComponents {', self.gradle)
        self.assertIn('onVariants(selector().all())', self.gradle)
        self.assertIn('variant.sources.assets?.addGeneratedSourceDirectory', self.gradle)
        self.assertNotIn('android.sourceSets.getByName("main").assets.srcDir', self.gradle)

    def test_external_custom_schemes_are_blocked(self):
        self.assertIn('uri.scheme !in setOf("https", "http", "mailto", "tel")', self.activity)

    def test_android_file_picker_is_connected(self):
        self.assertIn("override fun onShowFileChooser", self.activity)
        self.assertIn("Intent.ACTION_OPEN_DOCUMENT", self.activity)
        self.assertIn("override fun onActivityResult", self.activity)

    def test_project_sync_stages_before_replacing_existing_copy(self):
        self.assertIn("val staging = File(root", self.store)
        self.assertIn("val backup = File(root", self.store)
        self.assertIn("staging.renameTo(destination)", self.store)
        self.assertIn("backup.renameTo(destination)", self.store)

    def test_project_paths_are_confined_and_bounded(self):
        self.assertIn("parts.none { it.isBlank() || it == \".\" || it == \"..\" }", self.store)
        self.assertIn("MAX_FILES = 2500", self.store)
        self.assertIn("MAX_BYTES = 150L * 1024 * 1024", self.store)

    def test_runtime_absence_is_explicit_not_simulated(self):
        self.assertIn('runtimeAvailable", false', self.runtime)
        self.assertIn('val runtimeStatus = server.runtimeStatus()', self.runtime)
        self.assertIn('"message", runtimeStatus.optString("message")', self.runtime)
        self.assertIn("Runtime Codex Android não incluído", self.bundle)


    def test_runtime_requires_android_target_abi_and_checksum_manifest(self):
        self.assertIn('codex/runtime-manifest.json', self.bundle)
        self.assertIn('manifest.optString("target") == TARGET', self.bundle)
        self.assertIn('manifest.optString("abi") == ABI', self.bundle)
        self.assertIn('TARGET = "aarch64-linux-android"', self.bundle)
        self.assertIn('ABI = "arm64-v8a"', self.bundle)
        self.assertIn('MessageDigest.getInstance("SHA-256")', self.bundle)
        self.assertIn('hash.matches(Regex("[a-f0-9]{64}"))', self.bundle)

    def test_android_runtime_status_does_not_claim_ready_after_process_start_failure(self):
        runtime_source = (JAVA / "CodexRuntime.kt").read_text(encoding="utf-8")
        self.assertIn('.put("runtimeAvailable", false)', runtime_source)
        self.assertIn('.put("runtimePackageVerified", runtimeStatus.optBoolean("runtimeAvailable"))', runtime_source)
        self.assertIn('não iniciou corretamente', runtime_source)

    def test_runtime_requires_embedded_codex_and_code_mode_host(self):
        self.assertIn('"codex-code-mode-host"', self.bundle)
        self.assertIn('CODEX_FILE = "libpds_codex.so"', self.bundle)
        self.assertIn('HELPER_FILE = "libpds_codex_code_mode_host.so"', self.bundle)
        self.assertIn('private val nativeLibraryDir = File(appContext.applicationInfo.nativeLibraryDir)', self.bundle)
        self.assertIn('private fun verifyNativeFile(spec: BinarySpec, root: File)', self.bundle)
        self.assertIn('sha256(canonical) == spec.sha256', self.bundle)
        self.assertNotIn('setExecutable', self.bundle)
        self.assertNotIn('appContext.filesDir', self.bundle)

    def test_runtime_verifies_native_libraries_without_copying_them(self):
        self.assertIn('val libraries: List<File>', self.bundle)
        self.assertIn('manifest.optJSONArray("libraries")', self.bundle)
        self.assertIn('verifyNativeFile(it, root)', self.bundle)
        self.assertIn('environment["LD_LIBRARY_PATH"] = runtimeDir.absolutePath', self.server)
        self.assertIn('environment["PATH"] = runtimeDir.absolutePath', self.server)
        self.assertIn('environment["CODEX_CODE_MODE_HOST_PATH"] = runtime.codeModeHost.absolutePath', self.server)

    def test_app_server_launches_codex_from_apk_native_library_directory(self):
        self.assertIn('runtimeBundle.requireRuntime()', self.server)
        self.assertIn('ProcessBuilder(runtime.codex.absolutePath', self.server)
        self.assertIn('runtime.nativeLibraryDir', self.server)
        self.assertIn('runtimeStatus()', self.server)
        self.assertIn('checked.runtime?.codeModeHost?.canExecute()', self.server)

    def test_android_forbids_executing_runtime_copied_to_files_dir(self):
        self.assertNotIn('File(appContext.filesDir, "codex-runtime")', self.bundle)
        self.assertIn('android:extractNativeLibs="true"', (ANDROID / "AndroidManifest.xml").read_text(encoding="utf-8"))
        self.assertIn('useLegacyPackaging = true', self.gradle)
        self.assertIn('keepDebugSymbols += setOf', self.gradle)

    def test_runtime_package_builder_checks_android_elf_and_apk_naming(self):
        builder = (ROOT / "tools" / "prepare_android_runtime.py").read_text(encoding="utf-8")
        self.assertIn('TARGET = "aarch64-linux-android"', builder)
        self.assertIn('INTERPRETER = "/system/bin/linker64"', builder)
        self.assertIn('inspect_android_executable(codex_path)', builder)
        self.assertIn('inspect_android_executable(helper_path)', builder)
        self.assertIn('inspect_android_shared_library(path, name)', builder)
        self.assertIn('apk_name_for_library(original_name)', builder)
        self.assertIn('run_patchelf(["--set-soname", target_name], target)', builder)
        self.assertIn('"packaging": "apk-jni-libs"', builder)
        self.assertIn('ANDROID_SYSTEM_LIBRARIES', builder)
        self.assertIn('Dependências dinâmicas sem resolução', builder)
        self.assertIn('parser.add_argument("--library", action="append"', builder)

    def test_codex_helper_path_patch_is_explicit_and_applied_before_build(self):
        patch_file = (ROOT / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha" / "patches" / "codex-android-code-mode-host-path.patch").read_text(encoding="utf-8")
        apply_script = (ROOT / "tools" / "apply_codex_android_patch.sh").read_text(encoding="utf-8")
        self.assertIn('CODEX_CODE_MODE_HOST_PATH', patch_file)
        self.assertIn('CODEX_HELPER_OVERRIDE_MARKER', (ROOT / 'tools' / 'prepare_android_runtime.py').read_text(encoding='utf-8'))
        self.assertIn('patch --dry-run', apply_script)
        self.assertIn('patch --silent', apply_script)

    def test_codex_helper_patch_applies_and_is_idempotent(self):
        patch_script = ROOT / "tools" / "apply_codex_android_patch.sh"
        with tempfile.TemporaryDirectory() as temp_dir:
            checkout = Path(temp_dir)
            target = checkout / "codex-rs" / "install-context" / "src" / "lib.rs"
            target.parent.mkdir(parents=True)
            target.write_text(
                "use std::path::PathBuf;\n"
                "impl InstallContext {\n"
                "    pub fn code_mode_host_program(&self) -> PathBuf {\n"
                "        // prefer the one packed under codex-resources\n"
                "        PathBuf::from(\"codex-code-mode-host\")\n"
                "    }\n"
                "}\n",
                encoding="utf-8",
            )
            first = subprocess.run([str(patch_script), str(checkout)], check=True, text=True, capture_output=True)
            self.assertIn("CODEX_CODE_MODE_HOST_PATH habilitado", first.stdout)
            patched = target.read_text(encoding="utf-8")
            self.assertEqual(patched.count("CODEX_CODE_MODE_HOST_PATH"), 1)
            second = subprocess.run([str(patch_script), str(checkout)], check=True, text=True, capture_output=True)
            self.assertIn("patch de resolução do helper já aplicado", second.stdout)
            self.assertEqual(target.read_text(encoding="utf-8").count("CODEX_CODE_MODE_HOST_PATH"), 1)

    def test_android_ci_builds_debug_apk_with_pinned_gradle(self):
        workflow = (ROOT / ".github" / "workflows" / "android-companion.yml").read_text(encoding="utf-8")
        self.assertIn("gradle-version: '9.6.0'", workflow)
        self.assertIn(":app:assembleDebug :app:lintDebug", workflow)
        self.assertIn("actions/upload-artifact@v4", workflow)
        build_script = (ROOT / "tools" / "build_android_debug.sh").read_text(encoding="utf-8")
        self.assertIn('EXPECTED_GRADLE="9.6.0"', build_script)
        self.assertIn("verify --verbose", build_script)

    def test_android_version_and_gradle_pair_are_pinned(self):
        self.assertIn('versionCode = 30305', self.gradle)
        self.assertIn('versionName = "3.3.5-alpha"', self.gradle)
        wrapper = (ROOT / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha" / "gradle" / "wrapper" / "gradle-wrapper.properties").read_text(encoding="utf-8")
        self.assertIn("gradle-9.6.0-bin.zip", wrapper)
        self.assertIn('id("com.android.application") version "9.4.0"', (ROOT / "android" / "Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha" / "build.gradle.kts").read_text(encoding="utf-8"))


    def test_codex_thread_is_persisted_before_turn_can_emit_dynamic_tools(self):
        method = self.js[self.js.index('  async function sendProjectChat(){'):self.js.index('  async function handleAction(action){')]
        self.assertLess(method.index("persistedChat.nativeThreadId=threadId"), method.index("nativeInvoke('sendTurn'"))
        self.assertLess(method.index('await dbPut(persistedProject);await refreshProjects();'), method.index("nativeInvoke('sendTurn'"))
        self.assertIn("candidate=>(candidate.chats||[]).some(chat=>chat.nativeThreadId===threadId)", self.js)

    def test_agent_result_uses_latest_indexeddb_snapshot(self):
        method = self.js[self.js.index('  async function sendProjectChat(){'):self.js.index('  async function handleAction(action){')]
        self.assertIn('const latestAfterTurn=await dbGet(projectId)', method)
        self.assertIn('const latestAfterError=await dbGet(projectId)', method)
        self.assertIn('await dbPut(latestAfterTurn)', method)
        self.assertIn('await dbPut(latestAfterError)', method)
        self.assertNotIn('await dbPut(project);await refreshProjects();', method[method.index("nativeInvoke('sendTurn'"):])

    def test_complete_backup_preserves_project_metadata_and_history(self):
        self.assertIn("PDSBackup.createManifest(snapshot)", self.js)
        self.assertIn("zip.file('pocket-dev-studio-backup.json'", self.js)
        backup = (ROOT / 'web' / 'js' / 'pds-backup.js').read_text(encoding='utf-8')
        self.assertIn('const rawChats = project.chats == null ? [] : project.chats', backup)
        self.assertIn('const rawHistory = project.history == null ? [] : project.history', backup)
        self.assertIn('const normalizedChats = chats.map', backup)
        self.assertIn('const normalizedHistory = history.map', backup)

    def test_complete_backup_restore_is_atomic_and_clears_device_threads(self):
        self.assertIn("zip.file('pocket-dev-studio-backup.json')", self.js)
        self.assertIn('await dbPutMany(restored)', self.js)
        self.assertIn('copy.nativeThreadId=null', self.js)
        self.assertIn('copy.restoredTranscriptOnly=hadSession', self.js)

    def test_file_import_limits_and_path_collisions_are_enforced(self):
        self.assertIn('selected.length>2500', self.js)
        self.assertIn('totalBytes>150*1024*1024', self.js)
        self.assertIn('hasFilePathConflict(files,path)', self.js)
        backup = (ROOT / "web" / "js" / "pds-backup.js").read_text(encoding="utf-8")
        self.assertIn("/[<>:\"|?*\\u0000-\\u001f\\u007f]/", backup)
        self.assertIn("safePath(value)", backup)

    def test_agent_file_creation_and_rename_recheck_path_conflicts_after_approval(self):
        method = self.js[self.js.index('  async function executeAgentToolNow('):self.js.index('  // Codex may issue independent dynamic-tool calls concurrently.')]
        self.assertIn("hasFilePathConflict(latestFiles,path)", method)
        self.assertIn("hasFilePathConflict(latestFiles,to,from)", method)
        self.assertIn("const latest=await dbGet(project.id)", method)

    def test_backup_paths_and_attachments_are_safe_for_browser_restore(self):
        backup = (ROOT / "web" / "js" / "pds-backup.js").read_text(encoding="utf-8")
        self.assertIn("['__proto__', 'prototype', 'constructor']", backup)
        self.assertIn("imagem compatível", backup)
        self.assertIn("não corresponde ao arquivo do backup", backup)

    def test_backup_manifest_rejects_file_folder_collisions(self):
        backup = (ROOT / "web" / "js" / "pds-backup.js").read_text(encoding="utf-8")
        self.assertIn("hasFilePathConflict(sourceFiles, normalized)", backup)
        self.assertIn("hasFilePathConflict(seenFilePaths, path)", backup)

    def test_transcript_context_is_computed_after_thread_policy_change(self):
        method = self.js[self.js.index('  async function sendProjectChat(){'):self.js.index('  async function handleAction(action){')]
        self.assertLess(method.index("const policyChanged="), method.index("const restoredContext="))
        self.assertLess(method.index("const restoredContext="), method.index("nativeInvoke('startThread'"))

    def test_backup_module_is_loaded_and_cached(self):
        index = (WEB / 'index.html').read_text(encoding='utf-8')
        service_worker = (WEB / 'sw.js').read_text(encoding='utf-8')
        self.assertLess(index.index('pds-backup.js'), index.index('app.js'))
        self.assertIn("'./js/pds-backup.js'", service_worker)

    def test_version_strings_match_web_release(self):
        self.assertIn("pocket-dev-studio-v3.3.5-alpha", (WEB / "sw.js").read_text(encoding="utf-8"))
        self.assertIn("3.3.5-alpha", (WEB / "VERSION.txt").read_text(encoding="utf-8"))
        self.assertNotIn("<span>3.2.0</span>", self.js)

    def test_alpha_package_does_not_ship_an_unverified_runtime(self):
        assets = ANDROID / "assets" / "codex"
        self.assertFalse((assets / "codex").exists())
        self.assertFalse((assets / "runtime-manifest.json").exists())
        assets_readme = (assets / "README.txt").read_text(encoding="utf-8")
        self.assertIn("runtime-manifest.json", assets_readme)
        self.assertIn("codex-code-mode-host", assets_readme)

    def test_hostgator_cache_guide_matches_current_service_worker(self):
        guide = (WEB / "docs" / "HOSTGATOR-404.md").read_text(encoding="utf-8")
        self.assertIn("pocket-dev-studio-v3.3.5-alpha", guide)
        self.assertNotIn("pocket-dev-studio-v3.2.0", guide)

    def test_app_paths_delegate_to_hardened_shared_validator(self):
        method = self.js[self.js.index('  function safePath(path){'):self.js.index('  function hasFilePathConflict(')]
        self.assertIn('window.PDSBackup?.safePath(path)', method)

    def test_zip_limits_are_checked_before_decompression_and_match_restore(self):
        self.assertIn("JSZip.loadAsync(file,{checkCRC32:false})", self.js)
        self.assertIn('if(entries.length>10000)', self.js)
        self.assertIn('if(bytes.byteLength>25*1024*1024)', self.js)
        self.assertIn('totalBytes>150*1024*1024', self.js)
        backup = (ROOT / 'web' / 'js' / 'pds-backup.js').read_text(encoding='utf-8')
        self.assertIn('const MAX_FILES_TOTAL = 10000', backup)
        self.assertIn('totalFiles > MAX_FILES_TOTAL', backup)


    def test_project_and_full_backup_export_respect_import_size_limits(self):
        export_project = self.js[self.js.index('  async function exportProject('):self.js.index('  async function exportAll(')]
        export_all = self.js[self.js.index('  async function exportAll('):self.js.index('  function fileSlug(')]
        self.assertIn('bytes.byteLength>25*1024*1024', export_project)
        self.assertIn('totalBytes>150*1024*1024', export_project)
        self.assertIn('blob.size>100*1024*1024', export_project)
        self.assertIn('bytes.byteLength>25*1024*1024', export_all)
        self.assertIn('totalBytes>150*1024*1024', export_all)
        self.assertIn('blob.size>100*1024*1024', export_all)


    def test_agp9_builtin_kotlin_is_configured_without_legacy_plugin(self):
        root_build = (ROOT / 'android' / 'Pocket-Dev-Studio-Android-Companion-v3.3.5-alpha' / 'build.gradle.kts').read_text(encoding='utf-8')
        self.assertIn('id("com.android.application") version "9.4.0"', root_build)
        self.assertNotIn('org.jetbrains.kotlin.android', root_build)
        self.assertNotIn('org.jetbrains.kotlin.android', self.gradle)

if __name__ == "__main__":
    unittest.main(verbosity=2)
