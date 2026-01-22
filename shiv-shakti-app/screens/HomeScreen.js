import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, TextInput, StyleSheet, SafeAreaView, StatusBar, ActivityIndicator, RefreshControl } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CartContext } from '../context/CartContext';

const API_URL = 'http://10.131.92.37:5000/api/products'; // ⚠️ USE YOUR IP

const categories = ["All", "Cup", "Cone", "Family Pack", "Stick"];

export default function HomeScreen() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchText, setSearchText] = useState("");
  const { addToCart } = useContext(CartContext);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    loadProducts();
    loadFavorites();
  }, []);

  const loadProducts = async () => {
    try {
      const res = await axios.get(API_URL);
      setProducts(res.data);
      setFilteredProducts(res.data);
      setLoading(false);
    } catch (error) {
      console.error('Error loading products:', error);
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const data = await AsyncStorage.getItem('favorites');
      if (data) {
        const parsed = JSON.parse(data);
        setFavorites(Array.isArray(parsed) ? parsed : []);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  // Filter Logic
  useEffect(() => {
    let result = products;
    if (selectedCategory !== "All") {
      result = result.filter(item => item.category === selectedCategory);
    }
    if (searchText) {
      result = result.filter(item => item.name.toLowerCase().includes(searchText.toLowerCase()));
    }
    setFilteredProducts(result);
  }, [selectedCategory, searchText, products]);

  const onRefresh = React.useCallback(async () => {
  setRefreshing(true);
  // Re-fetch data
  const res = await axios.get(API_URL);
  setProducts(res.data);
  setFilteredProducts(res.data);
  setRefreshing(false);
}, []);

  if (loading) {
    return (
      <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
        <ActivityIndicator size="large" color="#2196f3" />
        <Text style={{marginTop:10, color:'#888'}}>Loading fresh ice cream... 🍦</Text>
      </View>
    );
  }
  const toggleFavorite = async (product) => {
    try {
      let list = await AsyncStorage.getItem('favorites');
      list = list ? JSON.parse(list) : [];
      
      const exists = list.find(i => i._id === product._id);
      if(exists) {
        list = list.filter(i => i._id !== product._id);
        setFavorites(list);
        Toast.show({type:'info', text1: 'Removed from Favorites'});
      } else {
        list.push(product);
        setFavorites(list);
        Toast.show({type:'success', text1: 'Added to Favorites ❤️'});
      }
      await AsyncStorage.setItem('favorites', JSON.stringify(list));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const isFavorited = (productId) => {
    return favorites.some(item => item._id === productId);
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View>
        <Text style={styles.greeting}>Welcome Back 👋</Text>
        <Text style={styles.subtitle}>Hungry for Ice Cream?</Text>
      </View>
      
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#888" />
        <TextInput 
          placeholder="Search flavor..." 
          style={styles.searchInput} 
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {/* Categories */}
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={item => item}
        style={{ marginTop: 15 }}
        renderItem={({ item }) => (
          <TouchableOpacity 
            onPress={() => setSelectedCategory(item)}
            style={[styles.categoryPill, selectedCategory === item && styles.categoryActive]}
          >
            <Text style={[styles.categoryText, selectedCategory === item && styles.categoryTextActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f5f7fa" />

      <FlatList
        data={filteredProducts}
        keyExtractor={item => item._id}
        numColumns={2} // Grid Layout
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2196f3']} />
        }
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ paddingBottom: 100 }} // Space for Bottom Tab
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity onPress={() => toggleFavorite(item)} style={styles.favoriteBtn}>
              <Ionicons name={isFavorited(item._id) ? 'heart' : 'heart-outline'} size={20} color="#ff1744" />
            </TouchableOpacity>
            <Image source={{ uri: item.image }} style={styles.image} />
            <Text style={styles.prodName}>{item.name}</Text>
            <Text style={styles.prodPrice}>₹{item.price}</Text>
            
            <TouchableOpacity 
              onPress={() => addToCart(item)} 
              style={styles.addBtn}
              activeOpacity={0.8}
            >
              <Ionicons name="add" size={20} color="white" />
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', paddingHorizontal: 15, paddingTop: 10 },
  headerContainer: { marginBottom: 20 },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  subtitle: { fontSize: 16, color: '#888', marginBottom: 15 },
  searchBar: { flexDirection: 'row', backgroundColor: 'white', padding: 12, borderRadius: 12, alignItems: 'center', elevation: 2 },
  searchInput: { marginLeft: 10, flex: 1, fontSize: 16 },
  categoryPill: { backgroundColor: 'white', paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, marginRight: 10, elevation: 1 },
  categoryActive: { backgroundColor: '#2196f3' },
  categoryText: { color: '#555', fontWeight: 'bold' },
  categoryTextActive: { color: 'white' },
  
  // Product Card Styles
  card: { backgroundColor: 'white', width: '48%', borderRadius: 15, padding: 10, marginBottom: 15, alignItems: 'center', elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, position: 'relative' },
  favoriteBtn: { position: 'absolute', top: 8, right: 8, zIndex: 10 },
  image: { width: 100, height: 100, borderRadius: 10, resizeMode: 'contain', marginBottom: 10 },
  prodName: { fontSize: 16, fontWeight: 'bold', textAlign: 'center', marginBottom: 5 },
  prodPrice: { fontSize: 14, color: '#4caf50', fontWeight: 'bold', marginBottom: 10 },
  addBtn: { backgroundColor: '#4caf50', width: 35, height: 35, borderRadius: 17.5, justifyContent: 'center', alignItems: 'center', position: 'absolute', bottom: 10, right: 10 }
});