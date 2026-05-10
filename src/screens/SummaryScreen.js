import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function SummaryScreen() {
  const { members, expenses, getPaidAmount, calcBalance } = useAppContext();

  const total = useMemo(() => expenses.reduce((sum, exp) => sum + exp.amount, 0), [expenses]);
  const perPerson = useMemo(() => (members.length ? total / members.length : 0), [total, members]);
  const balances = calcBalance();
  const settlements = useMemo(() => {
    const owe = balances.map((b, index) => ({ i: index, b }));
    const debtors = owe.filter((item) => item.b < 0).sort((a, b) => a.b - b.b);
    const creditors = owe.filter((item) => item.b > 0).sort((a, b) => b.b - a.b);
    const txns = [];
    let di = 0;
    let ci = 0;

    while (di < debtors.length && ci < creditors.length) {
      const debtor = debtors[di];
      const creditor = creditors[ci];
      const amount = Math.min(creditor.b, -debtor.b);
      if (amount > 0) {
        txns.push({ from: debtor.i, to: creditor.i, amount });
      }
      debtors[di].b += amount;
      creditors[ci].b -= amount;
      if (Math.abs(debtors[di].b) < 1) di += 1;
      if (Math.abs(creditors[ci].b) < 1) ci += 1;
    }
    return txns;
  }, [balances]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Summary</Text>
      <View style={styles.card}> 
        <Text style={styles.cardLabel}>Total spent</Text>
        <Text style={styles.cardValue}>₹{Math.round(total).toLocaleString()}</Text>
      </View>
      <View style={styles.card}> 
        <Text style={styles.cardLabel}>Average per person</Text>
        <Text style={styles.cardValue}>₹{Math.round(perPerson).toLocaleString()}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Member balances</Text>
        {members.map((member, index) => (
          <View key={member} style={styles.balanceRow}>
            <Text style={styles.personName}>{member}</Text>
            <Text style={[styles.balanceValue, balances[index] >= 0 ? styles.positive : styles.negative]}>
              {balances[index] >= 0 ? `+₹${Math.round(balances[index])}` : `-₹${Math.round(Math.abs(balances[index]))}`}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Settlements</Text>
        {settlements.length === 0 ? (
          <Text style={styles.emptyText}>Everyone is settled up.</Text>
        ) : (
          settlements.map((txn) => (
            <View key={`${txn.from}-${txn.to}`} style={styles.settleRow}>
              <Text style={styles.settleText}>{members[txn.from]} pays {members[txn.to]}</Text>
              <Text style={styles.settleAmount}>₹{Math.round(txn.amount)}</Text>
            </View>
          ))
        )}
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Paid this period</Text>
        {members.map((member, index) => (
          <View key={member} style={styles.balanceRow}>
            <Text style={styles.personName}>{member}</Text>
            <Text style={styles.balanceValue}>₹{Math.round(getPaidAmount(index)).toLocaleString()}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#e0f2c8', fontSize: 28, fontWeight: '700', marginBottom: 18 },
  card: { backgroundColor: '#1f1f1f', borderRadius: 20, padding: 18, marginBottom: 16 },
  cardLabel: { color: '#9aa0a6', marginBottom: 6, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  cardValue: { color: '#fff', fontSize: 24, fontWeight: '700' },
  section: { marginBottom: 18 },
  sectionLabel: { color: '#cfd8dc', marginBottom: 12, fontWeight: '700' },
  balanceRow: { backgroundColor: '#1e1e1e', borderRadius: 16, padding: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  personName: { color: '#f0f0f0' },
  balanceValue: { fontWeight: '700' },
  positive: { color: '#b8f0a0' },
  negative: { color: '#ff8a80' },
  emptyText: { color: '#b0bec5', fontSize: 13 },
  settleRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#1e1e1e', borderRadius: 16, padding: 14, marginBottom: 10 },
  settleText: { color: '#dbe6ef' },
  settleAmount: { color: '#74c45a', fontWeight: '700' },
});
