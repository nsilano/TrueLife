import com.android.build.api.dsl.ManagedVirtualDevice

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

/** Packs the current web game (web/src + web/content) into the app, with its fonts. See android/tools/build_page.py. */
abstract class PackGame : DefaultTask() {
    @get:InputFiles @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val sources: ConfigurableFileCollection
    @get:Internal abstract val script: RegularFileProperty
    @get:Input abstract val forPlayers: Property<Boolean>
    @get:OutputDirectory abstract val out: DirectoryProperty
    @get:Inject abstract val exec: ExecOperations

    @TaskAction
    fun pack() {
        val command = listOf("python3", script.get().asFile.path, out.get().asFile.path)
        exec.exec { commandLine(if (forPlayers.get()) command + "--players" else command) }
    }
}

val repo = rootProject.projectDir.parentFile
android {
    namespace = "com.example.truelife"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.example.truelife" // placeholder, the same as the iPhone app; must change before the first upload to Google Play
        minSdk = 26
        targetSdk = 36
        versionCode = 1
        versionName = "1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    testOptions {
        managedDevices {
            allDevices {
                create<ManagedVirtualDevice>("phone") {
                    device = "Pixel 6"
                    apiLevel = 35
                    systemImageSource = "google"
                }
            }
        }
    }
}

kotlin { compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) } }

androidComponents {
    onVariants { variant ->
        val packGame = tasks.register<PackGame>("pack${variant.name.replaceFirstChar(Char::uppercase)}Game") {
            script.set(rootProject.file("tools/build_page.py"))
            forPlayers.set(variant.buildType == "release")
            sources.from(
                script,
                rootProject.fileTree("page"),
                fileTree("$repo/web/src"),
                fileTree("$repo/web/content"),
                file("$repo/web/build.py"),
                fileTree("$repo/TrueLife/Resources/Fonts"),
            )
        }
        variant.sources.assets?.addGeneratedSourceDirectory(packGame, PackGame::out)
    }
}

dependencies {
    implementation("androidx.activity:activity:1.10.1")
    implementation("androidx.webkit:webkit:1.14.0")
    androidTestImplementation("androidx.test:runner:1.7.0")
    androidTestImplementation("androidx.test:core:1.7.0")
    androidTestImplementation("androidx.test.ext:junit:1.3.0")
}
