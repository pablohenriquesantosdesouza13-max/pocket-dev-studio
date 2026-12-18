import org.gradle.api.DefaultTask
import java.io.File
import org.gradle.api.file.DirectoryProperty
import org.gradle.api.tasks.InputDirectory
import org.gradle.api.tasks.OutputDirectory
import org.gradle.api.tasks.PathSensitive
import org.gradle.api.tasks.PathSensitivity
import org.gradle.api.tasks.TaskAction

plugins { id("com.android.application") }

abstract class StagePocketDevWebAssets : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val sourceDirectory: DirectoryProperty

    @get:OutputDirectory
    abstract val outputDirectory: DirectoryProperty

    @TaskAction
    fun stageAssets() {
        val source = sourceDirectory.get().asFile
        val destination = outputDirectory.get().asFile.resolve("pocket-dev-studio-web")
        project.delete(outputDirectory.get().asFile)
        source.walkTopDown().forEach { file ->
            val relative = source.toPath().relativize(file.toPath()).toString().replace(File.separatorChar, '/')
            if (relative == "README.md" || relative == "docs" || relative.startsWith("docs/")) {
                return@forEach
            }
            val target = if (relative.isEmpty()) destination else destination.resolve(relative)
            if (file.isDirectory) {
                target.mkdirs()
            } else {
                target.parentFile.mkdirs()
                file.copyTo(target, overwrite = true)
            }
        }
    }
}

val repositoryWebDirectory = rootProject.projectDir.parentFile.parentFile.resolve("web")

androidComponents {
    onVariants(selector().all()) { variant ->
        val taskName = "stage${variant.name.replaceFirstChar { it.uppercase() }}PocketDevWebAssets"
        val stageTask = tasks.register<StagePocketDevWebAssets>(taskName) {
            sourceDirectory.set(repositoryWebDirectory)
            outputDirectory.set(layout.buildDirectory.dir("generated/pds-web-assets/${variant.name}"))
        }
        variant.sources.assets?.addGeneratedSourceDirectory(stageTask) { it.outputDirectory }
    }
}

dependencies {
    implementation("androidx.activity:activity:1.13.0")
    implementation("androidx.webkit:webkit:1.18.0")
}

android {
    namespace = "com.pocketdev.studio"
    compileSdk = 36

    packaging {
        jniLibs {
            // Executables/helper are stored as lib*.so entries so PackageManager
            // extracts them into nativeLibraryDir, where Android permits execution.
            useLegacyPackaging = true
            keepDebugSymbols += setOf("**/libpds_codex.so", "**/libpds_codex_code_mode_host.so")
        }
    }

    defaultConfig {
        applicationId = "com.pocketdev.studio"
        minSdk = 29
        targetSdk = 36
        versionCode = 30305
        versionName = "3.3.5-alpha"
    }
}
