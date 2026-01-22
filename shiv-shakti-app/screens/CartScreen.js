import React, { useContext, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, Image, StyleSheet, ScrollView, Modal } from 'react-native';
import { CartContext } from '../context/CartContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from '@expo/vector-icons/Ionicons';
import Toast from 'react-native-toast-message';


// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://10.131.92.37:5000/api/orders';

export default function CartScreen({ navigation }) {
  const { cart, totalPrice, clearCart, addToCart, decreaseQuantity, removeFromCart } = useContext(CartContext);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [user, setUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('user').then((data) => {
      const userData = JSON.parse(data);
      setUser(userData);
      setAddress(userData?.address || '');
      setCity(userData?.city || '');
      setState(userData?.state || '');
      setPincode(userData?.pincode || '');
    });
  }, []);

  const handleOrder = async () => {
    if (!address) return Alert.alert('Missing Address', 'Please enter delivery address');
    if (cart.length === 0) return;
    if (!user?._id) return Alert.alert('User missing', 'Please login again.');

    const orderData = {
      userId: user._id,
      items: cart.map(i => ({ productId: i._id, quantity: i.quantity, price: i.price })),
      totalAmount: totalPrice,
      address: `${address}, ${city}, ${state}, ${pincode}`,
      paymentMethod
    };

    try {
      await axios.post(API_URL, orderData);
      Toast.show({
        type: 'success',
        text1: 'Order Placed! 🍦',
        text2: 'Sit back and relax.'
      });
      clearCart();
      navigation.navigate('HomeTab');
    } catch (error) {
      Alert.alert('Error', 'Failed to place order');
    }
  };

  React.useLayoutEffect(() => {
  navigation.setOptions({
    headerRight: () => (
      <TouchableOpacity onPress={clearCart} style={{marginRight: 10}}>
         <Ionicons name="trash-outline" size={24} color="white" />
      </TouchableOpacity>
    ),
  });
}, [navigation]);

  if (cart.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Ionicons name="cart-outline" size={80} color="#ddd" />
        <Text style={styles.emptyTitle}>Your Cart is Empty</Text>
        <Text style={styles.emptySubtitle}>Looks like you haven't added any ice cream yet.</Text>

        <TouchableOpacity
          onPress={() => navigation.navigate('HomeTab')}
          style={styles.emptyCta}
        >
          <Text style={styles.emptyCtaText}>Go to Menu</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: '#f5f7fa' }}>
      <Text style={styles.sectionHeader}>Your Order</Text>

      {cart.map((item, index) => (
        <View key={index} style={styles.cartItem}>
          <Image source={{ uri: item.image }} style={styles.itemImage} />
          <View style={styles.itemDetails}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>₹{item.price}</Text>
          </View>

          {/* Quantity Controls */}
          <View style={{flexDirection:'row', alignItems:'center'}}>
            <TouchableOpacity onPress={() => decreaseQuantity(item._id)} style={styles.qtyBtn}>
              <Text style={{fontSize:18, fontWeight:'bold'}}>-</Text>
            </TouchableOpacity>

            <Text style={{marginHorizontal: 10, fontWeight:'bold', fontSize:16}}>{item.quantity}</Text>

            <TouchableOpacity onPress={() => addToCart(item)} style={styles.qtyBtn}>
              <Text style={{fontSize:18, fontWeight:'bold'}}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}

      <Text style={styles.totalText}>Total: ₹{totalPrice}</Text>

      <Text style={styles.label}>Delivery Address:</Text>
      
      {isEditingAddress ? (
        <View style={styles.addressEditForm}>
          <TextInput 
            style={styles.addressInput}
            placeholder="Address"
            value={address}
            onChangeText={setAddress}
            placeholderTextColor="#999"
          />
          <TextInput 
            style={styles.addressInput}
            placeholder="City"
            value={city}
            onChangeText={setCity}
            placeholderTextColor="#999"
          />
          <TextInput 
            style={styles.addressInput}
            placeholder="State"
            value={state}
            onChangeText={setState}
            placeholderTextColor="#999"
          />
          <TextInput 
            style={styles.addressInput}
            placeholder="Pincode"
            value={pincode}
            onChangeText={setPincode}
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
          <View style={styles.editBtnRow}>
            <TouchableOpacity onPress={() => setIsEditingAddress(false)} style={styles.saveAddressBtn}>
              <Text style={styles.saveAddressText}>Done</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsEditingAddress(false)} style={styles.cancelAddressBtn}>
              <Text style={styles.cancelAddressText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity onPress={() => setIsEditingAddress(true)} style={styles.addressDisplay}>
          <View style={styles.addressInfo}>
            <Text style={styles.addressLine}><Text style={styles.addressLabel}>Address:</Text> {address}</Text>
            <Text style={styles.addressLine}><Text style={styles.addressLabel}>City:</Text> {city}</Text>
            <Text style={styles.addressLine}><Text style={styles.addressLabel}>State:</Text> {state}</Text>
            <Text style={styles.addressLine}><Text style={styles.addressLabel}>Pincode:</Text> {pincode}</Text>
          </View>
          <Ionicons name="pencil" size={20} color="#00bcd4" />
        </TouchableOpacity>
      )}

      <Text style={styles.label}>Payment Method:</Text>
      <View style={styles.payRow}>
        <TouchableOpacity onPress={() => setPaymentMethod('Cash')} style={[styles.payBtn, paymentMethod === 'Cash' && styles.selected]}>
          <Text>Cash (COD)</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setPaymentMethod('UPI')} style={[styles.payBtn, paymentMethod === 'UPI' && styles.selected]}>
          <Text>UPI (Online)</Text>
        </TouchableOpacity>
      </View>

      {paymentMethod === 'UPI' && (
        <View style={styles.qrBlock}>
          <Text style={styles.qrLabel}>Scan to Pay ₹{totalPrice}</Text>
          {/* Replace uri below with your real QR Code Image URL */}
          <Image source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg' }} style={styles.qrImage} />
        </View>
      )}

      <TouchableOpacity style={styles.confirmBtn} onPress={handleOrder}>
        <Text style={styles.confirmText}>Confirm Order</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sectionHeader: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  cartItem: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, borderRadius: 10, marginBottom: 10, alignItems: 'center', elevation: 2, borderWidth: 1, borderColor: '#eee' },
  itemImage: { width: 60, height: 60, borderRadius: 8, marginRight: 12 },
  itemDetails: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemPrice: { color: '#4caf50', marginTop: 5 },
  qtyBtn: { backgroundColor: '#f0f0f0', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 10 },
  orderText: { fontSize: 16 },
  orderAmount: { fontWeight: 'bold' },
  totalText: { fontSize: 20, fontWeight: 'bold', marginVertical: 20, textAlign: 'right' },
  label: { fontWeight: 'bold', marginBottom: 10, fontSize: 16 },
  addressDisplay: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14, marginBottom: 20, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  addressInfo: { flex: 1, marginRight: 10 },
  addressLine: { fontSize: 13, color: '#555', marginBottom: 6, lineHeight: 20 },
  addressLabel: { fontWeight: '600', color: '#333' },
  addressEditForm: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 12, marginBottom: 20 },
  addressInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, marginBottom: 10, fontSize: 14, color: '#333' },
  editBtnRow: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  saveAddressBtn: { backgroundColor: '#4caf50', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  saveAddressText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  cancelAddressBtn: { backgroundColor: '#dc3545', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  cancelAddressText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 14, marginBottom: 20 },
  inputText: { marginTop: 2 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalCard: { backgroundColor: 'white', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  modalItem: { padding: 15, borderBottomWidth: 1, borderColor: '#eee' },
  modalCancel: { marginTop: 20, alignItems: 'center' },
  payRow: { flexDirection: 'row', marginBottom: 20 },
  payBtn: { flex: 1, padding: 15, borderWidth: 1, borderColor: '#ddd', alignItems: 'center', marginRight: 10, borderRadius: 5 },
  selected: { backgroundColor: '#e3f2fd', borderColor: '#2196f3' },
  qrBlock: { alignItems: 'center', marginBottom: 20 },
  qrLabel: { color: 'blue', marginBottom: 10 },
  qrImage: { width: 150, height: 150 },
  confirmBtn: { backgroundColor: '#4caf50', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  confirmText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f7fa', paddingHorizontal: 20 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginTop: 20, color: '#555' },
  emptySubtitle: { color: '#888', marginTop: 5, textAlign: 'center' },
  emptyCta: { marginTop: 30, backgroundColor: '#4caf50', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 25 },
  emptyCtaText: { color: 'white', fontWeight: 'bold' }
});
