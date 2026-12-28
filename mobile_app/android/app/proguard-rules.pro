# Keep Flutter wrapper and embedding classes intact under R8 shrinking/obfuscation.
-keep class io.flutter.app.** { *; }
-keep class io.flutter.plugin.** { *; }
-keep class io.flutter.util.** { *; }
-keep class io.flutter.view.** { *; }
-keep class io.flutter.** { *; }
-keep class io.flutter.plugins.** { *; }
-keep class id.oceanicsails.oceanic_sails_mobile.MainActivity { *; }
-dontwarn io.flutter.embedding.**
