import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NAVY = '#0f2a5c';
const KEY = 'tyt-denemeler';
const LESSONS: [string, number, string][] = [
  ['Türkçe', 40, '#c92a2a'], ['Sosyal', 20, '#b77900'], ['Matematik', 40, '#1668c7'], ['Fen', 20, '#2b8a3e'],
];
type Exam = { id: number; date: string; nets: number[] };
const fmt = (n: number) => n.toFixed(2).replace('.', ',');
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const empty = () => LESSONS.map(() => ['', '']);

export default function Deneme() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [inputs, setInputs] = useState(empty());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v) setExams(JSON.parse(v)); setReady(true); })
      .catch(() => Alert.alert('Hata', 'Kayıtlar okunamadı.'));
  }, []);

  const store = async (next: Exam[]) => {
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setExams(next);
      return true;
    } catch {
      Alert.alert('Hata', 'Kaydedilemedi.');
      return false;
    }
  };

  const save = async () => {
    if (!ready) return;
    if (inputs.every(([d, y]) => !d && !y)) return Alert.alert('Boş', 'Doğru ve yanlış sayılarını girin.');
    const nets: number[] = [];
    for (let i = 0; i < LESSONS.length; i++) {
      const [name, max] = LESSONS[i];
      const d = Number(inputs[i][0] || 0), y = Number(inputs[i][1] || 0);
      if (!Number.isInteger(d) || !Number.isInteger(y) || d < 0 || y < 0 || d + y > max)
        return Alert.alert(name, `Doğru + yanlış en fazla ${max} olabilir.`);
      nets.push(d - y / 4);
    }
    const now = new Date();
    if (await store([{ id: now.getTime(), date: now.toLocaleDateString('tr-TR'), nets }, ...exams])) setInputs(empty());
  };

  const remove = (id: number) =>
    Alert.alert('Deneme silinsin mi?', '', [
      { text: 'Vazgeç' },
      { text: 'Sil', style: 'destructive', onPress: () => store(exams.filter((e) => e.id !== id)) },
    ]);

  const change = (i: number, j: number, v: string) =>
    setInputs(inputs.map((row, a) => (a === i ? row.map((x, b) => (b === j ? v.replace(/\D/g, '') : x)) : row)));

  const last = exams[0];
  return (
    <>
      <View style={s.card}>
        <Text style={s.h2}>TYT deneme girişi</Text>
        {LESSONS.map(([name, max], i) => (
          <View key={name} style={s.row}>
            <Text style={[s.text, { flex: 1 }]}>{name} ({max})</Text>
            {['Doğru', 'Yanlış'].map((label, j) => (
              <TextInput key={label} style={s.input} placeholder={label} placeholderTextColor="#667"
                keyboardType="number-pad" maxLength={2} value={inputs[i][j]} onChangeText={(v) => change(i, j, v)} />
            ))}
          </View>
        ))}
        <Pressable style={s.button} onPress={save}><Text style={s.bold}>Netleri hesapla ve kaydet</Text></Pressable>
      </View>
      {last && (
        <View style={s.card}>
          <Text style={s.h2}>Son deneme: {fmt(sum(last.nets))} net</Text>
          {LESSONS.map(([name, max, color], i) => (
            <View key={name}>
              <View style={s.row}><Text style={[s.text, { flex: 1 }]}>{name}</Text><Text style={s.bold}>{fmt(last.nets[i])}</Text></View>
              <View style={s.track}><View style={[s.fill, { backgroundColor: color, width: `${Math.max(0, (last.nets[i] / max) * 100)}%` }]} /></View>
            </View>
          ))}
        </View>
      )}
      {exams.length > 0 && (
        <View style={s.card}>
          <Text style={s.h2}>Gelişim</Text>
          <Text style={s.text}>Silmek için denemeye basılı tutun.</Text>
          {exams.map((e) => (
            <Pressable key={e.id} onLongPress={() => remove(e.id)}>
              <View style={s.row}><Text style={[s.text, { flex: 1 }]}>{e.date}</Text><Text style={s.bold}>{fmt(sum(e.nets))}</Text></View>
              <View style={s.track}><View style={[s.fill, { backgroundColor: NAVY, width: `${Math.max(0, (sum(e.nets) / 120) * 100)}%` }]} /></View>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  h2: { fontSize: 20, fontWeight: '800', color: NAVY },
  bold: { fontSize: 17, fontWeight: '800', color: NAVY },
  text: { fontSize: 15, color: NAVY },
  input: { width: 76, borderWidth: 2, borderColor: '#d5dcea', borderRadius: 10, padding: 8, textAlign: 'center', color: NAVY },
  button: { backgroundColor: '#ffc42e', borderRadius: 14, padding: 16, alignItems: 'center' },
  track: { height: 8, borderRadius: 4, backgroundColor: '#e5eaf4', marginTop: 4 },
  fill: { height: 8, borderRadius: 4 },
});
