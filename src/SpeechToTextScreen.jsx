import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  StyleSheet,
  NativeModules,
  NativeEventEmitter,
  PermissionsAndroid,
  SafeAreaView,
  ScrollView
} from 'react-native';


const { SpeechNativeModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(SpeechNativeModule);

const SpeechToTextScreen = () => {
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [partialText, setPartialText] = useState('');
  const [fullTranscript, setFullTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Function to request Android microphone permission
  const requestMicrophonePermission = async () => {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: "Microphone Permission",
          message: "This app needs access to your microphone to enable speech recognition.",
          buttonNeutral: "Ask Me Later",
          buttonNegative: "Cancel",
          buttonPositive: "OK",
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  // Start the recognition process
  const startRecognition = async () => {
    setErrorMessage(''); // Clear any previous errors

    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      setErrorMessage('Microphone permission denied.');
      return;
    }

    try {
      await SpeechNativeModule.startContinuousRecognition();
      setIsRecognizing(true);
    } catch (e) {
      console.error('Failed to start recognition:', e);
      setErrorMessage(`Failed to start recognition: ${e.message}`);
      setIsRecognizing(false);
    }
  };

  // Stop the recognition process
  const stopRecognition = () => {
    try {
      SpeechNativeModule.stopContinuousRecognition();
      setIsRecognizing(false);
    } catch (e) {
      console.error('Failed to stop recognition:', e);
      setErrorMessage(`Failed to stop recognition: ${e.message}`);
    }
  };

  // Set up and clean up event listeners
  useEffect(() => {
    const onPartialResult = eventEmitter.addListener('onPartialResult', (text) => {
      setPartialText(text);
    });

    const onFinalResult = eventEmitter.addListener('onFinalResult', (text) => {
      setFullTranscript(prevTranscript => prevTranscript + text + ' ');
      setPartialText(''); // Clear partial text after a final result is received
    });

    const onRecognitionStart = eventEmitter.addListener('onRecognitionStart', (message) => {
      console.log('Recognition started:', message);
      setPartialText('Listening...');
      setIsRecognizing(true);
    });

    const onRecognitionStop = eventEmitter.addListener('onRecognitionStop', (message) => {
      console.log('Recognition stopped:', message);
      setPartialText('');
      setIsRecognizing(false);
    });

    const onError = eventEmitter.addListener('onError', (message) => {
      console.error('Native module error:', message);
      setErrorMessage(`Native error: ${message}`);
      setIsRecognizing(false);
    });

    const onCancelled = eventEmitter.addListener('onCancelled', (message) => {
        console.warn('Recognition cancelled:', message);
        setErrorMessage(`Recognition cancelled: ${message}`);
        setIsRecognizing(false);
    });

    return () => {
      onPartialResult.remove();
      onFinalResult.remove();
      onRecognitionStart.remove();
      onRecognitionStop.remove();
      onError.remove();
      onCancelled.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Speech To Text</Text>
      
      <ScrollView style={styles.transcriptContainer}>
        <Text  style={styles.fullTranscriptText}>{fullTranscript}</Text>
        <Text style={styles.partialText}>{partialText}</Text>
      </ScrollView>

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <Button
        title={isRecognizing ? 'Stop Recognition' : 'Start Recognition'}
        onPress={isRecognizing ? stopRecognition : startRecognition}
        color={isRecognizing ? '#e74c3c' : '#2ecc71'}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#34495e',
  },
  transcriptContainer: {
    flex: 1,
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    borderColor: '#ddd',
    borderWidth: 1,
  },
  fullTranscriptText: {
    fontSize: 18,
    color: '#34495e',
    marginBottom: 10,
  },
  partialText: {
    fontSize: 16,
    color: '#7f8c8d',
    fontStyle: 'italic',
  },
  errorText: {
    color: '#e74c3c',
    marginBottom: 10,
    textAlign: 'center',
  },
});

export default SpeechToTextScreen;