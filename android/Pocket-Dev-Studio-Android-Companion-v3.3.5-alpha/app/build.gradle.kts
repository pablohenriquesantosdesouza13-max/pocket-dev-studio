import org.gradle.api.tasks.Sync

plugins { id("com.android.application") }

val repositoryWebDirectory = rootProject.projectDir.parentFile.parentFile.resolve("web")
val generatedWebAssetsDirectory = layout.buildDirectory.dir("generated/pds-web-assets")

android.sourceSets.getByName("main").assets.srcDir(generatedWebAssetsDirectory)

val syncPocketDevWebAssets = tasks.register<Sync>("syncPocketDevWebAssets") {
    from(repositoryWebDirectory) {
        exclude("README.md")
        exclude("docs/**")
    }
    into(generatedWebAssetsDirectory.map { it.dir("pocket-dev-studio-web") })
}

tasks.named("preBuild").configure {
    dependsOn(syncPocketDevWebAssets)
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
