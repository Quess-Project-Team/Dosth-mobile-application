import React, { useState } from 'react';
import { styles } from '../../styles/auth/forgotPassword.styles';
import AnimatedAuthHeader from '../../components/auth/AnimatedAuthHeader';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';

import {
    COLORS,
    SPACING,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

export default function ForgotPasswordScreen() {
    const { role } = useLocalSearchParams<{ role?: string }>();
    const selectedRole = role === 'HELPER' ? 'HELPER' : 'CUSTOMER';

    const [mobile, setMobile] = useState('');
    const [error, setError] = useState('');


    const handleContinue = () => {
        if (!/^\d{10}$/.test(mobile.trim())) {
            setError('Enter a valid 10-digit mobile number');
            return;
        }

        setError('');

        router.push({
            pathname: '/(auth)/reset-password',
            params: {
                role: selectedRole,
                mobile: mobile.trim(),
            },
        });
    };


    const handleBackToLogin = () => {
        router.replace({
            pathname: '/(auth)/login',
            params: { role: selectedRole },
        });
    };

    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['top']}
        >
            <StatusBar style="light" />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <AnimatedAuthHeader
                        title="Forgot password?"
                        subtitle={`Enter the mobile number registered with your ${selectedRole === 'HELPER' ? 'helper' : 'customer'
                            } account.`}
                    />
                    <View style={styles.headerExtension} />
                    <View style={styles.formPanel}>
                        <View style={styles.form}>
                            <AppTextInput
                                label="Mobile Number"
                                placeholder="Enter your 10-digit mobile number"
                                value={mobile}
                                onChangeText={(text) => {
                                    setMobile(text);
                                    if (error) setError('');
                                }}
                                keyboardType="phone-pad"
                                maxLength={10}
                                error={error}
                                style={styles.mobileInput}
                            />

                            <AppButton
                                title="Continue"
                                onPress={handleContinue}
                                variant="primary"
                                size="medium"
                                fullWidth
                                style={styles.continueButton}
                            />

                            <Pressable
                                onPress={handleBackToLogin}
                                accessibilityRole="button"
                                style={styles.backButton}
                            >
                                <Text style={styles.backText}>
                                    Back to Login
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}