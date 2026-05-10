import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useAppContext } from '../context/AppContext';

export default function DuesScreen() {
  const { members, dues, reminders, addDue, markDuePaid, deleteDue, addReminder, deleteReminder, isAdmin } = useAppContext();
  const [dueDesc, setDueDesc] = useState('');
  const [dueAmount, setDueAmount] = useState('');
  const [dueMember, setDueMember] = useState(0);
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [remTitle, setRemTitle] = useState('');
  const [remDate, setRemDate] = useState(new Date().toISOString().split('T')[0]);
  const [remTime, setRemTime] = useState('09:00');
  const [remRepeat, setRemRepeat] = useState('once');

  const handleAddDue = async () => {
    if (!dueDesc.trim() || !dueAmount || !dueDate) {
      Alert.alert('Validation', 'Fill all due fields');
      return;
    }
    await addDue({ desc: dueDesc.trim(), amount: parseFloat(dueAmount), memberIdx: dueMember, dueDate });
    setDueDesc('');
    setDueAmount('');
    setDueMember(0);
    setDueDate(new Date().toISOString().split('T')[0]);
  };

  const handleAddReminder = async () => {
    if (!remTitle.trim() || !remDate || !remTime) {
      Alert.alert('Validation', 'Fill all reminder fields');
      return;
    }
    await addReminder({ title: remTitle.trim(), date: remDate, time: remTime, repeat: remRepeat });
    setRemTitle('');
    setRemDate(new Date().toISOString().split('T')[0]);
    setRemTime('09:00');
    setRemRepeat('once');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Dues & Reminders</Text>

      {isAdmin ? (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Add Due</Text>
          <TextInput style={styles.input} value={dueDesc} onChangeText={setDueDesc} placeholder="Description" placeholderTextColor="#888" />
          <TextInput style={styles.input} value={dueAmount} onChangeText={(value) => setDueAmount(value.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="Amount" placeholderTextColor="#888" />
          <View style={styles.row}> 
            <Text style={styles.smallLabel}>Who owes</Text>
            <Text style={styles.smallLabel}>Due date</Text>
          </View>
          <View style={styles.row}> 
            <View style={styles.pickerBox}>
              {members.map((member, index) => (
                <TouchableOpacity key={member} style={[styles.pill, dueMember === index && styles.pillActive]} onPress={() => setDueMember(index)}>
                  <Text style={styles.pillText}>{member}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput style={[styles.input, styles.dateInput]} value={dueDate} onChangeText={setDueDate} placeholder="YYYY-MM-DD" placeholderTextColor="#888" />
          </View>
          <TouchableOpacity style={styles.primaryButton} onPress={handleAddDue}>
            <Text style={styles.primaryButtonText}>Add Due</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Pending dues</Text>
        {dues.length === 0 ? (
          <Text style={styles.emptyText}>No dues at the moment.</Text>
        ) : dues.map((item) => (
          <View key={item.id} style={[styles.dueCard, item.paid && styles.paidDue]}>
            <View style={styles.dueRow}>
              <Text style={styles.dueTitle}>{item.desc}</Text>
              <Text style={[styles.dueAmount, item.paid ? styles.paidText : styles.owedText]}>₹{item.amount.toFixed(0)}</Text>
            </View>
            <Text style={styles.detailText}>{members[item.memberIdx]} owes by {item.dueDate}</Text>
            {!item.paid && isAdmin ? (
              <View style={styles.buttonRow}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => markDuePaid(item.id)}>
                  <Text style={styles.secondaryButtonText}>Mark paid</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => deleteDue(item.id)}>
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        ))}
      </View>

      {isAdmin ? (
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Add Reminder</Text>
          <TextInput style={styles.input} value={remTitle} onChangeText={setRemTitle} placeholder="Reminder title" placeholderTextColor="#888" />
          <View style={styles.row}> <Text style={styles.smallLabel}>Date</Text><Text style={styles.smallLabel}>Time</Text></View>
          <View style={styles.row}> <TextInput style={[styles.input, styles.dateInput]} value={remDate} onChangeText={setRemDate} placeholder="YYYY-MM-DD" placeholderTextColor="#888" /></View>
          <TextInput style={styles.input} value={remTime} onChangeText={setRemTime} placeholder="HH:MM" placeholderTextColor="#888" />
          <View style={styles.segmentRow}>
            {['once','weekly','monthly'].map((option) => (
              <TouchableOpacity key={option} style={[styles.segmentButton, remRepeat === option && styles.segmentActive]} onPress={() => setRemRepeat(option)}>
                <Text style={[styles.segmentText, remRepeat === option && styles.segmentTextActive]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.primaryButton} onPress={handleAddReminder}>
            <Text style={styles.primaryButtonText}>Set Reminder</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Reminders</Text>
        {reminders.length === 0 ? (
          <Text style={styles.emptyText}>No reminders yet.</Text>
        ) : reminders.map((item) => (
          <View key={item.id} style={styles.dueCard}>
            <Text style={styles.dueTitle}>{item.title}</Text>
            <Text style={styles.detailText}>{item.date} · {item.time} · {item.repeat}</Text>
            {isAdmin ? (
              <TouchableOpacity style={[styles.secondaryButton, { marginTop: 10 }]} onPress={() => deleteReminder(item.id)}>
                <Text style={styles.secondaryButtonText}>Delete</Text>
              </TouchableOpacity>
            ) : null}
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
  card: { backgroundColor: '#1f1f1f', borderRadius: 20, padding: 18, marginBottom: 20 },
  cardLabel: { color: '#9aa0a6', marginBottom: 12, fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.8 },
  input: { backgroundColor: '#1e1e1e', borderRadius: 14, padding: 14, color: '#fff', borderWidth: 1, borderColor: '#252525', marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 12 },
  smallLabel: { color: '#b0bec5', fontSize: 12, marginBottom: 6 },
  pickerBox: { flex: 1, flexWrap: 'wrap', flexDirection: 'row', marginRight: 12 },
  pill: { backgroundColor: '#1f1f1f', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, margin: 4 },
  pillActive: { borderColor: '#74c45a', borderWidth: 1 },
  pillText: { color: '#f0f0f0' },
  dateInput: { minWidth: 140 },
  primaryButton: { backgroundColor: '#74c45a', borderRadius: 16, padding: 16, alignItems: 'center' },
  primaryButtonText: { color: '#0a2f00', fontWeight: '700' },
  section: { marginBottom: 20 },
  sectionLabel: { color: '#cfd8dc', marginBottom: 12, fontWeight: '700' },
  emptyText: { color: '#b0bec5', fontSize: 13 },
  dueCard: { backgroundColor: '#1e1e1e', borderRadius: 18, padding: 16, marginBottom: 12 },
  paidDue: { opacity: 0.65 },
  dueRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  dueTitle: { color: '#fff', fontWeight: '700', marginBottom: 6 },
  dueAmount: { fontWeight: '700' },
  owedText: { color: '#ffcc80' },
  paidText: { color: '#b8f0a0' },
  detailText: { color: '#cfd8dc', fontSize: 13 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  secondaryButton: { backgroundColor: '#1f1f1f', borderRadius: 16, padding: 12, flex: 1, alignItems: 'center', marginRight: 10 },
  secondaryButtonText: { color: '#fff' },
  deleteButton: { backgroundColor: '#ff6b6b', borderRadius: 16, padding: 12, flex: 1, alignItems: 'center' },
  deleteButtonText: { color: '#fff' },
  segmentRow: { flexDirection: 'row', marginVertical: 12 },
  segmentButton: { flex: 1, backgroundColor: '#1f1f1f', borderRadius: 14, padding: 12, marginRight: 8 },
  segmentActive: { backgroundColor: '#74c45a' },
  segmentText: { color: '#cfd8dc', textAlign: 'center' },
  segmentTextActive: { color: '#0a2f00', fontWeight: '700' },
});
