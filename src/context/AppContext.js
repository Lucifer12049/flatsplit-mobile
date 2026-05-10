import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import { fbListen, fbRefs, fbRemove, fbSet } from '../config/firebaseConfig';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const DEFAULT_PINS = {
  '0': '1234',
  '1': '2222',
  '2': '3333',
  '3': '4444',
  '4': '5555',
};

const membersDefault = ['Ayush', 'Anand', 'KD', 'Mayank', 'Yuvraj'];
const ADMIN_IDX = 0;

export const CATS = [
  { emoji: '🏠', label: 'Rent', color: '#b8f0a0' },
  { emoji: '🛒', label: 'Grocery', color: '#7eb8f7' },
  { emoji: '💡', label: 'Electric', color: '#f7c948' },
  { emoji: '💧', label: 'Water', color: '#7ef0d8' },
  { emoji: '🌐', label: 'Internet', color: '#c4a8f7' },
  { emoji: '🍕', label: 'Food', color: '#f7a87e' },
  { emoji: '🧹', label: 'Clean', color: '#b8f0a0' },
  { emoji: '📦', label: 'Other', color: '#9a9690' },
];

const AppContext = createContext(null);

const sortExpenses = (items) => [...items].sort((a, b) => b.id - a.id);
const arrayToObject = (items) => Object.fromEntries(items.map((item) => [String(item.id), item]));

