package me.faynx.streamx.data

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

data class AccountUiState(
    val loading: Boolean = true,
    val session: AuthSession? = null,
    val message: String? = null,
    val error: String? = null,
)

class AccountViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = FirebaseAuthRepository(application.applicationContext)
    private val mutableState = MutableStateFlow(AccountUiState())
    val state: StateFlow<AccountUiState> = mutableState

    init {
        viewModelScope.launch {
            try {
                mutableState.value = AccountUiState(
                    loading = false,
                    session = repository.restoreSession(),
                )
            } catch (error: Exception) {
                mutableState.value = AccountUiState(
                    loading = false,
                    error = error.message ?: "Could not restore the saved sign-in.",
                )
            }
        }
    }

    fun signIn(email: String, password: String) {
        authenticate { repository.signIn(email, password) }
    }

    fun signUp(email: String, password: String, displayName: String) {
        authenticate { repository.signUp(email, password, displayName) }
    }

    fun sendPasswordReset(email: String) {
        viewModelScope.launch {
            mutableState.value = mutableState.value.copy(
                loading = true,
                message = null,
                error = null,
            )
            try {
                repository.sendPasswordReset(email)
                mutableState.value = mutableState.value.copy(
                    loading = false,
                    message = "Password reset email sent.",
                )
            } catch (error: Exception) {
                mutableState.value = mutableState.value.copy(
                    loading = false,
                    error = error.message ?: "Could not send the password reset email.",
                )
            }
        }
    }

    fun signOut() {
        repository.signOut()
        mutableState.value = AccountUiState(loading = false, message = "You are signed out.")
    }

    private fun authenticate(action: suspend () -> AuthSession) {
        viewModelScope.launch {
            mutableState.value = mutableState.value.copy(
                loading = true,
                message = null,
                error = null,
            )
            try {
                mutableState.value = AccountUiState(
                    loading = false,
                    session = action(),
                    message = "Signed in successfully.",
                )
            } catch (error: Exception) {
                mutableState.value = mutableState.value.copy(
                    loading = false,
                    error = error.message ?: "Authentication failed. Try again.",
                )
            }
        }
    }
}
