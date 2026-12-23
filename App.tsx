import { useEffect, useState } from 'react';
import { Alert, BackHandler, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import Deneme from './Deneme';

type Screen = 'splash' | 'menu' | 'login' | 'coach' | 'student' | 'exam';
type Role = 'Yönetici' | 'Eğitim koçu' | 'Öğrenci' | 'Veli';
const NAVY = '#0f2a5c', GOLD = '#ffc42e', BLUE = '#1668c7', RED = '#c92a2a';
const ROLES: [Role, string, string][] = [
  ['Yönetici', 'Sistem yönetimi', NAVY],
  ['Eğitim koçu', 'Öğrenci yönetimi', RED],
  ['Öğrenci', 'Eğitim takibi', BLUE],
  ['Veli', 'Gelişim takibi', GOLD],
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');
  const [role, setRole] = useState<Role>('Öğrenci');
  const [done, setDone] = useState([true, false, false]);

  useEffect(() => {
    const t = setTimeout(() => setScreen('menu'), 1500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'menu' || screen === 'splash') return false;
      setScreen('menu');
      return true;
    });
    return () => sub.remove();
  }, [screen]);

  if (screen === 'splash')
    return (
      <View style={s.splash}>
        <StatusBar barStyle="dark-content" />
        <Image source={require('./icon.png')} style={{ width: 280, height: 280 }} />
        <Text style={s.h2}>Hedefine adım adım</Text>
      </View>
    );

  const login = () => {
    if (role === 'Eğitim koçu') setScreen('coach');
    else if (role === 'Öğrenci') setScreen('student');
    else Alert.alert(role, 'Bu ekran yakında eklenecek.');
  };

  return (
    <ScrollView style={s.page} contentContainerStyle={{ paddingBottom: 64 }} keyboardShouldPersistTaps="handled">
      <StatusBar barStyle="dark-content" />
      <View style={s.header}>
        <Image source={require('./logo.png')} style={{ width: 170, height: 122 }} resizeMode="contain" />
        <Text style={s.title}>Koçum</Text>
      </View>
      <View style={s.body}>
        {screen === 'menu' && (
          <>
            <Text style={s.h2}>Nasıl giriş yapacaksınız?</Text>
            <View style={s.grid}>
              {ROLES.map(([name, desc, color]) => (
                <Pressable key={name} style={[s.role, { borderBottomColor: color }]}
                  onPress={() => { setRole(name); setScreen('login'); }}>
                  <Text style={s.bold}>{name}</Text>
                  <Text style={s.small}>{desc}</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
        {screen === 'login' && (
          <View style={s.card}>
            <Text style={s.h2}>{role} girişi</Text>
            <TextInput style={s.input} placeholder="E-posta" placeholderTextColor="#667" keyboardType="email-address" autoCapitalize="none" />
            <TextInput style={s.input} placeholder="Şifre" placeholderTextColor="#667" secureTextEntry />
            <Pressable style={s.button} onPress={login}><Text style={s.bold}>Giriş yap</Text></Pressable>
            <Text style={s.small}>Deneme sürümü: bilgi girmeden devam edebilirsiniz.</Text>
          </View>
        )}
        {screen === 'coach' && (
          <>
            <Card title="Özet (örnek veriler)" rows={[['Öğrenci', '12'], ['Bugünkü görüşme', '3']]} />
            <Card title="Günlük görüşmeler" rows={[['Öğrenci A', '10:00'], ['Öğrenci B', '14:30'], ['Öğrenci C', '17:00']]} />
            <Card title="Öğrenci performansları" rows={[['Öğrenci A', '%78'], ['Öğrenci B', '%64'], ['Öğrenci C', '%41']]} />
            <Card title="Bekleyen görevler" rows={[['Deneme analizi', '2'], ['Haftalık program', '4']]} />
          </>
        )}
        {screen === 'student' && (
          <>
            <View style={s.card}>
              <Text style={s.h2}>Bugünkü program</Text>
              {['Matematik: Problemler', 'Türkçe: Paragraf', 'Fizik: Hareket'].map((task, i) => (
                <Pressable key={task} style={s.row} accessibilityRole="checkbox" accessibilityState={{ checked: done[i] }}
                  onPress={() => setDone(done.map((d, j) => (j === i ? !d : d)))}>
                  <Text style={s.text}>{done[i] ? '☑' : '☐'}  {task}</Text>
                </Pressable>
              ))}
            </View>
            <Card title="Konu ilerlemesi (örnek)" rows={[['Matematik', '%62'], ['Türkçe', '%75'], ['Fen bilimleri', '%40']]} />
            <Pressable style={s.button} onPress={() => setScreen('exam')}><Text style={s.bold}>Deneme girişi ve analizi</Text></Pressable>
          </>
        )}
        {screen === 'exam' && <Deneme />}
        {screen !== 'menu' && (
          <Pressable style={s.back} onPress={() => setScreen('menu')}><Text style={s.bold}>Ana menüye dön</Text></Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function Card({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <View style={s.card}>
      <Text style={s.h2}>{title}</Text>
      {rows.map(([a, b]) => (
        <View key={a} style={s.row}><Text style={s.text}>{a}</Text><Text style={s.bold}>{b}</Text></View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  splash: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', gap: 24 },
  page: { flex: 1, backgroundColor: '#eef2f9' },
  header: { backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingTop: (StatusBar.currentHeight ?? 44) + 12, paddingBottom: 18, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  title: { fontSize: 40, fontWeight: '900', color: NAVY },
  body: { padding: 18, gap: 14 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  role: { width: '48%', height: 150, backgroundColor: '#fff', borderRadius: 20, borderBottomWidth: 6, alignItems: 'center', justifyContent: 'center', gap: 6 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 36 },
  h2: { fontSize: 20, fontWeight: '800', color: NAVY },
  bold: { fontSize: 17, fontWeight: '800', color: NAVY },
  text: { fontSize: 16, color: NAVY },
  small: { fontSize: 13, color: '#4f5d78' },
  input: { borderWidth: 2, borderColor: '#d5dcea', borderRadius: 12, padding: 14, fontSize: 16, color: NAVY },
  button: { backgroundColor: GOLD, borderRadius: 14, padding: 16, alignItems: 'center' },
  back: { alignItems: 'center', padding: 14 },
});
