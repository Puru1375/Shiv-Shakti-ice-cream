import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://192.168.1.5:5000/api/orders/user'; 

export default function OrderScreen() {
  const [orders, setOrders] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async () => {
    setRefreshing(true);
    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData);
      
      if (user?._id) {
        // Fetch orders for this specific user
        const res = await axios.get(`${API_URL}/${user._id}`);
        setOrders(res.data);
      }
    } catch (error) {
      console.error(error);
    }
    setRefreshing(false);
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    if (status === 'Pending') return 'orange';
    if (status === 'Preparing') return 'blue';
    if (status === 'Out for Delivery') return 'purple';
    return 'green';
  };

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <Text style={{textAlign:'center', marginTop: 50, fontSize:18, color:'#888'}}>No orders yet 🍦</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchOrders} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.header}>
                <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                <View style={[styles.badge, { backgroundColor: getStatusColor(item.status) }]}>
                  <Text style={styles.status}>{item.status}</Text>
                </View>
              </View>

              <Text style={styles.total}>Total: ₹{item.totalAmount}</Text>
              
              {/* Show Items */}
              {item.items.map((food, index) => (
                <Text key={index} style={styles.itemText}>
                  {food.quantity} x {food.productId?.name || 'Ice Cream'}
                </Text>
              ))}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f4f4f9' },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 2 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  date: { color: '#888', fontSize: 14 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  status: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  total: { fontWeight: 'bold', fontSize: 18, marginBottom: 5 },
  itemText: { fontSize: 16, color: '#333' }
});