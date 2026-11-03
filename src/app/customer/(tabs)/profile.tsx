import { Alert, Button, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../../context/authContext';

export default function CustomerProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      Alert.alert('Error', 'Unable to logout. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Customer Profile</Text>

      <Text style={styles.label}>Name: {user?.name}</Text>
      <Text style={styles.label}>Phone: {user?.phoneNumber}</Text>
      <Text style={styles.label}>Role: {user?.role}</Text>

      <View style={styles.button}>
        <Button title="Logout" color="#DC2626" onPress={handleLogout} />
      </View>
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
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    marginBottom: 12,
  },
  button: {
    marginTop: 24,
  },
});