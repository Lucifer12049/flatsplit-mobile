import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function SettingsScreen() {
  const { currentUser, members, changePin, logout, isAdmin } = useAppContext();
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleChangePin = async () => {
    if (newPin.length !== 4 || confirmPin.length !== 4) {
      Alert.alert('Validation', 'PIN must be 4 digits');
      return;
    }
    if (newPin !== confirmPin) {
      Alert.alert('Validation', 'PINs do not match');
      return;
    }
    await changePin(newPin);
    Alert.alert('Success', 'PIN updated successfully');
    setNewPin('');
    setConfirmPin('');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Settings</Text>
      <Text style={styles.sectionLabel}>Account</Text>
      <Text style={styles.text}>{currentUser !== null ? members[currentUser] : 'Guest'}</Text>
      {currentUser !== null && currentUser >= 0 ? (
        <>
          <Text style={styles.sectionLabel}>Change PIN</Text>
          <TextInput style={styles.input} value={newPin} onChangeText={(value) => setNewPin(value.replace(/[^0-9]/g, ''))} keyboardType="numeric" placeholder="New 4-digit PIN" placeholderTextColor="#888" secureTextEntry />
          <TextInput style={styles.input} value={confirmPin} onChangeText={(value) => setConfirmPin(value.replace(/[^0-9]/g, ''))} keyboardType="numeric" placeholder="Confirm PIN" placeholderTextColor="#888" secureTextEntry />
          <TouchableOpacity style={styles.primaryButton} onPress={handleChangePin}>
            <Text style={styles.primaryButtonText}>Save PIN</Text>
          </TouchableOpacity>
        </>
      ) : (
        <Text style={styles.helpText}>Log in as a roommate to manage your PIN.</Text>
      )}
      {currentUser !== null ? (
        <TouchableOpacity style={styles.secondaryButton} onPress={logout}>
          <Text style={styles.secondaryButtonText}>Log out</Text>
        </TouchableOpacity>
      ) : null}
      {isAdmin ? <Text style={styles.adminText}>Admin account</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#e0f2c8', fontSize: 28, fontWeight: '700', marginBottom: 18 },
  sectionLabel: { color: '#b0bec5', marginTop: 16, marginBottom: 8, fontSize: 12, textTransform: 'uppercase', letterSpacing: 1 },
  text: { color: '#f0f0f0', fontSize: 16 },
  input: { backgroundColor: '#1e1e1e', borderRadius: 14, padding: 14, color: '#fff', borderWidth: 1, borderColor: '#252525', marginBottom: 12 },
  primaryButton: { backgroundColor: '#74c45a', borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 14 },
  primaryButtonText: { color: '#0a2f00', fontWeight: '700' },
  secondaryButton: { backgroundColor: '#1f1f1f', borderRadius: 16, padding: 16, alignItems: 'center' },
  secondaryButtonText: { color: '#fff', fontWeight: '700' },
  helpText: { color: '#b0bec5', marginTop: 10 },
  adminText: { color: '#74c45a', marginTop: 14, fontWeight: '700' },
});
