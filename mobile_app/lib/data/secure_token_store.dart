import 'package:flutter/services.dart';

/// Stores sensitive session tokens using hardware-backed Android Keystore
/// (AES-256-GCM) via a zero-dependency native MethodChannel.
/// Falls back cleanly to in-memory storage on Web/Desktop/test runners.
class SecureTokenStore {
  SecureTokenStore._();

  static const MethodChannel _channel =
      MethodChannel('id.oceanicsails.security/keystore');
  static final Map<String, String> _memoryFallback = <String, String>{};

  static Future<void> write(String key, String value) async {
    _memoryFallback[key] = value;
    try {
      await _channel.invokeMethod<bool>('write', {'key': key, 'value': value});
    } on MissingPluginException {
      // Non-Android platform or widget test runner: keep in memory only.
    } on PlatformException {
      // Keep in memory only without crashing app flow.
    }
  }

  static Future<String?> read(String key) async {
    try {
      final result = await _channel.invokeMethod<String>('read', {'key': key});
      if (result != null && result.isNotEmpty) {
        _memoryFallback[key] = result;
        return result;
      }
    } on MissingPluginException {
      // Use in-memory session only.
    } on PlatformException {
      // Use in-memory session only.
    }
    return _memoryFallback[key];
  }

  static Future<void> delete(String key) async {
    _memoryFallback.remove(key);
    try {
      await _channel.invokeMethod<bool>('delete', {'key': key});
    } on MissingPluginException {
      // Nothing to clear natively.
    } on PlatformException {
      // Best-effort delete.
    }
  }
}
