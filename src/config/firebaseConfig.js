import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, remove, onValue } from 'firebase/database';

const firebaseConfig = {
  apiKey: 'AIzaSyBuRU5IDAYW7vuB1YGepz6AFOx4sbdL_3M',
  authDomain: 'flatsplit-2ed50.firebaseapp.com',
  databaseURL: 'https://flatsplit-2ed50-default-rtdb.firebaseio.com',
  projectId: 'flatsplit-2ed50',
  storageBucket: 'flatsplit-2ed50.firebasestorage.app',
  messagingSenderId: '67580521737',
  appId: '1:67580521737:web:281f9c287b83ec398d37d8',
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const pathRef = (path) => ref(db, path);

export const fbRefs = {
  members: pathRef('members'),
  expenses: pathRef('expenses'),
  dues: pathRef('dues'),
  reminders: pathRef('reminders'),
  memberPins: pathRef('member_pins'),
};

export const fbSet = async (path, value) => set(pathRef(path), value);
export const fbRemove = async (path) => remove(pathRef(path));
export const fbListen = (path, callback) => onValue(pathRef(path), (snapshot) => callback(snapshot.val()));
