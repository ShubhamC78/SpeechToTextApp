package com.speechtotextapp

import android.Manifest
import android.content.pm.PackageManager
import android.util.Log
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import com.microsoft.cognitiveservices.speech.SpeechConfig
import com.microsoft.cognitiveservices.speech.SpeechRecognizer
import com.microsoft.cognitiveservices.speech.audio.AudioConfig
import com.microsoft.cognitiveservices.speech.ResultReason
import java.lang.Exception

class SpeechNativeModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    private var recognizer: SpeechRecognizer? = null

    // Using a companion object for constants is the idiomatic Kotlin way
    companion object {
        private const val MODULE_NAME = "SpeechNativeModule"
        private const val SPEECH_KEY = "8qSncfNGkmQXjreOWu1iQW1xkLnq3NLEOQzCFEfe4E383PLgHp0vJQQJ99BGAC1i4TkXJ3w3AAAYACOG54e7"
        private const val SPEECH_REGION = "centralus"
        private const val PERMISSIONS_REQUEST_CODE = 5
    }

    override fun getName(): String {
        return MODULE_NAME
    }

    // A React Native method to check if permissions are granted.
    @ReactMethod
    fun checkPermissions(promise: Promise) {
        val hasPermissions = checkPermissionStatus()
        promise.resolve(hasPermissions)
    }

    // Helper function to check the actual permission status.
    private fun checkPermissionStatus(): Boolean {
        val audioPermission = ContextCompat.checkSelfPermission(
            reactApplicationContext, Manifest.permission.RECORD_AUDIO
        )
        val internetPermission = ContextCompat.checkSelfPermission(
            reactApplicationContext, Manifest.permission.INTERNET
        )
        return audioPermission == PackageManager.PERMISSION_GRANTED && internetPermission == PackageManager.PERMISSION_GRANTED
    }

    // A React Native method to start continuous recognition.
    @ReactMethod
    fun startContinuousRecognition() {
        try {
            if (recognizer != null) {
                // If recognizer is already running, stop it first.
                stopContinuousRecognition()
            }

            val speechConfig = SpeechConfig.fromSubscription(SPEECH_KEY, SPEECH_REGION)
            speechConfig.speechRecognitionLanguage = "en-US"
            val audioConfig = AudioConfig.fromDefaultMicrophoneInput()

            recognizer = SpeechRecognizer(speechConfig, audioConfig)

            // Emit real-time, partial recognition text.
            recognizer?.recognizing?.addEventListener { _, speechRecognitionEventArgs ->
                val text = speechRecognitionEventArgs.result.text
                Log.i(MODULE_NAME, "RECOGNIZING: $text")
                sendEvent("onPartialResult", text)
            }

            // Emit final, recognized text.
            recognizer?.recognized?.addEventListener { _, speechRecognitionEventArgs ->
                val result = speechRecognitionEventArgs.result
                if (result.reason == ResultReason.RecognizedSpeech) {
                    val recognizedText = result.text
                    Log.i(MODULE_NAME, "RECOGNIZED: $recognizedText")
                    sendEvent("onFinalResult", recognizedText)
                } else if (result.reason == ResultReason.NoMatch) {
                    Log.e(MODULE_NAME, "NoMatch")
                    sendEvent("onNoMatch", "")
                }
            }

            // Emit an event when the session is canceled.
            recognizer?.canceled?.addEventListener { _, speechRecognitionCanceledEventArgs ->
                Log.e(MODULE_NAME, "CANCELED: ${speechRecognitionCanceledEventArgs.errorDetails}")
                sendEvent("onCancelled", speechRecognitionCanceledEventArgs.errorDetails)
                stopContinuousRecognition()
            }

            // Start the recognition process.
            recognizer?.startContinuousRecognitionAsync()
            sendEvent("onRecognitionStart", "Listening...")

        } catch (e: Exception) {
            Log.e(MODULE_NAME, "Error initializing speech recognition: ${e.message}")
            sendEvent("onError", e.message ?: "An unknown error occurred.")
        }
    }

    // A React Native method to stop continuous recognition.
    @ReactMethod
    fun stopContinuousRecognition() {
        recognizer?.stopContinuousRecognitionAsync()?.get()
        recognizer?.close()
        recognizer = null
        sendEvent("onRecognitionStop", "Recognition stopped.")
    }

    // A helper method to send events back to the React Native app.
    private fun sendEvent(eventName: String, params: String?) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }
}