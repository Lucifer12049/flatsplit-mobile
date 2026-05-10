import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function HomeScreen({ navigation }) {
  const { members, currentUser, isAdmin, getPaidAmount, calcBalance, expenses, dues, reminders, logout } = useAppContext();
  const balances = calcBalance();
  const userBalance = currentUser !== null ? balances[currentUser] : 0;
  const paid = currentUser !== null ? getPaidAmount(currentUser) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Welcome{currentUser !== null ? `, ${members[currentUser]}` : ''}</Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('Settings')}>
          <Text style={styles.secondaryButtonText}>Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Your status</Text>
        <Text style={styles.cardValue}>{currentUser !== null ? `₹${userBalance.toFixed(0)}` : 'Guest'}</Text>
        <Text style={styles.cardNote}>{currentUser !== null ? (userBalance >= 0 ? 'You are ahead' : 'You owe money') : 'View-only mode'}</Text>
      </View>

      <View style={styles.statRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Expenses</Text>
          <Text style={styles.statValue}>{expenses.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Pending dues</Text>
          <Text style={styles.statValue}>{dues.filter((item) => !item.paid).length}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Roommates</Text>
        {members.map((member, index) => (
          <View key={member} style={styles.personCard}>
            <View>
              <Text style={styles.personName}>{member}</Text>
              <Text style={styles.personMeta}>Paid ₹{getPaidAmount(index).toFixed(0)}</Text>
            </View>
            <Text style={[styles.personBalance, balances[index] >= 0 ? styles.positive : styles.negative]}>
              {balances[index] >= 0 ? `+₹${balances[index].toFixed(0)}` : `-₹${Math.abs(balances[index]).toFixed(0)}`}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('Add')}>
          <Text style={styles.actionText}>Add Expense</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('History')}>
          <Text style={styles.actionText}>History</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        {currentUser !== null ? (
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        ) : null}
        {isAdmin ? <Text style={styles.adminBadge}>Admin</Text> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  heading: { color: '#e0f2c8', fontSize: 26, fontWeight: '700' },
  secondaryButton: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: '#1f1f1f' },
  secondaryButtonText: { color: '#cfd8dc', fontSize: 12 },
  card: { backgroundColor: '#1e1e1e', borderRadius: 20, padding: 20, marginBottom: 18 },
  cardLabel: { color: '#9aa0a6', fontSize: 12, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.8 },
  cardValue: { color: '#ffffff', fontSize: 32, fontWeight: '700' },
  cardNote: { color: '#b0bec5', marginTop: 6 },
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  statCard: { flex: 1, backgroundColor: '#1e1e1e', borderRadius: 16, padding: 16, marginRight: 12 },
  statLabel: { color: '#9aa0a6', fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  statValue: { color: '#fff', fontSize: 22, fontWeight: '700' },
  section: { marginBottom: 20 },
  sectionLabel: { color: '#cfd8dc', fontSize: 14, marginBottom: 12, fontWeight: '700' },
  personCard: { backgroundColor: '#1c1c1c', borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  personName: { color: '#f9fafb', fontSize: 15, fontWeight: '600' },
  personMeta: { color: '#b0bec5', fontSize: 12, marginTop: 4 },
  personBalance: { fontWeight: '700' },
  positive: { color: '#b8f0a0' },
  negative: { color: '#ff8a80' },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  actionButton: { flex: 1, backgroundColor: '#74c45a', borderRadius: 16, padding: 16, alignItems: 'center', marginRight: 12 },
  actionText: { color: '#0a2f00', fontWeight: '700' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoutButton: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, backgroundColor: '#2b2b2b' },
  logoutText: { color: '#e0e0e0', fontWeight: '600' },
  adminBadge: { color: '#b8f0a0', fontWeight: '700' },
});
