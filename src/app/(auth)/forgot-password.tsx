import BackButton from '../../components/common/BackButton';
import React, { useState } from 'react';
import { styles } from '../../styles/auth/forgotPassword.styles';
import {
    Image,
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

import Ionicons from '@expo/vector-icons/Ionicons';
import { CUSTOMER_AUTH_COLORS } from '../../constants/theme';

export default function ForgotPasswordScreen() {
    const { role } = useLocalSearchParams<{ role?: string }>();
    const selectedRole = role === 'HELPER' ? 'HELPER' : 'CUSTOMER';
    const isCustomer = selectedRole === 'CUSTOMER';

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
            style={[styles.safeArea, styles.customerSafeArea]}
            edges={['top', 'bottom']}
        >
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <BackButton fallback="/(auth)/login" />
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={[styles.formPanel, styles.customerFormPanel]}>
                        <View style={styles.form}>
                            <View>
                                <Text style={[styles.customerBrand, { marginLeft: 44 }]}>MyDosth</Text>
                                <View style={styles.customerIllustrationBox}>
                                    <Image
                                        source={require('../../../assets/welcome/forgot-password-3d.webp')}
                                        style={{ width: 200, height: 200 }}
                                        resizeMode="contain"
                                        accessibilityLabel="Password recovery security illustration"
                                    />
                                </View>
                                <Text style={styles.customerTitle}>Forgot password?</Text>
                                <Text style={styles.customerSubtitle}>
                                    {`Enter the mobile number registered with your ${isCustomer ? 'customer' : 'helper'} account.`}
                                </Text>
                            </View>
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
                                style={[
                                    styles.mobileInput,
                                    styles.customerMobileInput,
                                ]}
                            />

                            <View style={styles.customerInfoCard}>
                                <Ionicons
                                    name="shield-checkmark"
                                    size={18}
                                    color={CUSTOMER_AUTH_COLORS.navy}
                                />
                                <Text style={styles.customerInfoText}>
                                    We will send a one-time verification code to your registered mobile number.
                                </Text>
                            </View>

                            <View style={styles.customerActions}>
                                <AppButton
                                    title="Continue"
                                    onPress={handleContinue}
                                    variant="primary"
                                    size="medium"
                                    fullWidth
                                    style={styles.customerContinueButton}
                                    textColor={CUSTOMER_AUTH_COLORS.navy}
                                />

                                <Pressable
                                    onPress={handleBackToLogin}
                                    accessibilityRole="button"
                                    style={[styles.backButton, styles.customerBackRow]}
                                >
                                    <Ionicons
                                        name="arrow-back"
                                        size={16}
                                        color={CUSTOMER_AUTH_COLORS.navy}
                                    />
                                    <Text
                                        style={[
                                            styles.backText,
                                            styles.customerBackText,
                                        ]}
                                    >
                                        Back to Login
                                    </Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}