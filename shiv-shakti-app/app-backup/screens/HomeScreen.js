import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet } from 'react-native';
import axios from 'axios';
import { CartContext } from '../context/CartContext';

// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://10.17.178.37:5000/api/products';

export default function HomeScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const { addToCart, cart } = useContext(CartContext);

  useEffect(() => {
    axios.get(API_URL)
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <FlatList
        data={products}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.image }} style={styles.img} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>₹{item.price}</Text>
              
              {item.inStock ? (
                <TouchableOpacity onPress={() => addToCart(item)} style={styles.addBtn}>
                  <Text style={{color:'white'}}>Add to Cart</Text>
                </TouchableOpacity>
              ) : (
                <Text style={{color:'red', marginTop:5}}>Out of Stock</Text>
              )}
            </View>
          </View>
        )}
      />
      
      {cart.length > 0 && (
        <TouchableOpacity style={styles.floatBtn} onPress={() => navigation.navigate('Cart')}>
          <Text style={styles.floatText}>View Cart ({cart.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection:'row', backgroundColor:'#fff', marginBottom:10, padding:10, borderRadius:10, elevation:3 },
  img: { width: 80, height: 80, borderRadius: 10, marginRight: 15 },
  name: { fontSize: 18, fontWeight: 'bold' },
  price: { fontSize: 16, color: 'green', marginVertical: 5 },
  addBtn: { backgroundColor: '#ff6b6b', padding: 8, borderRadius: 5, alignSelf: 'flex-start' },
  floatBtn: { position:'absolute', bottom:20, left:20, right:20, backgroundColor:'#28a745', padding:15, borderRadius:30, alignItems:'center' },
  floatText: { color:'white', fontSize:18, fontWeight:'bold' }
});