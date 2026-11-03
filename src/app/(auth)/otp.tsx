import { useState } from 'react';
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/authContext';

export default function OtpScreen() {
  const { phoneNumber, role } = useLocalSearchParams<{
    phoneNumber: string;
    role: 'CUSTOMER' | 'HELPER';
  }>();

  const [otp, setOtp] = useState('');
  const { login, isLoading } = useAuth();

  const handleVerifyOtp = async () => {
    if (!/^\d{6}$/.test(otp)) {
      Alert.alert('Invalid OTP', 'Enter the 6-digit OTP.');
      return;
    }

    try {
      await login(phoneNumber, otp, role);

      router.replace(
        role === 'CUSTOMER'
          ? '/customer/(tabs)'
          : '/helper/(tabs)',
      );
    } catch (error) {
      Alert.alert(
        'Verification failed',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify OTP</Text>

      <Text style={styles.subtitle}>
        Enter the 6-digit code sent to {phoneNumber}.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Enter OTP"
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={setOtp}
      />

      <Button
        title={isLoading ? 'Verifying...' : 'Verify & Continue'}
        onPress={handleVerifyOtp}
        disabled={isLoading}
      />

      <Text style={styles.note}>
        Development mode: Use OTP 123456.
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
    letterSpacing: 8,
    fontSize: 20,
  },
  note: {
    marginTop: 16,
    textAlign: 'center',
    color: '#64748B',
  },
});