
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
        backgroundColor: '#392276',
    },

    scrollContent: {
        flexGrow: 1,
        backgroundColor: '#392276',
    },

    stickySearchContainer: {
        backgroundColor: '#392276',
        paddingHorizontal: SPACING.md,
        paddingTop: 16,
        paddingBottom: 16,
        position: 'relative',
        overflow: 'hidden',
        borderWidth: 0,
        borderTopWidth: 0,
        borderBottomWidth: 0,
        borderColor: 'transparent',
        elevation: 0,
        shadowOpacity: 0,
    },

    stickySearchContainerActive: {
        backgroundColor: 'transparent',
    },

    stickySearchBlur: {
        ...StyleSheet.absoluteFill,
    },

    stickySearchTint: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
    },

    mainContent: {
        flexGrow: 1,
        paddingHorizontal: SPACING.md,
        paddingTop: 24,
        paddingBottom: 52 + SPACING.lg,
        backgroundColor: '#F8F6FC',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        marginTop: 0,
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
        justifyContent: 'flex-start',
        columnGap: '3.5%',
        rowGap: 12,
        marginBottom: SPACING.md,
    },
});
