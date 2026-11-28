package me.faynx.streamx.data

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import me.faynx.streamx.BuildConfig
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

data class AuthSession(
    val email: String,
    val displayName: String,
    val idToken: String,
    val refreshToken: String,
)

class FirebaseAuthRepository(context: Context) {
    private val tokenStore = EncryptedRefreshTokenStore(
        context.applicationContext.getSharedPreferences("faynx_auth", Context.MODE_PRIVATE),
    )

    suspend fun signIn(email: String, password: String): AuthSession {
        requireCredentials(email, password)
        val result = postJson(
            "identitytoolkit.googleapis.com/v1/accounts:signInWithPassword",
            JSONObject()
                .put("email", email.trim())
                .put("password", password)
                .put("returnSecureToken", true),
        )
        return sessionFromAccount(result).also { tokenStore.save(it.refreshToken) }
    }

    suspend fun signUp(email: String, password: String, displayName: String): AuthSession {
        requireCredentials(email, password)
        if (password.length < 6) throw IOException("Use a password with at least 6 characters.")
        val created = postJson(
            "identitytoolkit.googleapis.com/v1/accounts:signUp",
            JSONObject()
                .put("email", email.trim())
                .put("password", password)
                .put("returnSecureToken", true),
        )
        val updated = if (displayName.isNotBlank()) {
            postJson(
                "identitytoolkit.googleapis.com/v1/accounts:update",
                JSONObject()
                    .put("idToken", created.optString("idToken"))
                    .put("displayName", displayName.trim())
                    .put("returnSecureToken", true),
            )
        } else {
            created
        }
        return sessionFromAccount(updated).also { tokenStore.save(it.refreshToken) }
    }

    suspend fun restoreSession(): AuthSession? {
        val savedRefreshToken = tokenStore.load() ?: return null
        val response = postForm(
            "securetoken.googleapis.com/v1/token",
            mapOf(
                "grant_type" to "refresh_token",
                "refresh_token" to savedRefreshToken,
            ),
        )
        val idToken = response.optString("access_token")
        val refreshToken = response.optString("refresh_token")
        if (idToken.isBlank() || refreshToken.isBlank()) {
            throw IOException("Could not restore the saved sign-in. Please sign in again.")
        }
        val user = postJson(
            "identitytoolkit.googleapis.com/v1/accounts:lookup",
            JSONObject().put("idToken", idToken),
        ).optJSONArray("users")?.optJSONObject(0)
            ?: throw IOException("Could not load the signed-in account.")
        return AuthSession(
            email = user.optString("email"),
            displayName = user.optString("displayName"),
            idToken = idToken,
            refreshToken = refreshToken,
        ).also { tokenStore.save(it.refreshToken) }
    }

    suspend fun sendPasswordReset(email: String) {
        if (email.isBlank()) throw IOException("Enter your email address first.")
        postJson(
            "identitytoolkit.googleapis.com/v1/accounts:sendOobCode",
            JSONObject()
                .put("requestType", "PASSWORD_RESET")
                .put("email", email.trim()),
        )
    }

    fun signOut() {
        tokenStore.clear()
    }

    private fun sessionFromAccount(json: JSONObject): AuthSession {
        val idToken = json.optString("idToken")
        val refreshToken = json.optString("refreshToken")
        if (idToken.isBlank() || refreshToken.isBlank()) {
            throw IOException("Firebase did not return a valid sign-in session.")
        }
        return AuthSession(
            email = json.optString("email"),
            displayName = json.optString("displayName"),
            idToken = idToken,
            refreshToken = refreshToken,
        )
    }

    private suspend fun postJson(path: String, body: JSONObject): JSONObject =
        withContext(Dispatchers.IO) {
            val key = requireApiKey()
            val connection = openConnection("https://$path?key=${encode(key)}")
            try {
                connection.setRequestProperty("Content-Type", "application/json")
                connection.outputStream.bufferedWriter(Charsets.UTF_8).use { it.write(body.toString()) }
                readResponse(connection)
            } finally {
                connection.disconnect()
            }
        }

