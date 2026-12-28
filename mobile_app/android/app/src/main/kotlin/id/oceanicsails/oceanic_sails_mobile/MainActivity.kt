package id.oceanicsails.oceanic_sails_mobile

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

class MainActivity : FlutterActivity() {
    private val channelName = "id.oceanicsails.security/keystore"
    private val keyAlias = "oceanic_sails_session_aes_key"
    private val prefsName = "os_secure_vault"
    private val keyStoreProvider = "AndroidKeyStore"
    private val transformation = "AES/GCM/NoPadding"

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, channelName)
            .setMethodCallHandler { call, result ->
                try {
                    when (call.method) {
                        "write" -> {
                            val key = call.argument<String>("key")
                            val value = call.argument<String>("value")
                            if (key.isNullOrEmpty() || value == null) {
                                result.error("INVALID_ARGS", "Key and value are required", null)
                            } else {
                                writeEncrypted(key, value)
                                result.success(true)
                            }
                        }
                        "read" -> {
                            val key = call.argument<String>("key")
                            if (key.isNullOrEmpty()) {
                                result.error("INVALID_ARGS", "Key is required", null)
                            } else {
                                result.success(readEncrypted(key))
                            }
                        }
                        "delete" -> {
                            val key = call.argument<String>("key")
                            if (key.isNullOrEmpty()) {
                                result.error("INVALID_ARGS", "Key is required", null)
                            } else {
                                getSharedPreferences(prefsName, Context.MODE_PRIVATE)
                                    .edit()
                                    .remove(key)
                                    .apply()
                                result.success(true)
                            }
                        }
                        else -> result.notImplemented()
                    }
                } catch (_: Exception) {
                    result.error("KEYSTORE_ERROR", "Secure storage operation failed", null)
                }
            }
    }

    private fun getOrCreateSecretKey(): SecretKey {
        val keyStore = KeyStore.getInstance(keyStoreProvider).apply { load(null) }
        val existing = keyStore.getEntry(keyAlias, null)
        if (existing is KeyStore.SecretKeyEntry) {
            return existing.secretKey
        }
        val keyGenerator = KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES,
            keyStoreProvider,
        )
        val spec = KeyGenParameterSpec.Builder(
            keyAlias,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        keyGenerator.init(spec)
        return keyGenerator.generateKey()
    }

    private fun writeEncrypted(storageKey: String, plainText: String) {
        val cipher = Cipher.getInstance(transformation)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateSecretKey())
        val iv = cipher.iv
        val encrypted = cipher.doFinal(plainText.toByteArray(Charsets.UTF_8))
        val encodedIv = Base64.encodeToString(iv, Base64.NO_WRAP)
        val encodedData = Base64.encodeToString(encrypted, Base64.NO_WRAP)
        getSharedPreferences(prefsName, Context.MODE_PRIVATE)
            .edit()
            .putString(storageKey, "$encodedIv:$encodedData")
            .apply()
    }

    private fun readEncrypted(storageKey: String): String? {
        val raw = getSharedPreferences(prefsName, Context.MODE_PRIVATE)
            .getString(storageKey, null) ?: return null
        val parts = raw.split(":")
        if (parts.size != 2) return null
        val iv = Base64.decode(parts[0], Base64.NO_WRAP)
        val cipherBytes = Base64.decode(parts[1], Base64.NO_WRAP)
        val cipher = Cipher.getInstance(transformation)
        val spec = GCMParameterSpec(128, iv)
        cipher.init(Cipher.DECRYPT_MODE, getOrCreateSecretKey(), spec)
        val decrypted = cipher.doFinal(cipherBytes)
        return String(decrypted, Charsets.UTF_8)
    }
}
