import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function HistoryScreen() {
  const { expenses, members, deleteExpense, isAdmin } = useAppContext();
  const [filter, setFilter] = useState(-1);
  const [openId, setOpenId] = useState(null);

  const filtered = useMemo(() => {
    if (filter === -1) return expenses;
    return expenses.filter((exp) => (exp.payers || [{ i: exp.paidBy }]).some((p) => p.i === filter) || (exp.splitWith || []).includes(filter));
  }, [expenses, filter]);

  const confirmDelete = (id) => {
    Alert.alert('Delete expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>History</Text>
      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filterButton, filter === -1 && styles.filterActive]} onPress={() => setFilter(-1)}>
          <Text style={styles.filterText}>All</Text>
        </TouchableOpacity>
        {members.map((member, index) => (
          <TouchableOpacity key={member} style={[styles.filterButton, filter === index && styles.filterActive]} onPress={() => setFilter(index)}>
            <Text style={styles.filterText}>{member}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {filtered.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No expenses yet.</Text>
        </View>
      ) : (
        filtered.map((exp) => {
          const payers = exp.payers || [{ i: exp.paidBy, amt: exp.amount }];
          return (
            <View key={exp.id} style={styles.card}>
              <TouchableOpacity onPress={() => setOpenId(openId === exp.id ? null : exp.id)}>
                <View style={styles.row}>
                  <View>
                    <Text style={styles.expenseTitle}>{exp.desc}</Text>
                    <Text style={styles.expenseMeta}>{new Date(exp.date).toLocaleDateString()} · {payers.map((p) => members[p.i]).join(' & ')}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>₹{exp.amount.toFixed(0)}</Text>
                </View>
              </TouchableOpacity>
              {openId === exp.id ? (
                <View style={styles.detailBox}>
                  <Text style={styles.detailText}>Category: {exp.cat !== undefined ? exp.cat : 'Other'}</Text>
                  <Text style={styles.detailText}>Split with: {(exp.splitWith || members.map((_, index) => index)).map((i) => members[i]).join(', ')}</Text>
                  {exp.comment ? <Text style={styles.detailText}>Note: {exp.comment}</Text> : null}
                  {exp.photo ? <Text style={styles.detailText}>Receipt attached</Text> : null}
                  {isAdmin ? (
                    <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(exp.id)}>
                      <Text style={styles.deleteButtonText}>Delete</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#e0f2c8', fontSize: 26, fontWeight: '700', marginBottom: 18 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 18 },
  filterButton: { backgroundColor: '#1e1e1e', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14, marginRight: 10, marginBottom: 10 },
  filterActive: { borderWidth: 1, borderColor: '#74c45a' },
  filterText: { color: '#f0f0f0' },
  emptyBox: { backgroundColor: '#1f1f1f', borderRadius: 16, padding: 24, alignItems: 'center' },
  emptyText: { color: '#b0bec5' },
  card: { backgroundColor: '#1f1f1f', borderRadius: 18, padding: 16, marginBottom: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  expenseTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  expenseMeta: { color: '#b0bec5', marginTop: 4, fontSize: 13 },
  expenseAmount: { color: '#74c45a', fontWeight: '700', fontSize: 16 },
  detailBox: { marginTop: 14, borderTopWidth: 1, borderTopColor: '#252525', paddingTop: 12 },
  detailText: { color: '#cfd8dc', marginBottom: 8, fontSize: 13 },
  deleteButton: { backgroundColor: '#ff6b6b', borderRadius: 14, padding: 12, alignItems: 'center', marginTop: 8 },
  deleteButtonText: { color: '#fff', fontWeight: '700' },
});
