import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export default function OrderDetailScreen({ route, navigation }) {
  const { order } = route.params; // Get data passed from previous screen
  const { addToCart, clearCart } = useContext(CartContext);

  const handleReorder = () => {
    Alert.alert("Reorder", "This will replace your current cart. Continue?", [
      { text: "Cancel" },
      { text: "Yes", onPress: () => {
          clearCart();
          order.items.forEach(item => {
             const productData = { 
               _id: item.productId._id, 
               name: item.productId.name, 
               price: item.price,
               image: item.productId.image
             };
             for(let i=0; i<item.quantity; i++) addToCart(productData);
          });
          navigation.navigate('CartTab');
        } 
      }
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity onPress={handleReorder} style={styles.reorderBtn}>
        <Text style={{color:'white', fontWeight:'bold'}}>🔄 Re-Order Everything</Text>
      </TouchableOpacity>

      <View style={styles.card}>
        <Text style={styles.title}>Order #{order._id.slice(-6)}</Text>
        <Text style={styles.status}>Status: {order.status}</Text>
        <Text style={styles.date}>{new Date(order.createdAt).toLocaleString()}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.header}>Items</Text>
        {order.items.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text>{item.quantity} x {item.productId?.name || 'Item'}</Text>
            <Text style={{fontWeight:'bold'}}>₹{item.price * item.quantity}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.total}>Grand Total</Text>
          <Text style={styles.total}>₹{order.totalAmount}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.header}>Delivery Details</Text>
        <Text>{order.address}</Text>
        <Text style={{marginTop:5, color:'#666'}}>Payment: {order.paymentMethod}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f5f7fa' },
  card: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 15 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#333' },
  status: { color: '#2196f3', fontWeight: 'bold', marginTop: 5 },
  date: { color: '#888', marginTop: 5, fontSize: 12 },
  header: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  total: { fontSize: 18, fontWeight: 'bold' }
});