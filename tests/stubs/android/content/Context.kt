package android.content
import android.content.res.AssetManager
import android.content.pm.ApplicationInfo
import java.io.File
open class Context {
    open val applicationContext: Context get() = this
    open val applicationInfo: ApplicationInfo = ApplicationInfo()
    open val noBackupFilesDir: File = File("/tmp/no-backup")
    open val filesDir: File = File("/tmp/files")
    open val cacheDir: File = File("/tmp/cache")
    open val assets: AssetManager = AssetManager()
}
