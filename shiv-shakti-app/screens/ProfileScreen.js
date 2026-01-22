import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from '@expo/vector-icons/Ionicons';
import { CommonActions } from '@react-navigation/native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

// ⚠️ REPLACE WITH YOUR IP
const API_URL = 'http://10.131.92.37:5000/api/auth/add-address';

export default function ProfileScreen({ navigation }) {
  const tabBarHeight = useBottomTabBarHeight();
  const [user, setUser] = useState(null);
  const [newAddress, setNewAddress] = useState('');
  const [editName, setEditName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    const data = await AsyncStorage.getItem('user');
    if (data) {
      const userData = JSON.parse(data);
      setUser(userData);
      setEditName(userData.name || '');
      setCity(userData.city || '');
      setState(userData.state || '');
      setPincode(userData.pincode || '');
      setAddress(userData.address || '');
    }
  };

  const handleSaveName = async () => {
    if (!editName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }
    try {
      // Here you would typically call your backend to update the name
      const updatedUser = { ...user, name: editName };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditingName(false);
      Alert.alert('Success', 'Name updated!');
    } catch (error) {
      Alert.alert('Error', 'Could not update name');
    }
  };

  const handleSaveLocation = async () => {
    if (!city.trim() || !state.trim() || !pincode.trim() || !address.trim()) {
      Alert.alert('Error', 'All fields are required');
      return;
    }
    try {
      const updatedUser = { ...user, city, state, pincode, address };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setIsEditingLocation(false);
      Alert.alert('Success', 'Location details updated!');
    } catch (error) {
      Alert.alert('Error', 'Could not update location details');
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.trim()) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }
    try {
      const res = await axios.put(API_URL, { userId: user._id, address: newAddress });
      const updatedUser = res.data;
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      setNewAddress('');
      Alert.alert('Success', 'Address Saved!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not save address');
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.clear();
            navigation.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              })
            );
          }
        }
      ]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: tabBarHeight }}>
      {/* PROFILE HEADER */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarCircle}>
          <Ionicons name="person-circle" size={80} color="#2196f3" />
        </View>
        <Text style={styles.welcomeText}>Welcome, {user?.name || 'User'}! 👋</Text>
      </View>

      {/* PROFILE DETAILS SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>👤 Profile Details</Text>
        
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="call" size={18} color="#00bcd4" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Mobile Number</Text>
              <Text style={styles.detailValue}>{user?.mobileNumber}</Text>
            </View>
          </View>
        </View>

        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="person" size={18} color="#00bcd4" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Full Name</Text>
              {isEditingName ? (
                <View style={styles.editNameRow}>
                  <TextInput 
                    style={styles.nameInput}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Enter your name"
                  />
                  <TouchableOpacity onPress={handleSaveName} style={styles.checkBtn}>
                    <Ionicons name="checkmark" size={20} color="white" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setIsEditingName(false)} style={styles.closeBtn}>
                    <Ionicons name="close" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.nameRow}>
                  <Text style={styles.detailValue}>{user?.name || 'Not set'}</Text>
                  <TouchableOpacity onPress={() => setIsEditingName(true)} style={styles.editBtn}>
                    <Ionicons name="pencil" size={16} color="#00bcd4" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Location Details Card */}
        <View style={styles.detailCard}>
          <View style={styles.detailRow}>
            <Ionicons name="location" size={18} color="#00bcd4" />
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>Location Details</Text>
              {isEditingLocation ? (
                <View style={styles.locationEditForm}>
                  <TextInput 
                    style={styles.locationInput}
                    placeholder="Address"
                    value={address}
                    onChangeText={setAddress}
                    placeholderTextColor="#999"
                  />
                  <TextInput 
                    style={styles.locationInput}
                    placeholder="City"
                    value={city}
                    onChangeText={setCity}
                    placeholderTextColor="#999"
                  />
                  <TextInput 
                    style={styles.locationInput}
                    placeholder="State"
                    value={state}
                    onChangeText={setState}
                    placeholderTextColor="#999"
                  />
                  <TextInput 
                    style={styles.locationInput}
                    placeholder="Pincode"
                    value={pincode}
                    onChangeText={setPincode}
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                  />
                  <View style={styles.locationBtnRow}>
                    <TouchableOpacity onPress={handleSaveLocation} style={styles.checkBtn}>
                      <Ionicons name="checkmark" size={20} color="white" />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setIsEditingLocation(false)} style={styles.closeBtn}>
                      <Ionicons name="close" size={20} color="white" />
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.locationRow}>
                  <View style={styles.locationDetails}>
                    <Text style={styles.locationLine}><Text style={styles.locationLabel}>Address:</Text> {user?.address || 'Not set'}</Text>
                    <Text style={styles.locationLine}><Text style={styles.locationLabel}>City:</Text> {user?.city || 'Not set'}</Text>
                    <Text style={styles.locationLine}><Text style={styles.locationLabel}>State:</Text> {user?.state || 'Not set'}</Text>
                    <Text style={styles.locationLine}><Text style={styles.locationLabel}>Pincode:</Text> {user?.pincode || 'Not set'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setIsEditingLocation(true)} style={styles.editBtn}>
                    <Ionicons name="pencil" size={16} color="#00bcd4" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* SETTINGS SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>⚙️ Settings</Text>
        
        <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Notifications', 'Enable/Disable notifications')}>
          <View style={styles.settingLeft}>
            <Ionicons name="notifications" size={20} color="#00bcd4" />
            <Text style={styles.settingText}>Notifications</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Payment', 'Manage payment methods')}>
          <View style={styles.settingLeft}>
            <Ionicons name="wallet" size={20} color="#00bcd4" />
            <Text style={styles.settingText}>Payment Methods</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Language', 'Choose your language')}>
          <View style={styles.settingLeft}>
            <Ionicons name="language" size={20} color="#00bcd4" />
            <Text style={styles.settingText}>Language</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingItem} onPress={() => Alert.alert('Privacy', 'View privacy policy')}>
          <View style={styles.settingLeft}>
            <Ionicons name="shield" size={20} color="#00bcd4" />
            <Text style={styles.settingText}>Privacy Policy</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* HELP & SUPPORT SECTION */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>💬 Help & Support</Text>
        
        <TouchableOpacity style={styles.helpItem} onPress={() => Alert.alert('FAQ', 'Frequently Asked Questions')}>
          <Ionicons name="help-circle" size={20} color="#00bcd4" />
          <Text style={styles.helpText}>FAQ</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.helpItem} onPress={() => Alert.alert('Contact', 'Contact us at support@shivshakti.com')}>
          <Ionicons name="mail" size={20} color="#00bcd4" />
          <Text style={styles.helpText}>Contact Support</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.helpItem} onPress={() => Alert.alert('About', 'Shiv Shakti Ice Cream v1.0.0')}>
          <Ionicons name="information-circle" size={20} color="#00bcd4" />
          <Text style={styles.helpText}>About App</Text>
        </TouchableOpacity>
      </View>

      {/* LOGOUT BUTTON */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out" size={20} color="white" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', paddingHorizontal: 15 },
  
  // Profile Header
  profileHeader: { alignItems: 'center', paddingVertical: 25, backgroundColor: '#fff', marginTop: 10, borderRadius: 15, marginBottom: 20, elevation: 2 },
  avatarCircle: { marginBottom: 12 },
  welcomeText: { fontSize: 20, fontWeight: 'bold', color: '#333', textAlign: 'center' },

  // Sections
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#333' },

  // Profile Details
  detailCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 1 },
  detailRow: { flexDirection: 'row', alignItems: 'center' },
  detailContent: { marginLeft: 12, flex: 1 },
  detailLabel: { fontSize: 12, color: '#999', marginBottom: 3 },
  detailValue: { fontSize: 16, fontWeight: '600', color: '#333' },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  editNameRow: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  nameInput: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 8, fontSize: 14, marginRight: 8 },
  editBtn: { padding: 5 },
  checkBtn: { backgroundColor: '#4caf50', padding: 8, borderRadius: 6, marginLeft: 5 },
  closeBtn: { backgroundColor: '#dc3545', padding: 8, borderRadius: 6, marginLeft: 5 },

  // Location Details
  locationEditForm: { width: '100%' },
  locationInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 13, marginBottom: 8, color: '#333' },
  locationBtnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  locationDetails: { flex: 1 },
  locationLine: { fontSize: 13, color: '#555', marginBottom: 6, lineHeight: 20 },
  locationLabel: { fontWeight: '600', color: '#333' },

  // Addresses
  addressCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  addressText: { marginLeft: 10, flex: 1, fontSize: 14, color: '#333', fontWeight: '500' },
  emptyText: { color: '#999', fontStyle: 'italic', marginVertical: 10 },
  addAddressSection: { backgroundColor: '#fff', padding: 12, borderRadius: 10, elevation: 1 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, fontSize: 14, marginBottom: 10, color: '#333' },
  saveBtn: { backgroundColor: '#2196f3', padding: 12, borderRadius: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: 'white', fontWeight: 'bold', marginLeft: 8 },

  // Settings
  settingItem: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', elevation: 1 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  settingText: { marginLeft: 12, fontSize: 15, color: '#333', fontWeight: '500' },

  // Help & Support
  helpItem: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  helpText: { marginLeft: 12, fontSize: 15, color: '#333', fontWeight: '500' },

  // Logout
  logoutBtn: { backgroundColor: '#dc3545', padding: 15, borderRadius: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 15, marginTop: 10, elevation: 2 },
  logoutText: { color: 'white', fontWeight: 'bold', fontSize: 16, marginLeft: 10 }
});