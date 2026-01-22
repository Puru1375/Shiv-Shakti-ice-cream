import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ImageBackground } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = 'http://10.131.92.37:5000/api/auth/update-profile'; // ⚠️ USE YOUR IP

export default function SetupProfileScreen({ navigation, route }) {
  const { user } = route.params; // Passed from Login
  const [formData, setFormData] = useState({
    name: user.name || '',
    city: user.city || '',
    state: user.state || 'Gujarat',
    pincode: user.pincode || ''
  });

  const handleSave = async () => {
    if(!formData.name || !formData.city || !formData.pincode) {
      return Alert.alert("Missing Info", "Please fill all fields");
    }

    try {
      const res = await axios.put(API_URL, { userId: user._id, ...formData });
      // Update Local Storage
      await AsyncStorage.setItem('user', JSON.stringify(res.data));
      // Go to App
      navigation.replace('Main'); 
    } catch (error) {
      Alert.alert("Error", "Could not save profile");
    }
  };

  return (
    <ImageBackground source={{uri: 'https://i.pinimg.com/736x/87/11/1d/87111dd9577749ae13093231d5336653.jpg'}} style={styles.bg}>
      <View style={styles.container}>
        <Text style={styles.title}>Welcome to Shiv Shakti 🍦</Text>
        <Text style={styles.sub}>Let's get to know you better</Text>

        <TextInput placeholder="Full Name" style={styles.input} value={formData.name} onChangeText={t=>setFormData({...formData, name: t})} />
        <TextInput placeholder="City / Village" style={styles.input} value={formData.city} onChangeText={t=>setFormData({...formData, city: t})} />
        <TextInput placeholder="State" style={styles.input} value={formData.state} onChangeText={t=>setFormData({...formData, state: t})} />
        <TextInput placeholder="Pincode / Location Code" keyboardType="numeric" style={styles.input} value={formData.pincode} onChangeText={t=>setFormData({...formData, pincode: t})} />

        <TouchableOpacity style={styles.btn} onPress={handleSave}>
          <Text style={styles.btnText}>Start Ordering</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent:'center' },
  container: { margin: 20, backgroundColor: 'rgba(255,255,255,0.9)', padding: 20, borderRadius: 20 },
  title: { fontSize: 24, fontWeight:'bold', color: '#2196f3', textAlign:'center' },
  sub: { textAlign:'center', color:'#666', marginBottom: 20 },
  input: { backgroundColor:'white', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth:1, borderColor:'#ddd' },
  btn: { backgroundColor: '#2196f3', padding: 15, borderRadius: 10, alignItems:'center' },
  btnText: { color:'white', fontWeight:'bold', fontSize: 18 }
});