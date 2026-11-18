
import { StyleSheet } from 'react-native';

import {
    COLORS,
    SPACING,
} from '../../constants/theme';

export const styles = StyleSheet.create({
    animatedCircle: {
        position: 'absolute',
        width: 210,
        height: 210,
        borderRadius: 105,
        backgroundColor: '#4C2C91',
        right: -75,
        top: -90,
        opacity: 0.65,
    },
    container: {
        backgroundColor: '#392276',
        paddingHorizontal: SPACING.md,
        paddingTop: 16,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#392276',
        position: 'relative',
        overflow: 'hidden',
    },

    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    brandName: {
        fontSize: 25,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },

    notificationButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: '#6D4DB3',
        backgroundColor: '#50358E',
        alignItems: 'center',
        justifyContent: 'center',
    },

    locationContainer: {
        marginTop: 16,
        alignSelf: 'stretch',
    },

    locationLabel: {
        fontSize: 11,
        color: '#D9CFF3',
        marginBottom: 4,
    },

    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.xs,
    },

    locationText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#FFFFFF',
        flexShrink: 1,
    },
});
