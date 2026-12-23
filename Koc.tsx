import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parse, Student } from './ortak';
import { s } from './stil';

const KEY = 'koc-ogrenciler';
const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const fmt = (n: number) => n.toFixed(2).replace('.', ',');

export default function Koc() {
  const [list, setList] = useState<Student[]>([]);
  const [ready, setReady] = useState(false);
  const [text, setText] = useState('');
  const [open, setOpen] = useState('');

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => { if (v) setList(JSON.parse(v)); setReady(true); })
      .catch(() => Alert.alert('Hata', 'Kayıtlar okunamadı.'));
  }, []);

  const store = async (next: Student[]) => {
    try {
      await AsyncStorage.setItem(KEY, JSON.stringify(next));
      setList(next);
      return true;
    } catch {
      Alert.alert('Hata', 'Kaydedilemedi.');
      return false;
    }
  };

  const take = async () => {
    if (!ready) return;
    const d = parse(text);
    if (!d) return Alert.alert('Okunamadı', 'Öğrenciden gelen mesajın tamamını yapıştırın.');
    const old = list.find((x) => x.id === d.id);
    if (old && old.sent > d.sent) return Alert.alert('Eski mesaj', 'Bu öğrencinin daha yeni bilgisi zaten kayıtlı.');
    if (await store([d, ...list.filter((x) => x.id !== d.id)])) {
      setText('');
      Alert.alert('Alındı', `${d.name} güncellendi.`);
    }
  };

  const remove = (x: Student) =>
    Alert.alert(`${x.name} silinsin mi?`, '', [
      { text: 'Vazgeç' },
      { text: 'Sil', style: 'destructive', onPress: () => store(list.filter((y) => y.id !== x.id)) },
    ]);

  return (
    <>
      <View style={s.card}>
        <Text style={s.h2}>Öğrenciden gelen bilgiyi al</Text>
        <Text style={s.text}>WhatsApp’ta mesaja basılı tutup kopyalayın, aşağıya yapıştırın.</Text>
        <TextInput style={[s.input, { height: 90 }]} multiline value={text} onChangeText={setText} />
        <Pressable style={s.button} onPress={take}><Text style={s.h2}>Al</Text></Pressable>
      </View>
      {list.map((x) => (
        <Pressable key={x.id} style={s.card} onPress={() => setOpen(open === x.id ? '' : x.id)} onLongPress={() => remove(x)}>
          <Text style={s.h2}>{x.name}</Text>
          <Text style={s.text}>Gönderim: {new Date(x.sent).toLocaleDateString('tr-TR')}</Text>
          {open === x.id && (
            <>
              <Text style={s.h2}>Denemeler (toplam net)</Text>
              {x.exams.map((e, i) => (
                <Text key={i} style={s.text}>{e.date}: {fmt(e.nets.reduce((a, b) => a + b, 0))}  (Tür {fmt(e.nets[0])}, Sos {fmt(e.nets[1])}, Mat {fmt(e.nets[2])}, Fen {fmt(e.nets[3])})</Text>
              ))}
              <Text style={s.h2}>Program</Text>
              {[...x.tasks].sort((a, b) => a.day - b.day).map((t, i) => (
                <Text key={i} style={s.text}>{t.done ? '☑' : '☐'} {DAYS[t.day]} · {t.lesson}: {t.topic}</Text>
              ))}
            </>
          )}
        </Pressable>
      ))}
      {list.length > 0 && <Text style={s.text}>Ayrıntı için dokunun, silmek için basılı tutun.</Text>}
    </>
  );
}
