plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val run = System.getenv("GITHUB_RUN_NUMBER")?.toIntOrNull() ?: 1
val keystorePath: String? = System.getenv("CAT_KEYSTORE")

android {
    namespace = "com.lulu.catchecklist"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.lulu.catchecklist"
        minSdk = 21
        targetSdk = 34
        versionCode = run
        versionName = "1.0.$run"
    }

    signingConfigs {
        if (keystorePath != null) {
            create("release") {
                storeFile = file(keystorePath)
                storePassword = System.getenv("CAT_KEYSTORE_PASS")
                keyAlias = "cat"
                keyPassword = System.getenv("CAT_KEYSTORE_PASS")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            if (keystorePath != null) signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    lint {
        abortOnError = false
        checkReleaseBuilds = false
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.12.0")
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20231013")
}
