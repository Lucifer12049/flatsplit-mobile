import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { useAppContext } from '../context/AppContext';

const splitModes = ['equal', 'select', 'percent'];
const payModes = ['one', 'multi'];

export default function AddExpenseScreen() {
  const { members, CATS, addExpense, currentUser } = useAppContext();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(0);
  const [payMode, setPayMode] = useState('one');
  const [paidBy, setPaidBy] = useState(0);
  const [selectedPayers, setSelectedPayers] = useState([0]);
  const [payerAmounts, setPayerAmounts] = useState({});
  const [splitMode, setSplitMode] = useState('equal');
  const [splitSelection, setSplitSelection] = useState(members.map((_, index) => index));
  const [percentValues, setPercentValues] = useState(Object.fromEntries(members.map((_, index) => [index, Math.round(100 / members.length)])));
  const [comment, setComment] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [photoUri, setPhotoUri] = useState(null);
  const [photoBase64, setPhotoBase64] = useState(null);

  const total = parseFloat(amount) || 0;

  const togglePayer = (index) => {
    setSelectedPayers((prev) => {
      if (prev.includes(index)) return prev.filter((item) => item !== index);
      return [...prev, index];
    });
  };

  const toggleSplit = (index) => {
    setSplitSelection((prev) => {
      if (prev.includes(index)) return prev.filter((item) => item !== index);
      return [...prev, index];
    });
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'We need photo access to attach receipts.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.5 });
    if (!result.cancelled) {
      setPhotoUri(result.uri);
      const base64 = await FileSystem.readAsStringAsync(result.uri, { encoding: FileSystem.EncodingType.Base64 });
      setPhotoBase64(`data:image/jpeg;base64,${base64}`);
    }
  };

  const clearPhoto = () => {
    setPhotoUri(null);
    setPhotoBase64(null);
  };

  const buildExpense = () => {
    if (!description.trim()) {
      Alert.alert('Validation', 'Enter a description');
      return null;
    }
    if (total <= 0) {
      Alert.alert('Validation', 'Enter a valid amount');
      return null;
    }

    const payers = payMode === 'one'
      ? [{ i: paidBy, amt: total }]
      : selectedPayers.map((i) => ({ i, amt: parseFloat(payerAmounts[i] || 0) }));

    if (payMode === 'multi' && payers.some((p) => p.amt <= 0)) {
      Alert.alert('Validation', 'Enter an amount for each selected payer');
      return null;
    }
    if (payMode === 'multi' && Math.abs(payers.reduce((acc, item) => acc + item.amt, 0) - total) > 0.5) {
      Alert.alert('Validation', 'Payer amounts must add up to the total');
      return null;
    }

    let splitWith = splitSelection.length ? splitSelection : members.map((_, index) => index);
    let customPct = null;
    if (splitMode === 'percent') {
      const totalPct = Object.values(percentValues).reduce((acc, pct) => acc + parseFloat(pct || 0), 0);
      if (Math.abs(totalPct - 100) > 0.5) {
        Alert.alert('Validation', 'Percentages must total 100');
        return null;
      }
      customPct = percentValues;
      splitWith = members.map((_, index) => index);
    }
    if (!splitWith.length) {
      Alert.alert('Validation', 'Select at least one person to split with');
      return null;
    }

    return {
      desc: description.trim(),
      amount: total,
      cat: category,
      payers,
      splitWith,
      date,
      comment: comment.trim() || undefined,
      photo: photoBase64 || undefined,
      customPct: customPct || undefined,
    };
  };

  const submit = async () => {
    const expense = buildExpense();
    if (!expense) return;
    await addExpense(expense);
    Alert.alert('Saved', 'Expense added successfully');
    setDescription('');
    setAmount('');
    setComment('');
    setPhotoUri(null);
    setPhotoBase64(null);
    setPaidBy(currentUser ?? 0);
    setSelectedPayers([currentUser ?? 0]);
    setSplitSelection(members.map((_, index) => index));
    setSplitMode('equal');
    setPercentValues(Object.fromEntries(members.map((_, index) => [index, Math.round(100 / members.length)])));
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>Add Expense</Text>

        <Text style={styles.label}>Description</Text>
        <TextInput style={styles.input} value={description} onChangeText={setDescription} placeholder="Buy groceries" placeholderTextColor="#888" />

        <Text style={styles.label}>Amount (₹)</Text>
        <TextInput style={styles.input} value={amount} onChangeText={(value) => setAmount(value.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" placeholder="0" placeholderTextColor="#888" />

        <Text style={styles.label}>Category</Text>
        <View style={styles.rowWrap}>
          {CATS.map((cat, index) => (
            <TouchableOpacity key={cat.label} style={[styles.categoryPill, category === index && styles.categorySelected]} onPress={() => setCategory(index)}>
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <Text style={styles.categoryLabel}>{cat.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Who paid?</Text>
        <View style={styles.segmentRow}>
          {payModes.map((mode) => (
            <TouchableOpacity key={mode} style={[styles.segmentButton, payMode === mode && styles.segmentActive]} onPress={() => setPayMode(mode)}>
              <Text style={[styles.segmentText, payMode === mode && styles.segmentTextActive]}>{mode === 'one' ? 'One person' : 'Multiple'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {payMode === 'one' ? (
          <View style={styles.rowWrap}>
            {members.map((member, index) => (
              <TouchableOpacity key={member} style={[styles.pill, paidBy === index && styles.pillActive]} onPress={() => setPaidBy(index)}>
                <Text style={styles.pillText}>{member}</Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.splitBox}>
            <Text style={styles.splitHint}>Tap each payer and enter their paid amount.</Text>
            {members.map((member, index) => (
              <View key={member} style={styles.payerRow}>
                <TouchableOpacity style={[styles.checkBox, selectedPayers.includes(index) && styles.checkBoxOn]} onPress={() => togglePayer(index)}>
                  <Text style={styles.checkText}>{selectedPayers.includes(index) ? '✓' : ''}</Text>
                </TouchableOpacity>
                <Text style={styles.payerName}>{member}</Text>
                <TextInput
                  style={[styles.amountInput, !selectedPayers.includes(index) && styles.amountInputDisabled]}
                  value={payerAmounts[index] || ''}
                  onChangeText={(value) => setPayerAmounts((prev) => ({ ...prev, [index]: value.replace(/[^0-9.]/g, '') }))}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#777"
                  editable={selectedPayers.includes(index)}
                />
              </View>
            ))}
          </View>
        )}

        <Text style={styles.label}>Split</Text>
        <View style={styles.segmentRow}>
          {splitModes.map((mode) => (
            <TouchableOpacity key={mode} style={[styles.segmentButton, splitMode === mode && styles.segmentActive]} onPress={() => setSplitMode(mode)}>
              <Text style={[styles.segmentText, splitMode === mode && styles.segmentTextActive]}>
                {mode === 'equal' ? 'Equal' : mode === 'select' ? 'Select' : '% Custom'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {splitMode === 'select' && (
          <View style={styles.rowWrap}>
            {members.map((member, index) => (
              <TouchableOpacity key={member} style={[styles.pill, splitSelection.includes(index) && styles.pillActive]} onPress={() => toggleSplit(index)}>
                <Text style={styles.pillText}>{member}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {splitMode === 'percent' && (
          <View style={styles.percentBox}>
            {members.map((member, index) => (
              <View key={member} style={styles.percentRow}>
                <Text style={styles.payerName}>{member}</Text>
                <TextInput
                  style={styles.percentInput}
                  value={String(percentValues[index] ?? 0)}
                  onChangeText={(value) => setPercentValues((prev) => ({ ...prev, [index]: value.replace(/[^0-9]/g, '') }))}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#777"
                />
                <Text style={styles.percentLabel}>%</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.label}>Comment</Text>
        <TextInput style={styles.input} value={comment} onChangeText={setComment} placeholder="Add a note" placeholderTextColor="#888" />

        <Text style={styles.label}>Date</Text>
        <TextInput style={styles.input} value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor="#888" />

        <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
          <Text style={styles.photoButtonText}>{photoUri ? 'Change Receipt' : 'Attach Receipt'}</Text>
        </TouchableOpacity>
        {photoUri ? (
          <TouchableOpacity style={styles.clearPhoto} onPress={clearPhoto}>
            <Text style={styles.clearPhotoText}>Remove photo</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity style={styles.submitButton} onPress={submit}>
          <Text style={styles.submitButtonText}>Add Expense</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#e0f2c8', fontSize: 28, fontWeight: '700', marginBottom: 18 },
  label: { color: '#9aa0a6', marginBottom: 8, marginTop: 12, fontSize: 13, textTransform: 'uppercase', letterSpacing: 1 },
  input: { backgroundColor: '#1f1f1f', borderRadius: 14, padding: 14, color: '#fff', fontSize: 15, borderWidth: 1, borderColor: '#252525' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  categoryPill: { backgroundColor: '#1f1f1f', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, margin: 6, flexDirection: 'row', alignItems: 'center' },
  categorySelected: { borderWidth: 1, borderColor: '#74c45a' },
  categoryEmoji: { marginRight: 8, fontSize: 16 },
  categoryLabel: { color: '#f0f0f0', fontSize: 13 },
  segmentRow: { flexDirection: 'row', marginBottom: 12 },
  segmentButton: { flex: 1, backgroundColor: '#1f1f1f', borderRadius: 12, padding: 12, marginRight: 8 },
  segmentActive: { backgroundColor: '#74c45a' },
  segmentText: { color: '#cfd8dc', fontSize: 13, textAlign: 'center' },
  segmentTextActive: { color: '#0a2f00', fontWeight: '700' },
  pill: { backgroundColor: '#1f1f1f', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, margin: 6 },
  pillActive: { borderColor: '#74c45a', borderWidth: 1 },
  pillText: { color: '#f0f0f0' },
  splitBox: { backgroundColor: '#1b1b1b', borderRadius: 16, padding: 12, marginBottom: 10 },
  splitHint: { color: '#88929c', fontSize: 12, marginBottom: 10 },
  payerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  checkBox: { width: 28, height: 28, borderRadius: 8, borderWidth: 1, borderColor: '#2f2f2f', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  checkBoxOn: { backgroundColor: '#74c45a', borderColor: '#74c45a' },
  checkText: { color: '#0a2f00', fontWeight: '700' },
  payerName: { color: '#f0f0f0', flex: 1 },
  amountInput: { backgroundColor: '#1f1f1f', borderRadius: 12, padding: 10, width: 90, color: '#fff', borderWidth: 1, borderColor: '#252525', textAlign: 'right' },
  amountInputDisabled: { opacity: 0.35 },
  percentBox: { backgroundColor: '#1b1b1b', borderRadius: 16, padding: 12 },
  percentRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  percentInput: { backgroundColor: '#1f1f1f', borderRadius: 12, padding: 10, width: 70, color: '#fff', borderWidth: 1, borderColor: '#252525', textAlign: 'right', marginLeft: 10 },
  percentLabel: { color: '#b0bec5', marginLeft: 8 },
  photoButton: { backgroundColor: '#1f1f1f', borderRadius: 16, padding: 14, alignItems: 'center', marginTop: 12 },
  photoButtonText: { color: '#f0f0f0', fontWeight: '600' },
  clearPhoto: { alignItems: 'center', marginTop: 8 },
  clearPhotoText: { color: '#ff8a80', fontSize: 13 },
  submitButton: { backgroundColor: '#74c45a', borderRadius: 16, padding: 16, alignItems: 'center', marginTop: 24 },
  submitButtonText: { color: '#0a2f00', fontWeight: '700', fontSize: 16 },
});
