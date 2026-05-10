import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function LoginScreen() {
  const { members, login, error } = useAppContext();
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [pin, setPin] = useState('');

  const handleSubmit = () => {
    if (selectedIndex === null) return;
    login(selectedIndex, pin.trim());
    setPin('');
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>FlatSplit Mobile</Text>
        <Text style={styles.subtitle}>Track shared expenses with your roommates.</Text>

        <Text style={styles.sectionTitle}>Pick Your Name</Text>
        <View style={styles.grid}>
          {members.map((member, index) => (
            <TouchableOpacity key={member} style={[styles.memberTile, selectedIndex === index && styles.memberSelected]} onPress={() => setSelectedIndex(index)}>
              <Text style={styles.memberText}>{member}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={[styles.memberTile, selectedIndex === -1 && styles.memberSelected]} onPress={() => setSelectedIndex(-1)}>
          <Text style={styles.memberText}>Guest</Text>
        </TouchableOpacity>

        {selectedIndex !== null ? (
          selectedIndex === -1 ? (
            <TouchableOpacity style={styles.button} onPress={() => login(-1, '')}>
              <Text style={styles.buttonText}>Continue as Guest</Text>
            </TouchableOpacity>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Enter PIN</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                secureTextEntry
                value={pin}
                maxLength={4}
                onChangeText={(value) => setPin(value.replace(/[^0-9]/g, ''))}
                placeholder="0000"
                placeholderTextColor="#888"
              />
              {!!error && <Text style={styles.error}>{error}</Text>}
              <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                <Text style={styles.buttonText}>Log in</Text>
              </TouchableOpacity>
            </>
          )
        ) : (
          <Text style={styles.helpText}>Tap a roommate name, then enter their 4-digit PIN.</Text>
        )}

        {selectedIndex === -1 && <Text style={styles.helpText}>Guest mode gives read-only access.</Text>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  inner: { padding: 24, paddingTop: 60 },
  title: { color: '#e0f2c8', fontSize: 32, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: '#cfd8dc', fontSize: 14, marginBottom: 24, maxWidth: 320 },
  sectionTitle: { color: '#b0bec5', fontSize: 13, marginTop: 18, marginBottom: 10, letterSpacing: 1, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  memberTile: { backgroundColor: '#1e1e1e', borderColor: '#2a2a2a', borderWidth: 1, borderRadius: 14, padding: 16, margin: 6, minWidth: 100, alignItems: 'center' },
  memberSelected: { borderColor: '#74c45a', backgroundColor: '#22301f' },
  memberText: { color: '#e0e0e0', fontWeight: '600' },
  input: { backgroundColor: '#1e1e1e', borderColor: '#2a2a2a', borderWidth: 1, borderRadius: 12, color: '#fff', padding: 14, fontSize: 16, marginBottom: 12 },
  button: { backgroundColor: '#74c45a', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  buttonText: { color: '#0a2f00', fontWeight: '700', fontSize: 16 },
  helpText: { color: '#b0bec5', marginTop: 12, lineHeight: 20 },
  error: { color: '#ff6b6b', marginBottom: 8 },
});
