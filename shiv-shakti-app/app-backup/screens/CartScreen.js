import React, { useContext, useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert, Image, StyleSheet, ScrollView } from 'react-native';
import { CartContext } from '../context/CartContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://10.17.178.37:5000/api/orders';

export default function CartScreen({ navigation }) {
  const { cart, totalPrice, clearCart } = useContext(CartContext);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Get logged in user details
    AsyncStorage.getItem('user').then(data => setUser(JSON.parse(data)));
  }, []);

  const handleOrder = async () => {
    if (!address) return Alert.alert('Missing Address', 'Please enter delivery address');
    if (cart.length === 0) return;

    const orderData = {
      userId: user._id,
      items: cart.map(i => ({ productId: i._id, quantity: i.quantity, price: i.price })),
      totalAmount: totalPrice,
      address,
      paymentMethod
    };

    try {
      await axios.post(API_URL, orderData);
      Alert.alert('Success', 'Order Placed Successfully! 🎉');
      clearCart();
      navigation.navigate('Home');
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    }
  };

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 22, fontWeight: 'bold', marginBottom: 20 }}>Your Order</Text>

      {cart.map((item, index) => (
        <View key={index} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 10 }}>
          <Text style={{ fontSize: 16 }}>{item.quantity} x {item.name}</Text>
          <Text style={{ fontWeight: 'bold' }}>₹{item.price * item.quantity}</Text>
        </View>
      ))}

      <Text style={{ fontSize: 20, fontWeight: 'bold', marginVertical: 20, textAlign: 'right' }}>Total: ₹{totalPrice}</Text>

      <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Delivery Address:</Text>
      <TextInput 
        placeholder="Village name, near landmark..." 
        style={styles.input} 
        multiline 
        value={address}
        onChangeText={setAddress}
      />

      <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Payment Method:</Text>
      <View style={{ flexDirection: 'row', marginBottom: 20 }}>
        <TouchableOpacity onPress={() => setPaymentMethod('Cash')} style={[styles.payBtn, paymentMethod === 'Cash' && styles.selected]}>
          <Text>Cash (COD)</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setPaymentMethod('UPI')} style={[styles.payBtn, paymentMethod === 'UPI' && styles.selected]}>
          <Text>UPI (Online)</Text>
        </TouchableOpacity>
      </View>

      {paymentMethod === 'UPI' && (
        <View style={{ alignItems: 'center', marginBottom: 20 }}>
          <Text style={{ color: 'blue', marginBottom: 10 }}>Scan to Pay ₹{totalPrice}</Text>
          {/* Replace uri below with your real QR Code Image URL */}
          <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg' }} style={{ width: 150, height: 150 }} />
        </View>
      )}

      <TouchableOpacity style={styles.confirmBtn} onPress={handleOrder}>
        <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>Confirm Order</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 5, padding: 10, marginBottom: 20, height: 60 },
  payBtn: { flex: 1, padding: 15, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', marginRight: 10, borderRadius: 5 },
  selected: { backgroundColor: '#e3f2fd', borderColor: '#2196f3' },
  confirmBtn: { backgroundColor: '#28a745', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 40 }
});