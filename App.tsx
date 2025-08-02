/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { NewAppScreen } from '@react-native/new-app-screen';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import { NativeModules } from 'react-native';
import SpeechToTextScreen from './src/SpeechToTextScreen';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  NativeModules.MyNativeModule.sayHello('Testing Shubham').then((msg: any) => {
    console.log(msg + 'Shubham'); // "Hello, Arma from Kotlin!"
  });
  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <SpeechToTextScreen />
      {/* <NewAppScreen templateFileName="App.tsx" /> */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