export function AppProvider({ children }) {
  const [members, setMembers] = useState(membersDefault);
  const [memberPins, setMemberPins] = useState(DEFAULT_PINS);
  const [expenses, setExpenses] = useState([]);
  const [dues, setDues] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState('');
  const [notificationStatus, setNotificationStatus] = useState('unknown');

  const isAdmin = currentUser === ADMIN_IDX;

  useEffect(() => {
    const loadPins = async () => {
      try {
        const saved = await SecureStore.getItemAsync('fs_pins');
        if (saved) {
          const parsed = JSON.parse(saved);
          setMemberPins((prev) => ({ ...prev, ...parsed }));
        }
      } catch (e) {
        console.log('SecureStore load failed', e.message);
      }
    };

    const requestPermissions = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      setNotificationStatus(status);
    };

    loadPins();
    requestPermissions();

    const unsubscribes = [
      fbListen(fbRefs.members, (value) => {
        if (Array.isArray(value) && value.length) setMembers(value);
      }),
      fbListen(fbRefs.expenses, (value) => {
        if (value) setExpenses(sortExpenses(Object.values(value)));
      }),
      fbListen(fbRefs.dues, (value) => {
        if (value) setDues(Object.values(value));
      }),
      fbListen(fbRefs.reminders, (value) => {
        if (value) setReminders(Object.values(value));
      }),
      fbListen(fbRefs.memberPins, (value) => {
        if (value) setMemberPins((prev) => ({ ...prev, ...value }));
      }),
    ];

    return () => unsubscribes.forEach((unsubscribe) => unsubscribe());
  }, []);

  const safeSet = async (path, payload) => {
    try {
      await fbSet(path, payload);
    } catch (error) {
      console.log('Firebase write failed:', error.message);
    }
  };

  const savePins = async (updatedPins) => {
    setMemberPins(updatedPins);
    try {
      await SecureStore.setItemAsync('fs_pins', JSON.stringify(updatedPins));
    } catch (error) {
      console.log('SecureStore save failed', error.message);
    }
    await safeSet('member_pins', updatedPins);
  };

  const login = (index, pin) => {
    if (index === -1) {
      setCurrentUser(-1);
      setError('');
      return true;
    }
    const correctPin = memberPins[String(index)] || DEFAULT_PINS[String(index)] || '0000';
    if (pin === correctPin) {
      setCurrentUser(index);
      setError('');
      return true;
    }
    setError('Incorrect PIN');
    return false;
  };

  const logout = () => setCurrentUser(null);

  const changePin = async (newPin) => {
    if (currentUser === null || currentUser < 0) return;
    const updated = { ...memberPins, [String(currentUser)]: newPin };
    await savePins(updated);
  };

  const addExpense = async (expense) => {
    const entry = { id: Date.now(), ...expense };
    const updated = [entry, ...expenses];
    setExpenses(sortExpenses(updated));
    await safeSet('expenses', arrayToObject(updated));
  };

  const deleteExpense = async (expenseId) => {
    const updated = expenses.filter((item) => item.id !== expenseId);
    setExpenses(sortExpenses(updated));
    await safeSet('expenses', arrayToObject(updated));
  };

  const saveMembers = async (updatedMembers) => {
    setMembers(updatedMembers);
    await safeSet('members', updatedMembers);
  };

  const addDue = async (due) => {
    const entry = { id: Date.now(), paid: false, ...due };
    const updated = [entry, ...dues];
    setDues(updated);
    await safeSet('dues', arrayToObject(updated));
  };

  const markDuePaid = async (dueId) => {
    const updated = dues.map((item) => (item.id === dueId ? { ...item, paid: true } : item));
    setDues(updated);
    await safeSet('dues', arrayToObject(updated));
  };

  const deleteDue = async (dueId) => {
    const updated = dues.filter((item) => item.id !== dueId);
    setDues(updated);
    await safeSet('dues', arrayToObject(updated));
  };

  const addReminder = async (reminder) => {
    const entry = { id: Date.now(), fired: false, ...reminder };
    const updated = [entry, ...reminders];
    setReminders(updated);
    await safeSet('reminders', arrayToObject(updated));
    await scheduleReminder(entry);
  };

  const deleteReminder = async (reminderId) => {
    const updated = reminders.filter((item) => item.id !== reminderId);
    setReminders(updated);
    await safeSet('reminders', arrayToObject(updated));
  };

  const scheduleReminder = async (reminder) => {
    try {
      const [year, month, day] = reminder.date.split('-').map(Number);
      const [hour, minute] = reminder.time.split(':').map(Number);
      const trigger = new Date(year, month - 1, day, hour, minute);
      if (trigger <= new Date()) return;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Reminder: ${reminder.title}`,
          body: `It's time for ${reminder.title}`,
        },
        trigger,
      });
    } catch (error) {
      console.log('Reminder schedule failed:', error.message);
    }
  };

  const getPayers = (expense) => expense.payers || [{ i: expense.paidBy || 0, amt: expense.amount }];

  const getPaidAmount = (index, expList = expenses) =>
    expList.reduce((sum, exp) => sum + (getPayers(exp).find((p) => p.i === index)?.amt || 0), 0);

  const calcBalance = (expList = expenses) => {
    const paid = members.map(() => 0);
    const share = members.map(() => 0);
    expList.forEach((exp) => {
      getPayers(exp).forEach((payer) => {
        paid[payer.i] += payer.amt;
      });
      if (exp.customPct) {
        members.forEach((_, index) => {
          share[index] += exp.amount * ((parseFloat(exp.customPct[index] || 0) / 100) || 0);
        });
      } else {
        const each = exp.amount / (exp.splitWith?.length || members.length);
        (exp.splitWith || members.map((_,i)=>i)).forEach((index) => {
          share[index] += each;
        });
      }
    });
    return members.map((_, index) => Math.round((paid[index] - share[index]) * 100) / 100);
  };

  const value = useMemo(
    () => ({
      members,
      memberPins,
      expenses,
      dues,
      reminders,
      currentUser,
      isAdmin,
      error,
      notificationStatus,
      login,
      logout,
      changePin,
      addExpense,
      deleteExpense,
      saveMembers,
      addDue,
      markDuePaid,
      deleteDue,
      addReminder,
      deleteReminder,
      getPaidAmount,
      calcBalance,
      CATS,
      ADMIN_IDX,
      DEFAULT_PINS,
    }),
    [members, memberPins, expenses, dues, reminders, currentUser, error, notificationStatus]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useAppContext = () => useContext(AppContext);
