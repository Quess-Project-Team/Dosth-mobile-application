import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../../context/authContext';

export default function CustomerHomeScreen() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to DOSTH!</Text>

      <Text style={styles.subtitle}>
        Hello, {user?.name || 'Customer'}
      </Text>

      <Text style={styles.description}>
        Find trusted helpers for your everyday needs.
      </Text>

      <Text style={styles.status}>
        Customer Dashboard
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 8,
  },
  description: {
    color: '#64748B',
    marginBottom: 24,
  },
  status: {
    fontWeight: '600',
  },
});