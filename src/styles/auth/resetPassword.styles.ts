
import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    FONT_SIZE,
    FONT_WEIGHT,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    successButton: {
  backgroundColor: '#392276',
  borderRadius: 10,
},
    successBrand: {
        fontSize: 28,
        fontWeight: FONT_WEIGHT.extrabold,
        color: '#392276',
        textAlign: 'center',
    },

    successIconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    resetButton: {
        backgroundColor: '#392276',
        borderRadius: 10,
    },
    resetInput: {
        backgroundColor: '#FFFFFF',
        borderColor: '#DDD6FE',
        borderWidth: 1,
        borderRadius: 10,
    },
    formPanel: {
        flexGrow: 1,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 24,
    },
    successSubtitle: {
        textAlign: 'center',
        width: '100%',
        color: '#6B6478',
        fontSize: FONT_SIZE.sm,
        lineHeight: 22,
    },
    successTitle: {
        textAlign: 'center',
        width: '100%',
        color: '#392276',
        fontSize: 24,
        fontWeight: FONT_WEIGHT.extrabold,
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },
    resetSafeArea: {
        flex: 1,
        backgroundColor: '#392276',
    },
    keyboardView: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
        width: '100%',
        maxWidth: 430,
        alignSelf: 'center',
        paddingHorizontal: 0,
        paddingTop: 0,
        paddingBottom: 0,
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
        color: '#6D4DB3',
        fontSize: FONT_SIZE.sm,
        marginBottom: SPACING.lg,
    },
    form: {
        gap: SPACING.lg,
    },
    passwordField: {
        position: 'relative',
    },
    passwordInput: {
        paddingRight: 56,
    },
    visibilityButton: {
        position: 'absolute',
        right: 8,
        top: 24,
        width: 44,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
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
        color: '#6D4DB3',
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
