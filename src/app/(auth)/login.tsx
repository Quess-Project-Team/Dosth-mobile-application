import { useState } from 'react';
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../../context/authContext';

export default function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'HELPER'>('CUSTOMER');
  const { requestOtp } = useAuth();

  const handleRequestOtp = async () => {
    if (!/^\d{10}$/.test(phoneNumber)) {
      Alert.alert('Invalid number', 'Enter a valid 10-digit phone number.');
      return;
    }

    try {
      await requestOtp(phoneNumber);

      router.push({
        pathname: '/(auth)/otp',
        params: { phoneNumber, role },
      });
    } catch {
      Alert.alert('Error', 'Unable to request OTP. Please try again.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to DOSTH</Text>
      <Text style={styles.subtitle}>Enter your phone number to continue.</Text>

      <TextInput
        style={styles.input}
        placeholder="10-digit phone number"
        keyboardType="phone-pad"
        maxLength={10}
        value={phoneNumber}
        onChangeText={setPhoneNumber}
      />

      <Text style={styles.label}>Continue as</Text>

      <View style={styles.roleContainer}>
        <Button title="Customer" onPress={() => setRole('CUSTOMER')} />
        <Button title="Helper" onPress={() => setRole('HELPER')} />
      </View>

      <Text style={styles.selectedRole}>Selected role: {role}</Text>

      <Button title="Send OTP" onPress={handleRequestOtp} />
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
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    color: '#64748B',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    padding: 14,
    marginBottom: 20,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
  },
  roleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  selectedRole: {
    marginBottom: 20,
    color: '#64748B',
  },
});