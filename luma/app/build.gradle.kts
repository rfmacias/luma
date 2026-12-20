plugins {
    alias(libs.plugins.android)
    alias(libs.plugins.kotlin)
    alias(libs.plugins.compose)
}
android {
    namespace = "dev.lumo"
    compileSdk = 35
    defaultConfig {
        applicationId = "dev.lumo"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }
    testOptions { unitTests.isIncludeAndroidResources = true }
    buildFeatures { compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}
dependencies {
    implementation(libs.activity)
    implementation(libs.material)
    implementation(libs.vm)
    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(libs.composeTest)
}

// Isolate Robolectric activity/Compose state between journey classes.
tasks.withType<Test>().configureEach { forkEvery = 1 }
