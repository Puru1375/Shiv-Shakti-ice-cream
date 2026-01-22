import React, { useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://10.131.92.37:5000/api/orders';

export default function OrderScreen({ navigation }) {
  const tabBarHeight = useBottomTabBarHeight();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState(null);

  const fetchOrders = useCallback(async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        
        // Fetch orders for this user
          const res = await axios.get(`${API_URL}/user/${parsedUser._id}`);
          console.log('Orders response:', res.data);
          setOrders(res.data);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196f3" />
        <Text style={styles.loadingText}>Loading fresh ice cream... 🍦</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerSection}>
        <Text style={styles.headerTitle}>Order History</Text>
        <Text style={styles.headerSubtitle}>Track your orders</Text>
      </View>
      {orders.length === 0 ? (
        <ScrollView 
          contentContainerStyle={[styles.emptyContainer, { paddingBottom: tabBarHeight }]}
          showsVerticalScrollIndicator={false}
        >
          <Ionicons name="bag-handle-outline" size={80} color="#ddd" style={{ marginBottom: 20 }} />
          <Text style={styles.emptyTitle}>No Orders Yet</Text>
          <Text style={styles.emptyMessage}>Start ordering delicious ice cream today!</Text>
          <TouchableOpacity 
            style={styles.shopButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Ionicons name="home" size={20} color="#fff" />
            <Text style={styles.shopButtonText}>Start Shopping</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          contentContainerStyle={{ paddingBottom: tabBarHeight }}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.orderCard, { borderLeftWidth: 4, borderLeftColor: item.status === 'completed' ? '#4caf50' : '#ff9800' }]}
              onPress={() => navigation.navigate('OrderDetail', { order: item })}
              activeOpacity={0.7}
            >
              <View style={styles.orderHeader}>
                <View style={styles.orderHeaderLeft}>
                  <Ionicons name="receipt" size={24} color="#00bcd4" style={{ marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.orderName} numberOfLines={2}>
                      {item.items?.[0]?.productId?.name || item.items?.[0]?.name || item.items?.[0]?.productName || item.items?.[0]?.title || `${item.items?.length || 0} item${item.items?.length > 1 ? 's' : ''} ordered`}
                    </Text>
                    <Text style={styles.orderDate}>{new Date(item.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: item.status === 'completed' ? '#e8f5e9' : item.status === 'pending' ? '#fff3cd' : '#e7e7ff' }]}>
                  <Ionicons 
                    name={item.status === 'completed' ? 'checkmark-circle' : 'time'} 
                    size={16} 
                    color={item.status === 'completed' ? '#4caf50' : '#ff9800'}
                  />
                  <Text style={[styles.statusText, { color: item.status === 'completed' ? '#4caf50' : '#ff9800' }]}>
                    {item.status?.charAt(0).toUpperCase() + item.status?.slice(1) || 'Pending'}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.orderFooter}>
                <View>
                  <Text style={styles.totalLabel}>Total Amount</Text>
                  <Text style={styles.totalAmount}>₹{item.totalAmount?.toFixed(2)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={24} color="#00bcd4" />
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f7fa'
  },
  headerSection: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#999'
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f7fa'
  },
  loadingText: {
    marginTop: 15,
    color: '#888',
    fontSize: 16,
    fontWeight: '500'
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 60,
    backgroundColor: '#f5f7fa'
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center'
  },
  emptyMessage: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22
  },
  shopButton: {
    backgroundColor: '#4caf50',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#4caf50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10
  },
  orderCard: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0'
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8
  },
  orderHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1
  },
  orderId: {
    fontWeight: '700',
    fontSize: 14,
    color: '#333',
    marginBottom: 2
  },
  orderName: {
    fontWeight: '700',
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
    flexShrink: 1
  },
  orderDate: {
    fontSize: 11,
    color: '#999'
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 6
  },
  statusText: {
    fontWeight: '600',
    fontSize: 12
  },
  divider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 0
  },
  orderBody: {
    paddingHorizontal: 8,
    paddingVertical: 5
  },
  itemsSection: {
    marginBottom: 4
  },
  sectionLabel: {
    fontWeight: '600',
    fontSize: 9,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
    backgroundColor: '#fafafa',
    borderRadius: 6,
    marginBottom: 2
  },
  itemText: {
    fontSize: 10,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    marginLeft: 6
  },
  itemPrice: {
    fontSize: 10,
    fontWeight: '600',
    color: '#00bcd4'
  },
  noItems: {
    color: '#999',
    fontSize: 13,
    fontStyle: 'italic'
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
    backgroundColor: '#f0f8f5',
    borderRadius: 6
  },
  addressText: {
    fontSize: 10,
    color: '#2d7d5d',
    fontWeight: '500',
    marginLeft: 6,
    flex: 1
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6
  },
  totalLabel: {
    fontSize: 9,
    color: '#999',
    fontWeight: '500',
    marginBottom: 1
  },
  totalAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2196f3'
  }
});
