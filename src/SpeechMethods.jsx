import { NativeModules, NativeEventEmitter } from 'react-native';

const { SpeechNativeModule } = NativeModules;
const eventEmitter = new NativeEventEmitter(SpeechNativeModule);

let onPartialResultListener;
let onFinalResultListener;
let onRecognitionStartListener;
let onRecognitionStopListener;
let onCancelledListener;

const startRecognition = async () => {
  try {
    const hasPermission = await SpeechNativeModule.checkPermissions();
    if (hasPermission) {
      SpeechNativeModule.startContinuousRecognition();
      
      // Set up event listeners
      onPartialResultListener = eventEmitter.addListener('onPartialResult', (text) => {
        console.log('Partial Result:', text);
        // Update your UI with the partial text
      });

      onFinalResultListener = eventEmitter.addListener('onFinalResult', (text) => {
        console.log('Final Result:', text);
        // Update your UI with the final text, e.g., appending it to a full transcript
      });
      
      // You can add listeners for other events as well
      onRecognitionStartListener = eventEmitter.addListener('onRecognitionStart', (message) => {
        console.log('Recognition started:', message);
      });

      onRecognitionStopListener = eventEmitter.addListener('onRecognitionStop', (message) => {
        console.log('Recognition stopped:', message);
        // Clean up listeners when done
        onPartialResultListener.remove();
        onFinalResultListener.remove();
      });

    } else {
      // Handle the case where permissions are not granted.
      // You'll need to implement the permission request logic on the React Native side.
      console.warn("Permissions not granted.");
    }
  } catch (error) {
    console.error("Failed to start recognition", error);
  }
};

const stopRecognition = () => {
  SpeechNativeModule.stopContinuousRecognition();
};

export { startRecognition, stopRecognition };