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
    namespace = "liteds.tokens"
    compileSdk = 36
    defaultConfig.minSdk = 23
    buildFeatures.compose = true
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
    api(libs.compose.runtime)
    api(libs.compose.ui)
    implementation(libs.compose.foundation)
    testImplementation(libs.junit)
}

mavenPublishing {
    configure(AndroidSingleVariantLibrary(javadocJar = JavadocJar.Empty(), sourcesJar = SourcesJar.Sources(), variant = "release"))
    coordinates(artifactId = "liteds-tokens")
    // Uploads and waits for Central's checks; the upload is released only by publishAndReleaseToMavenCentral.
    publishToMavenCentral()
    // Signed when a key is given (the publish workflow); a local build or a dry run without one stays unsigned.
    if (!providers.gradleProperty("signingInMemoryKey").orNull.isNullOrBlank()) signAllPublications()
    pom {
        name = "Lite Design System tokens"
        description = "Lite Design System tokens for Android: colors in Light and Dark, space, radius, type and motion for Jetpack Compose."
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
