package com.example.truelife

import android.graphics.Bitmap
import android.os.SystemClock
import android.view.KeyEvent
import android.webkit.WebStorage
import androidx.lifecycle.Lifecycle
import androidx.test.core.app.ActivityScenario
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit

/** Plays the packed game on a real Android system: it must start offline, take taps, and obey Back. */
@RunWith(AndroidJUnit4::class)
class GameTest {
    private val instrumentation = InstrumentationRegistry.getInstrumentation()
    private lateinit var app: ActivityScenario<MainActivity>

    @Before fun open() {
        File(instrumentation.targetContext.filesDir, "saves").deleteRecursively()
        instrumentation.runOnMainSync { WebStorage.getInstance().deleteAllData() }
        app = ActivityScenario.launch(MainActivity::class.java)
        waitFor("""!!document.querySelector('[data-a="born"], #age')""")
    }

    @After fun close() = app.close()

    private fun js(code: String): String {
        val done = CountDownLatch(1)
        var answer = ""
        app.onActivity { it.web.evaluateJavascript(code) { value -> answer = value; done.countDown() } }
        assertTrue("the page did not answer: $code", done.await(20, TimeUnit.SECONDS))
        return answer
    }

    private fun waitFor(condition: String) {
        val end = SystemClock.uptimeMillis() + 60_000
        while (js(condition) != "true") {
            if (SystemClock.uptimeMillis() > end) throw AssertionError("never became true: $condition\npage: ${js("document.body && document.body.innerText.slice(0,400)")}")
            SystemClock.sleep(150)
        }
    }

    private fun tap(selector: String) {
        waitFor("!!document.querySelector('$selector')")
        js("document.querySelector('$selector').click()")
    }

