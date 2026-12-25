package com.example.truelife

import android.util.AtomicFile
import android.util.Log
import android.webkit.JavascriptInterface
import java.io.File
import java.io.FileNotFoundException
import java.io.IOException
import java.net.URLEncoder
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit
import java.util.zip.GZIPInputStream
import java.util.zip.GZIPOutputStream

/**
 * The player's saved life, one file per key. page/saves.js sends the game's saves here.
 * Writes happen in order on their own thread, and AtomicFile keeps the previous save if one is cut short.
 */
class SaveStore(private val folder: File) {
    private val writer = Executors.newSingleThreadExecutor()
    private val waiting = HashMap<String, String?>() // newest value not yet on disk; null means remove

    init {
        folder.mkdirs()
    }

    @JavascriptInterface
    fun load(key: String): String? {
        synchronized(waiting) { if (key in waiting) return waiting[key] }
        return try {
            GZIPInputStream(file(key).openRead()).use { it.readBytes().decodeToString() }
        } catch (e: FileNotFoundException) {
            null
        } catch (e: IOException) {
            Log.e("TrueLife", "could not read $key", e)
            null
        }
    }

    @JavascriptInterface
    fun save(key: String, value: String) = put(key, value)

    @JavascriptInterface
    fun remove(key: String) = put(key, null)

    private fun put(key: String, value: String?) {
        synchronized(waiting) { waiting[key] = value }
        writer.execute { write(key) }
    }

    private fun write(key: String) {
        val value = synchronized(waiting) { if (key in waiting) waiting[key] else return }
        val file = file(key)
        if (value == null) {
            file.delete()
        } else {
            val stream = try {
                file.startWrite()
            } catch (e: IOException) {
                Log.e("TrueLife", "could not save $key", e)
                return // stays in waiting, so the next save tries again
            }
            try {
                // Many saved lives with their past years must stay under the 25 MB that Android backs up.
                val zip = GZIPOutputStream(stream)
                zip.write(value.toByteArray())
                zip.finish()
                file.finishWrite(stream)
            } catch (e: IOException) {
                file.failWrite(stream)
                Log.e("TrueLife", "could not save $key", e)
                return
            }
        }
        // Compare by identity: a newer value may have arrived while this one was being written.
        synchronized(waiting) { if (waiting[key] === value) waiting.remove(key) }
    }

    /** Waits until everything is on disk, for when the app leaves the screen. */
    fun flush() {
        try {
            writer.submit {}.get(2, TimeUnit.SECONDS)
        } catch (e: java.util.concurrent.TimeoutException) {
            Log.w("TrueLife", "saves are still being written")
        }
    }

    /** Any key is allowed; characters that don't belong in a file name are escaped. */
    private fun file(key: String) = AtomicFile(File(folder, URLEncoder.encode(key, "UTF-8").replace("*", "%2A")))
}
