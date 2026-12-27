plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// CI passes the run number, so every APK has a higher version and installs over the last one.
val buildNumber = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()

android {
    namespace = "com.abeernch.mywardrobe"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.abeernch.mywardrobe"
        minSdk = 28
        targetSdk = 35
        versionCode = buildNumber
        versionName = "1.0.$buildNumber"
    }

    // One fixed key for every build. Android refuses an update signed with a different key,
    // and uninstalling to get round that would delete the log.
    signingConfigs {
        create("shared") {
            storeFile = file("mywardrobe.keystore")
            storePassword = "mywardrobe"
            keyAlias = "mywardrobe"
            keyPassword = "mywardrobe"
        }
    }
    buildTypes {
        // debug is only for the emulator check: it lets the test read the screens.
        getByName("debug") { signingConfig = signingConfigs.getByName("shared") }
        getByName("release") {
            signingConfig = signingConfigs.getByName("shared")
            isMinifyEnabled = false
        }
    }
    // Two apps from the same code. "mine" has my clothes inside. "shared" starts with an empty wardrobe,
    // for someone else to fill. It has its own id, name and icon colour, so both fit on one phone.
    flavorDimensions += "wardrobe"
    productFlavors {
        create("mine") { dimension = "wardrobe" }
        create("shared") {
            dimension = "wardrobe"
            applicationIdSuffix = ".shared"
            versionNameSuffix = " shared"
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { buildConfig = true }
    androidResources {
        noCompress += listOf("onnx", "webp", "woff2")
    }
    lint { checkReleaseBuilds = false }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.webkit:webkit:1.12.1")
}
