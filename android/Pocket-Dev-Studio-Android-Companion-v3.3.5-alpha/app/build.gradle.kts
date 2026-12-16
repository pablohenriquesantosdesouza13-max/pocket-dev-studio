plugins { id("com.android.application") }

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
