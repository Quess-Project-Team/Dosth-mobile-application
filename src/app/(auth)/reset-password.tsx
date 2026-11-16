
import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppButton from '../../components/common/AppButton';
import AppTextInput from '../../components/common/AppTextInput';
import { platformAlert } from '../../utils/platformAlert';

import {
    COLORS,
    SPACING,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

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
            <SafeAreaView style={styles.safeArea}>
                <StatusBar style="dark" />

                <View style={styles.successContainer}>
                    <Text style={styles.brandName}>Dosth</Text>

                    {/* Success checkmark icon */}
                    <View style={styles.successIconContainer}>
                        <Ionicons
                            name="checkmark-circle"
                            size={80}
                            color={COLORS.primary}
                        />
                    </View>

                    <Text style={[styles.title, styles.successTitle]}>
                        Password Reset Successful!
                    </Text>

<Text style={[styles.subtitle, styles.successSubtitle]}>
  Your details passed frontend validation.
  No password was changed because backend
  recovery is not connected yet.
</Text>


                    <AppButton
                        title="Back to Login"
                        onPress={handleBackToLogin}
                        variant="primary"
                        size="medium"
                        fullWidth
                    />
                </View>
            </SafeAreaView>
        );
    }


    return (
        <SafeAreaView
            style={styles.safeArea}
            edges={['top', 'bottom']}
        >
            <StatusBar style="dark" />

            <KeyboardAvoidingView
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.content}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <Text style={styles.brandName}>Dosth</Text>

                    <Text style={styles.title}>Reset password</Text>

                    <Text style={styles.subtitle}>
                        Enter the verification code and choose a new
                        password for your {selectedRole === 'HELPER'
                            ? 'helper'
                            : 'customer'} account.
                    </Text>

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
                            />

                            <Pressable
                                style={styles.visibilityButton}
                                onPress={() => setShowPassword((v) => !v)}
                                accessibilityRole="button"
                            >
                                <Text style={styles.visibilityText}>
                                    {showPassword ? 'Hide password' : 'Show password'}
                                </Text>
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
                            />

                            <Pressable
                                style={styles.visibilityButton}
                                onPress={() =>
                                    setShowConfirmPassword((v) => !v)
                                }
                                accessibilityRole="button"
                            >
                                <Text style={styles.visibilityText}>
                                    {showConfirmPassword
                                        ? 'Hide password'
                                        : 'Show password'}
                                </Text>
                            </Pressable>
                        </View>

                        <AppButton
                            title="Reset Password"
                            onPress={handleResetPassword}
                            variant="primary"
                            size="medium"
                            fullWidth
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
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
successSubtitle: {
  textAlign: 'center',
  width: '100%',
},
    successTitle: {
  textAlign: 'center',
  width: '100%',
},
    successIconContainer: {
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        paddingHorizontal: SPACING.lg,
        paddingTop: SPACING.xl,
        paddingBottom: SPACING.xl,
    },
    brandName: {
        fontSize: 23,
        fontWeight: FONT_WEIGHT.extrabold,
        color: COLORS.primary,
        marginBottom: 56,
    },
    title: {
        fontSize: FONT_SIZE.xl,
        fontWeight: FONT_WEIGHT.extrabold,
        color: COLORS.text,
        marginBottom: SPACING.sm,
    },
    subtitle: {
        fontSize: FONT_SIZE.sm,
        lineHeight: 21,
        color: COLORS.textSecondary,
        marginBottom: SPACING.lg,
    },
    mobileText: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.sm,
        marginBottom: SPACING.lg,
    },
    form: {
        gap: SPACING.lg,
    },
    passwordField: {
        gap: SPACING.xs,
    },
    visibilityButton: {
        alignSelf: 'flex-end',
        paddingVertical: SPACING.xs,
        paddingHorizontal: SPACING.sm,
    },
    visibilityText: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.medium,
    },
    backButton: {
        alignSelf: 'center',
        paddingVertical: SPACING.sm,
    },
    backText: {
        color: COLORS.primary,
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
    },
    successContainer: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: SPACING.lg,
        gap: SPACING.lg,
    },
});
