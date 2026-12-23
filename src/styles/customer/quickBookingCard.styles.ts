
import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
    BORDER_RADIUS,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    container: {
        backgroundColor: '#392276',
        borderRadius: BORDER_RADIUS.lg,
        padding: SPACING.md,
        marginBottom: SPACING.lg,
    },

    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
    },

    description: {
        fontSize: 13,
        lineHeight: 19,
        color: '#E5DDF7',
        marginTop: SPACING.sm,
        marginBottom: SPACING.md,
    },

    bookButton: {
        minHeight: 46,
        borderRadius: BORDER_RADIUS.md,
        backgroundColor: '#FFFFFF',
        borderColor: '#FFFFFF',
        borderWidth: 1,
    },
});