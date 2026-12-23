import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NAVY = '#0f2a5c';
const KEY = 'calisma-programi';
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const LESSONS = ['Türkçe', 'Matematik', 'Geometri', 'Fizik', 'Kimya', 'Biyoloji', 'Tarih', 'Coğrafya', 'Felsefe'];
type Task = { id: number; day: number; lesson: string; topic: string; done: boolean };

export default function Program() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);
  const [day, setDay] = useState((new Date().getDay() + 6) % 7);
  const [lesson, setLesson] = useState(LESSONS[0]);
  const [topic, setTopic] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v) setTasks(JSON.parse(v)); setReady(true); })
      .catch(() => Alert.alert('Hata', 'Program okunamadı.'));
  }, []);

  const store = async (next: Task[]) => {
    if (!ready) return false;
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setTasks(next);
      return true;
    } catch {
      Alert.alert('Hata', 'Kaydedilemedi.');
      return false;
    }
  };

  const add = async () => {
    if (!topic.trim()) return Alert.alert('Konu boş', 'Çalışılacak konuyu yazın.');
    if (await store([...tasks, { id: Date.now(), day, lesson, topic: topic.trim(), done: false }])) setTopic('');
  };
  const toggle = (id: number) => store(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id: number) =>
    Alert.alert('Görev silinsin mi?', '', [
      { text: 'Vazgeç' },
      { text: 'Sil', style: 'destructive', onPress: () => store(tasks.filter((t) => t.id !== id)) },
    ]);

  const list = tasks.filter((t) => t.day === day);
  const chip = (label: string, on: boolean, press: () => void) => (
    <Pressable key={label} style={[s.chip, on && s.on]} onPress={press}>
      <Text style={[s.text, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );

  return (
    <>
      <View style={s.wrap}>{DAYS.map((d, i) => chip(d, i === day, () => setDay(i)))}</View>
      <View style={s.card}>
        <Text style={s.h2}>{list.filter((t) => t.done).length} / {list.length} tamamlandı</Text>
        {list.length === 0 && <Text style={s.text}>Bu güne henüz görev eklenmedi.</Text>}
        {list.map((t) => (
          <Pressable key={t.id} style={s.task} onPress={() => toggle(t.id)} onLongPress={() => remove(t.id)}
            accessibilityRole="checkbox" accessibilityState={{ checked: t.done }}>
            <Text style={[s.text, t.done && s.done]}>{t.done ? '☑' : '☐'}  {t.lesson}: {t.topic}</Text>
          </Pressable>
        ))}
        {list.length > 0 && <Text style={s.small}>Silmek için göreve basılı tutun.</Text>}
      </View>
      <View style={s.card}>
        <Text style={s.h2}>Görev ekle</Text>
        <View style={s.wrap}>{LESSONS.map((l) => chip(l, l === lesson, () => setLesson(l)))}</View>
        <TextInput style={s.input} placeholder="Konu (örn. Problemler, 40 soru)" placeholderTextColor="#667" value={topic} onChangeText={setTopic} />
        <Pressable style={s.button} onPress={add}><Text style={s.h2}>Ekle</Text></Pressable>
      </View>
    </>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#d5dcea', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 10 },
  on: { backgroundColor: NAVY },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 10 },
  h2: { fontSize: 18, fontWeight: '800', color: NAVY },
  text: { fontSize: 15, color: NAVY },
  small: { fontSize: 13, color: '#4f5d78' },
  task: { minHeight: 44, justifyContent: 'center' },
  done: { textDecorationLine: 'line-through', color: '#4f5d78' },
  input: { borderWidth: 2, borderColor: '#d5dcea', borderRadius: 12, padding: 12, fontSize: 15, color: NAVY },
  button: { backgroundColor: '#ffc42e', borderRadius: 14, padding: 14, alignItems: 'center' },
});
