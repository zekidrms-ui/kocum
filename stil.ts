import { StyleSheet } from 'react-native';

const NAVY = '#0f2a5c';
export const s = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 10 },
  h2: { fontSize: 18, fontWeight: '800', color: NAVY },
  text: { fontSize: 14, color: NAVY },
  input: { borderWidth: 2, borderColor: '#d5dcea', borderRadius: 12, padding: 12, color: NAVY, textAlignVertical: 'top' },
  button: { backgroundColor: '#ffc42e', borderRadius: 14, padding: 14, alignItems: 'center' },
});
