import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// ⚠️ REPLACE THIS WITH YOUR COMPUTER'S IP ADDRESS
const API_URL = 'http://10.131.92.37:5000/api/auth/login'; 

export default function LoginScreen({ navigation }) {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1); // 1 = Mobile, 2 = OTP

  const handleSendOtp = () => {
    if (mobile.length < 10) return Alert.alert('Error', 'Enter valid number');
    setStep(2); // Fake OTP sent
    Alert.alert('OTP Sent', 'Your OTP is 1234');
  };

  const handleVerify = async () => {
    if (otp !== '1234') return Alert.alert('Error', 'Wrong OTP');

    try {
     const res = await axios.post(API_URL, { mobileNumber: mobile });
  const userData = res.data; // Get user data from response

  await AsyncStorage.setItem('user', JSON.stringify(userData));

        if (userData.role === 'delivery') {
  navigation.replace('DeliveryDashboard');
} else if (!userData.name || userData.name === '') {
  // If name is missing, go to Setup
  navigation.replace('SetupProfile', { user: userData }); // Add this to Stack in App.js
} else {
  navigation.replace('Main');
}

    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not connect to server');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🍦 Shiv Shakti Ice Cream</Text>
      
      {step === 1 ? (
        <>
          <TextInput 
            placeholder="Mobile Number" 
            keyboardType="phone-pad"
            style={styles.input} 
            value={mobile} 
            onChangeText={setMobile} 
          />
          <TouchableOpacity style={styles.btn} onPress={handleSendOtp}>
            <Text style={styles.btnText}>Send OTP</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput 
            placeholder="Enter OTP (1234)" 
            keyboardType="numeric" 
            style={styles.input} 
            value={otp} 
            onChangeText={setOtp} 
          />
          <TouchableOpacity style={styles.btn} onPress={handleVerify}>
            <Text style={styles.btnText}>Verify & Login</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f7fa' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 30, textAlign: 'center', color: '#2196f3' },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 18 },
  btn: { backgroundColor: '#2196f3', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
