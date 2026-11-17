
import React, { useState } from 'react';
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

                    <Text style={styles.title}>Forgot password?</Text>

                    <Text style={styles.subtitle}>
                        Enter the mobile number registered with your
                        {selectedRole === 'HELPER' ? ' helper' : ' customer'} account.
                    </Text>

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
                        />

                        <AppButton
                            title="Continue"
                            onPress={handleContinue}
                            variant="primary"
                            size="medium"
                            fullWidth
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
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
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
        marginBottom: SPACING.xl,
    },
    form: {
        gap: SPACING.lg,
    },
    backButton: {
        alignSelf: 'center',
        paddingVertical: SPACING.sm,
    },
    backText: {
        fontSize: FONT_SIZE.sm,
        fontWeight: FONT_WEIGHT.bold,
        color: COLORS.primary,
    },
});
