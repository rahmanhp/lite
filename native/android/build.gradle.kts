import groovy.json.JsonSlurper

plugins {
    alias(libs.plugins.android.library) apply false
    alias(libs.plugins.compose.compiler) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.maven.publish) apply false
}

// One version for the website and every package: the root package.json.
val website = JsonSlurper().parse(rootDir.resolve("../../package.json")) as Map<*, *>

allprojects {
    group = "io.github.rahmanhp"
    version = website["version"] as String
}
