import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import axios from 'axios';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator } from 'react-native';

// ⚠️ YOUR IP
const API_URL = 'http://10.131.92.37:5000/api';

export default function DeliveryScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDeliveries = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders/delivery/pending`);
      setOrders(res.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDeliveries();
    // Auto refresh every 15 seconds
    const interval = setInterval(fetchDeliveries, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
  return (
    <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
      <ActivityIndicator size="large" color="#2196f3" />
      <Text style={{marginTop:10, color:'#888'}}>Loading fresh ice cream... 🍦</Text>
    </View>
  );
}

  const markDelivered = async (orderId) => {
    try {
      await axios.put(`${API_URL}/orders/${orderId}`, { status: 'Delivered' });
      Alert.alert("Success", "Order Delivered! Cash Collected. 💰");
      fetchDeliveries(); // Remove from list
    } catch (error) {
      Alert.alert("Error", "Could not update status");
    }
  };

  const callCustomer = (mobile) => {
    Linking.openURL(`tel:${mobile}`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🏍️ Delivery Dashboard</Text>
      <Text style={styles.subHeader}>{orders.length} Active Deliveries</Text>

      <FlatList
        data={orders}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.oid}>Order #{item._id.slice(-4)}</Text>
              <Text style={styles.price}>Collect: ₹{item.totalAmount}</Text>
            </View>

            <Text style={styles.address}>📍 {item.address}</Text>
            
            <View style={styles.customerRow}>
              <Text style={{fontWeight:'bold'}}>{item.userId?.name || "Customer"}</Text>
              <TouchableOpacity onPress={() => callCustomer(item.userId?.mobileNumber)} style={styles.callBtn}>
                <Ionicons name="call" size={18} color="white" />
                <Text style={{color:'white', marginLeft:5}}>Call</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.completeBtn} onPress={() => markDelivered(item._id)}>
              <Text style={styles.btnText}>✅ Mark Delivered & Collected</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f4f4f9' },
  header: { fontSize: 24, fontWeight: 'bold', color: '#333' },
  subHeader: { fontSize: 16, color: '#666', marginBottom: 20 },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 12, marginBottom: 15, elevation: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  oid: { fontWeight: 'bold', fontSize: 16 },
  price: { fontWeight: 'bold', color: '#d32f2f', fontSize: 16 },
  address: { fontSize: 16, color: '#444', marginBottom: 10, lineHeight: 22 },
  customerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  callBtn: { flexDirection: 'row', backgroundColor: '#2196f3', padding: 8, borderRadius: 5, alignItems: 'center' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  completeBtn: { backgroundColor: '#4caf50', padding: 15, borderRadius: 8, alignItems: 'center' },
  btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 }
});