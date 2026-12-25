import com.vanniktech.maven.publish.AndroidSingleVariantLibrary
import com.vanniktech.maven.publish.JavadocJar
import com.vanniktech.maven.publish.SourcesJar
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.compose.compiler)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.maven.publish)
}

android {
    namespace = "liteds.blocks"
    compileSdk = 36
    defaultConfig.minSdk = 23
    buildFeatures.compose = true
    testOptions.unitTests {
        isIncludeAndroidResources = true
        // Robolectric draws the blocks for the tests; Android 16 in it reaches into these parts of the JDK.
        all {
            it.jvmArgs("--add-opens=java.base/java.io=ALL-UNNAMED", "--add-opens=java.base/jdk.internal.access=ALL-UNNAMED")
            // Robolectric fetches Android by itself. Google's copy of Maven Central does not turn GitHub's machines away.
            it.systemProperty("robolectric.dependency.repo.url", "https://maven-central.storage-download.googleapis.com/maven2")
            it.systemProperty("robolectric.dependency.repo.id", "google")
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}

kotlin {
    explicitApi()
    compilerOptions.jvmTarget = JvmTarget.JVM_11
}

dependencies {
    api(project(":components"))
    implementation(libs.compose.adaptive)
    implementation(libs.compose.adaptive.layout)
    implementation(libs.compose.adaptive.navigation)
    implementation(libs.compose.foundation)
    testImplementation(libs.compose.ui.test)
    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    debugImplementation(libs.compose.ui.test.manifest)
}

mavenPublishing {
    configure(AndroidSingleVariantLibrary(javadocJar = JavadocJar.Empty(), sourcesJar = SourcesJar.Sources(), variant = "release"))
    coordinates(artifactId = "liteds-blocks")
    // Uploads and waits for Central's checks; the upload is released only by publishAndReleaseToMavenCentral.
    publishToMavenCentral()
    // Signed when a key is given (the publish workflow); a local build or a dry run without one stays unsigned.
    if (!providers.gradleProperty("signingInMemoryKey").orNull.isNullOrBlank()) signAllPublications()
    pom {
        name = "Lite Design System blocks"
        description = "Lite Design System blocks for Android: ready-made screens for Jetpack Compose, built from the Lite components."
        inceptionYear = "2026"
        url = "https://litedesignsystem.vercel.app"
        licenses {
            license {
                name = "Lite License"
                url = "https://github.com/rahmanhp/lite/blob/main/LICENSE"
                distribution = "repo"
            }
        }
        developers {
            developer {
                id = "rahmanhp"
                name = "Rahman Haryanto"
                url = "https://github.com/rahmanhp"
            }
        }
        scm {
            url = "https://github.com/rahmanhp/lite"
            connection = "scm:git:https://github.com/rahmanhp/lite.git"
            developerConnection = "scm:git:https://github.com/rahmanhp/lite.git"
        }
    }
}
