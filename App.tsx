import { useEffect, useState } from 'react';
import { BackHandler, Image, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Deneme from './Deneme';
import Program from './Program';
import Gonder from './Gonder';
import Koc from './Koc';

type Screen = 'splash' | 'menu' | 'exam' | 'plan' | 'send' | 'coach';
const NAVY = '#0f2a5c', GOLD = '#ffc42e', BLUE = '#1668c7';
const MENU: [Screen, string, string, string][] = [
  ['plan', 'Çalışma programım', 'Günlük görevlerini planla', BLUE],
  ['exam', 'Denemelerim', 'Net hesapla, gelişimini gör', GOLD],
  ['send', 'Koçuma gönder', 'Denemelerini ve programını paylaş', '#c92a2a'],
  ['coach', 'Koç girişi', 'Öğrenci bilgilerini al ve gör', NAVY],
];

export default function App() {
  const [screen, setScreen] = useState<Screen>('splash');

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

  return (
    <ScrollView style={s.page} contentContainerStyle={{ paddingBottom: 64 }} keyboardShouldPersistTaps="handled">
      <StatusBar barStyle="dark-content" />
      <View style={s.header}>
        <Image source={require('./logo.png')} style={{ width: 170, height: 122 }} resizeMode="contain" />
        <Text style={s.title}>Koçum</Text>
      </View>
      <View style={s.body}>
        {screen === 'menu' && MENU.map(([target, name, desc, color]) => (
          <Pressable key={target} style={[s.card, { borderBottomColor: color }]} onPress={() => setScreen(target)}>
            <Text style={s.h2}>{name}</Text>
            <Text style={s.small}>{desc}</Text>
          </Pressable>
        ))}
        {screen === 'exam' && <Deneme />}
        {screen === 'plan' && <Program />}
        {screen === 'send' && <Gonder />}
        {screen === 'coach' && <Koc />}
        {screen !== 'menu' && (
          <Pressable style={s.back} onPress={() => setScreen('menu')}><Text style={s.h2}>Ana menüye dön</Text></Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  splash: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', gap: 24 },
  page: { flex: 1, backgroundColor: '#eef2f9' },
  header: { backgroundColor: '#fff', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, paddingTop: (StatusBar.currentHeight ?? 44) + 12, paddingBottom: 18, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
  title: { fontSize: 40, fontWeight: '900', color: NAVY },
  body: { padding: 18, gap: 14 },
  card: { backgroundColor: '#fff', borderRadius: 20, borderBottomWidth: 6, padding: 24, gap: 6 },
  h2: { fontSize: 20, fontWeight: '800', color: NAVY },
  small: { fontSize: 13, color: '#4f5d78' },
  back: { alignItems: 'center', padding: 14 },
});