    private fun picture(name: String) {
        val shot = instrumentation.uiAutomation.takeScreenshot() ?: return
        val folder = InstrumentationRegistry.getArguments().getString("additionalTestOutputDir") ?: return
        File(folder).mkdirs()
        File(folder, "$name.png").outputStream().use { shot.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }

    private fun startLife() {
        tap("""[data-a="born"]""")
        waitFor("document.getElementById('cover').hidden && document.querySelectorAll('#log .yr').length > 0")
    }

    @Test fun startsOfflineWithItsOwnFont() {
        assertEquals("\"\"", js("(document.querySelector('.err') || {textContent: ''}).textContent"))
        waitFor("[500, 600, 700, 800].every(w => [...document.fonts].some(f => +f.weight === w))")
        js("Promise.all([...document.fonts].map(f => f.load())).then(() => window.fontsIn = true, e => window.fontsIn = String(e))")
        waitFor("window.fontsIn === true")
        picture("new-life")
    }

    @Test fun livesTenYears() {
        startLife()
        val years = "document.querySelectorAll('#log .yr').length"
        val before = js(years).toInt()
        // Answer whatever comes up, then press Age, until ten more years are in the timeline. "ddt" and "ddp" only open a list and pick from it
        // (a school fight has one), so tapping them would never finish. About 1 child in 100 dies before ten: then start another life.
        val end = SystemClock.uptimeMillis() + 400_000 // the emulator is slow; this takes about three minutes
        while (js(years).toInt() < before + 10) {
            assertTrue("stuck: ${js("document.body.innerText.slice(0,600)")}", SystemClock.uptimeMillis() < end)
            js("""(() => { const m = document.getElementById('modal'), c = document.getElementById('cover'), age = document.getElementById('age');
                const b = !m.hidden ? m.querySelector('[data-a]:not(:disabled):not([data-a="ddt"]):not([data-a="ddp"])')
                    : c.hidden ? age : c.querySelector('[data-a="born"]') || c.querySelector('[data-a="quicklife"]') || c.querySelector('[data-a="graveok"]');
                if (b && !b.disabled) b.click() })()""")
            SystemClock.sleep(120)
        }
        assertEquals("null", js("document.querySelector('.err')"))
        picture("age-ten")
    }

    @Test fun backStepsOutOfAMenuThenLeavesTheApp() {
        startLife()
        js("(() => { let b; while (!document.getElementById('modal').hidden && (b = document.querySelector('#modal [data-a]:not(:disabled):not([data-a=ddt])'))) b.click() })()")
        tap("""nav [data-x="activities"]""")
        waitFor("!document.getElementById('page').hidden")
        picture("activities")
        instrumentation.sendKeyDownUpSync(KeyEvent.KEYCODE_BACK)
        waitFor("document.getElementById('page').hidden")
        assertEquals(Lifecycle.State.RESUMED, app.state)
        instrumentation.uiAutomation.performGlobalAction(android.accessibilityservice.AccessibilityService.GLOBAL_ACTION_BACK)
        val end = SystemClock.uptimeMillis() + 15_000
        while (app.state == Lifecycle.State.RESUMED && SystemClock.uptimeMillis() < end) SystemClock.sleep(100)
        assertTrue("Back on the main screen should put the app away", app.state != Lifecycle.State.RESUMED)
    }

    /** Closes the app, wipes the browser's own storage, and opens it again: the life must come from the app's files. */
    @Test fun lifeSurvivesReopening() {
        startLife()
        val name = js("document.querySelector('#hdr b').textContent")
        app.moveToState(Lifecycle.State.CREATED)
        val saved = File(instrumentation.targetContext.filesDir, "saves/truelife.save.v2")
        assertTrue("the life was not on disk when the app left the screen", saved.length() > 200)
        app.close()
        instrumentation.runOnMainSync { WebStorage.getInstance().deleteAllData() }
        app = ActivityScenario.launch(MainActivity::class.java)
        waitFor("document.querySelectorAll('#log .yr').length > 0 && document.getElementById('cover').hidden")
        assertEquals(name, js("document.querySelector('#hdr b').textContent"))
    }

    /** Starts a second life from the main menu; after reopening, the first must be under Saved Lives and playable. */
    @Test fun savedLivesSurviveReopening() {
        val name = "document.querySelector('#hdr b').textContent"
        startLife()
        val first = js(name)
        js("(() => { let b; while (!document.getElementById('modal').hidden && (b = document.querySelector('#modal [data-a]:not(:disabled):not([data-a=ddt])'))) b.click(); document.getElementById('age').click() })()")
        waitFor("document.querySelectorAll('#log .yr').length > 1")
        js("(() => { let b; while (!document.getElementById('modal').hidden && (b = document.querySelector('#modal [data-a]:not(:disabled):not([data-a=ddt])'))) b.click() })()")
        tap("#menub")
        tap("""#pgbody [data-a="quicklife"]""")
        startLife()
        val second = js(name)
        app.moveToState(Lifecycle.State.CREATED)
        val kept = File(instrumentation.targetContext.filesDir, "saves").list().orEmpty()
        assertTrue("no past years kept for the first life: ${kept.toList()}", kept.any { it.startsWith("truelife.years.") })
        app.close()
        instrumentation.runOnMainSync { WebStorage.getInstance().deleteAllData() }
        app = ActivityScenario.launch(MainActivity::class.java)
        waitFor("document.querySelectorAll('#log .yr').length > 0 && document.getElementById('cover').hidden")
        assertEquals(second, js(name))
        tap("#menub")
        tap("""#pgbody [data-x="lives"]""")
        picture("saved-lives")
        tap("""[data-a="lifeopen"]""")
        tap("""#modal [data-x^="play|"]""")
        waitFor("$name === $first")
    }

    @Test fun saveStoreKeepsTheNewestValue() {
        val folder = File(instrumentation.targetContext.cacheDir, "save-test").apply { deleteRecursively() }
        val store = SaveStore(folder)
        for (i in 1..200) store.save("truelife.test", "é$i")
        assertEquals("é200", store.load("truelife.test"))
        store.flush()
        assertEquals("é200", SaveStore(folder).load("truelife.test"))
        store.save("truelife.life:Ab_1/2", "another life")
        store.flush()
        assertEquals("another life", SaveStore(folder).load("truelife.life:Ab_1/2"))
        store.remove("truelife.test")
        assertEquals(null, store.load("truelife.test"))
        store.flush()
        assertEquals(null, SaveStore(folder).load("truelife.test"))
    }

    /** The bars at the top and bottom of the phone must never cover the game. */
    @Test fun gameSitsBetweenTheSystemBars() {
        app.onActivity { activity ->
            val frame = activity.web.parent as android.view.View
            assertTrue("no room left for the status bar", frame.paddingTop > 0)
            assertEquals(frame.height - frame.paddingTop - frame.paddingBottom, activity.web.height)
        }
        assertEquals("true", js("document.getElementById('app').getBoundingClientRect().height <= innerHeight + 1"))
    }
}
