
import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#392276',
    },

    scrollView: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },

    scrollContent: {
        paddingBottom: SPACING.lg,
    },

    mainContent: {
        paddingHorizontal: SPACING.md,
        paddingTop: 24,
        paddingBottom: 52,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: -32,
    },

    pageTitle: {
        fontSize: 26,
        fontWeight: '800',
        lineHeight: 34,
        color: '#392276',
        marginBottom: 20,
    },

    servicesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 16,
    },

    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#392276',
    },
    hourlyRateLabel: {
        fontSize: 12,
        color: '#6B6478',
    },

    servicesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 12,
        marginBottom: SPACING.md,
    },
});
