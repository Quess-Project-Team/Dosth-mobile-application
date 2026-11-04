import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../../context/authContext';

export default function HelperHomeScreen() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to DOSTH!</Text>

      <Text style={styles.subtitle}>
        Hello, {user?.name || 'Helper'}
      </Text>

      <Text style={styles.description}>
        Manage your availability and service requests here.
      </Text>

      <Text style={styles.status}>
        Helper Dashboard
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