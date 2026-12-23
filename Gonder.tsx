import { useEffect, useState } from 'react';
import { Alert, Pressable, Share, Text, TextInput, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MARK } from './ortak';
import { s } from './stil';

export default function Gonder() {
  const [name, setName] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('takma-ad').then((v) => v && setName(v)).catch(() => {});
  }, []);

  const send = async () => {
    if (!name.trim()) return Alert.alert('Takma ad gerekli', 'Koçunun seni tanıyacağı bir ad yaz.');
    try {
      let id = await AsyncStorage.getItem('ogrenci-id');
      if (!id) {
        id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        await AsyncStorage.setItem('ogrenci-id', id);
      }
      await AsyncStorage.setItem('takma-ad', name.trim());
      const exams = JSON.parse((await AsyncStorage.getItem('tyt-denemeler')) ?? '[]');
      const tasks = JSON.parse((await AsyncStorage.getItem('calisma-programi')) ?? '[]');
      await Share.share({ message: MARK + JSON.stringify({ id, name: name.trim(), sent: Date.now(), exams, tasks }) });
    } catch {
      Alert.alert('Hata', 'Gönderilemedi.');
    }
  };

  return (
    <View style={s.card}>
      <Text style={s.h2}>Koçuma gönder</Text>
      <Text style={s.text}>Denemelerin ve programın tek mesaj olarak hazırlanır. Mesajı değiştirmeden koçuna gönder.</Text>
      <TextInput style={s.input} placeholder="Takma adın" placeholderTextColor="#667" maxLength={30} value={name} onChangeText={setName} />
      <Pressable style={s.button} onPress={send}><Text style={s.h2}>Gönder</Text></Pressable>
    </View>
  );
}
