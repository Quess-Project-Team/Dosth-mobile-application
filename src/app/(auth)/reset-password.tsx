import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../../styles/auth/resetPassword.styles';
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
type UserRole = 'CUSTOMER' | 'HELPER';

export default function ResetPasswordScreen() {
    const { role, mobile } = useLocalSearchParams<{
        role?: string;
        mobile?: string;
    }>();

    const selectedRole: UserRole =
        role === 'HELPER' ? 'HELPER' : 'CUSTOMER';

    const [verificationCode, setVerificationCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [errors, setErrors] = useState({
        verificationCode: '',
        newPassword: '',
        confirmPassword: '',
    });

    const handleResetPassword = () => {
        const newErrors = {
            verificationCode: /^\d{6}$/.test(verificationCode)
                ? ''
                : 'Enter a valid 6-digit verification code',
            newPassword:
                newPassword.length >= 8
                    ? ''
                    : 'Password must contain at least 8 characters',
            confirmPassword:
                confirmPassword && confirmPassword === newPassword
                    ? ''
                    : 'Passwords do not match',
        };

        setErrors(newErrors);

        if (Object.values(newErrors).some(Boolean)) {
            return;
        }

        // UI-only mock flow: no verification or password update occurs.
        setIsSuccess(true);
    };

    const handleBackToLogin = () => {
        router.replace({
            pathname: '/(auth)/login',
            params: { role: selectedRole },
        });
    };


    if (isSuccess) {
        return (
            <SafeAreaView
                style={styles.safeArea}
                edges={['top']}
            >
                <StatusBar style="light" />

                <AnimatedAuthHeader
                    title="Password Reset Successful!"
                    subtitle="Your details passed the validation"
                />

                <View style={styles.successContainer}>
                    <View style={styles.successContent}>
                        <View style={styles.successIconContainer}>
                            <Ionicons
                                name="checkmark-circle"
                                size={100}
                                color="#22A06B"
                            />
                        </View>

                        <Text style={[styles.title, styles.successTitle]}>
                            Password Reset Successful!
                        </Text>

                        <Text style={[styles.subtitle, styles.successSubtitle]}>
                            Your details passed frontend validation. No
                            password was changed because backend
                            recovery is not connected yet.
                        </Text>
                    </View>

                    <View style={styles.successButtonWrap}>
                        <AppButton
                            title="Back to Login"
                            onPress={handleBackToLogin}
                            variant="primary"
                            size="medium"
                            fullWidth
                            style={styles.successButton}
                        />
                    </View>
                </View>
            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView
            style={styles.resetSafeArea}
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
                        title="Reset password"
                        subtitle={`Enter the verification code and choose a new password for your ${selectedRole === 'HELPER' ? 'helper' : 'customer'
                            } account.`}
                    />
                    <View style={styles.formPanel}>
                        {mobile ? (
                            <Text style={styles.mobileText}>
                                Mobile: {mobile}
                            </Text>
                        ) : null}

                        <View style={styles.form}>
                            <AppTextInput
                                label="Verification Code"
                                placeholder="Enter 6-digit code"
                                value={verificationCode}
                                onChangeText={setVerificationCode}
                                keyboardType="number-pad"
                                maxLength={6}
                                error={errors.verificationCode}
                                style={styles.resetInput}
                            />

                            <View style={styles.passwordField}>
                                <AppTextInput
                                    label="New Password"
                                    placeholder="Enter new password"
                                    value={newPassword}
                                    onChangeText={setNewPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                    error={errors.newPassword}
                                    helperText="Use at least 8 characters."
                                    style={[styles.resetInput, styles.passwordInput]}
                                />

                                <Pressable
                                    style={styles.visibilityButton}
                                    onPress={() => setShowPassword((v) => !v)}
                                    accessibilityRole="button"
                                >
                                    <Ionicons
                                        name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                                        size={20}
                                        color="#6D4DB3"
                                    />
                                </Pressable>
                            </View>

                            <View style={styles.passwordField}>
                                <AppTextInput
                                    label="Confirm New Password"
                                    placeholder="Re-enter new password"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry={!showConfirmPassword}
                                    autoCapitalize="none"
                                    error={errors.confirmPassword}
                                    style={[styles.resetInput, styles.passwordInput]}
                                />

                                <Pressable
                                    style={styles.visibilityButton}
                                    onPress={() =>
                                        setShowConfirmPassword((v) => !v)
                                    }
                                    accessibilityRole="button"
                                >
                                    <Ionicons
                                        name={
                                            showConfirmPassword ? 'eye-off-outline' : 'eye-outline'
                                        }
                                        size={20}
                                        color="#6D4DB3"
                                    />
                                </Pressable>
                            </View>

                            <AppButton
                                title="Reset Password"
                                onPress={handleResetPassword}
                                variant="primary"
                                size="medium"
                                fullWidth
                                style={styles.resetButton}
                            />

                            <Pressable
                                onPress={handleBackToLogin}
                                style={styles.backButton}
                                accessibilityRole="button"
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