    private suspend fun postForm(path: String, values: Map<String, String>): JSONObject =
        withContext(Dispatchers.IO) {
            val key = requireApiKey()
            val connection = openConnection("https://$path?key=${encode(key)}")
            try {
                connection.setRequestProperty(
                    "Content-Type",
                    "application/x-www-form-urlencoded",
                )
                val body = values.entries.joinToString("&") { (name, value) ->
                    "${encode(name)}=${encode(value)}"
                }
                connection.outputStream.bufferedWriter(Charsets.UTF_8).use { it.write(body) }
                readResponse(connection)
            } finally {
                connection.disconnect()
            }
        }

    private fun openConnection(url: String): HttpURLConnection =
        (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 12_000
            readTimeout = 15_000
            doOutput = true
            setRequestProperty("Accept", "application/json")
        }

    private fun readResponse(connection: HttpURLConnection): JSONObject {
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val response = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
        val json = runCatching { JSONObject(response) }.getOrNull()
        if (status !in 200..299) {
            val code = json?.optJSONObject("error")?.optString("message").orEmpty()
            throw IOException(authErrorMessage(code, status))
        }
        return json ?: throw IOException("Firebase returned an unreadable response.")
    }

    private fun requireApiKey(): String {
        val key = BuildConfig.FIREBASE_API_KEY.trim()
        if (key.isEmpty() || key.startsWith("your_")) {
            throw IOException("Add FIREBASE_API_KEY to android/local.properties to enable sign-in.")
        }
        return key
    }

    private fun requireCredentials(email: String, password: String) {
        if (email.isBlank() || password.isBlank()) {
            throw IOException("Enter both your email address and password.")
        }
    }

    private fun authErrorMessage(code: String, status: Int): String = when (code) {
        "EMAIL_EXISTS" -> "An account with this email already exists."
        "EMAIL_NOT_FOUND", "INVALID_PASSWORD", "INVALID_LOGIN_CREDENTIALS" ->
            "Email or password is incorrect."
        "INVALID_EMAIL" -> "Enter a valid email address."
        "WEAK_PASSWORD" -> "Use a stronger password with at least 6 characters."
        "USER_DISABLED" -> "This account has been disabled."
        "TOO_MANY_ATTEMPTS_TRY_LATER" -> "Too many attempts. Try again later."
        else -> "Firebase sign-in failed (HTTP $status). Check the app configuration and try again."
    }

    private fun encode(value: String): String = URLEncoder.encode(value, Charsets.UTF_8.name())
}

private class EncryptedRefreshTokenStore(
    private val preferences: android.content.SharedPreferences,
) {
    private val keyAlias = "faynx_firebase_refresh_token"
    private val valueKey = "encrypted_refresh_token"

    fun save(refreshToken: String) {
        try {
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.ENCRYPT_MODE, secretKey())
            val ciphertext = cipher.doFinal(refreshToken.toByteArray(Charsets.UTF_8))
            val encoded = cipher.iv + ciphertext
            preferences.edit()
                .putString(valueKey, Base64.encodeToString(encoded, Base64.NO_WRAP))
                .apply()
        } catch (_: Exception) {
            throw IOException("Could not securely save the sign-in on this device.")
        }
    }

    fun load(): String? {
        val savedValue = preferences.getString(valueKey, null) ?: return null
        try {
            val decoded = Base64.decode(savedValue, Base64.NO_WRAP)
            if (decoded.size <= GCM_IV_LENGTH) {
                throw IOException("Saved sign-in data is invalid. Please sign in again.")
            }
            val iv = decoded.copyOfRange(0, GCM_IV_LENGTH)
            val ciphertext = decoded.copyOfRange(GCM_IV_LENGTH, decoded.size)
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, secretKey(), GCMParameterSpec(128, iv))
            return cipher.doFinal(ciphertext).toString(Charsets.UTF_8)
        } catch (_: Exception) {
            throw IOException("Could not read the saved sign-in. Please sign in again.")
        }
    }

    fun clear() {
        preferences.edit().remove(valueKey).apply()
    }

    private fun secretKey(): SecretKey {
        val keyStore = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (keyStore.getKey(keyAlias, null) as? SecretKey)?.let { return it }

        val generator = KeyGenerator.getInstance(
            KeyProperties.KEY_ALGORITHM_AES,
            "AndroidKeyStore",
        )
        generator.init(
            KeyGenParameterSpec.Builder(
                keyAlias,
                KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT,
            )
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build(),
        )
        return generator.generateKey()
    }

    private companion object {
        const val GCM_IV_LENGTH = 12
    }
}
