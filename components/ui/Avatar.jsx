import { View, Text, StyleSheet } from 'react-native';

export default function Avatar({ initials, size = 36, color = '#F26522' }) {
  const fontSize = Math.round(size * 0.36);
  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: size * 0.28, backgroundColor: color + '22' }]}>
      <Text style={[styles.text, { fontSize, color }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { alignItems: 'center', justifyContent: 'center' },
  text: { fontWeight: '700', letterSpacing: -0.3 },
});
