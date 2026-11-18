
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    header: {
        backgroundColor: '#392276',
        minHeight: 175,
        overflow: 'hidden',
        position: 'relative',
    },

    circle: {
        position: 'absolute',
        width: 210,
        height: 210,
        borderRadius: 105,
        backgroundColor: '#4C2C91',
        right: -75,
        top: -90,
        opacity: 0.65,
    },

    content: {
        paddingHorizontal: 22,
        paddingTop: 20,
        paddingBottom: 20,
        zIndex: 1,
    },

    helperBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#FFD43B',
        borderRadius: 7,
        paddingHorizontal: 9,
        paddingVertical: 3,
        marginTop: 20,
        marginBottom: 2,
    },

    helperBadgeText: {
        color: '#392276',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 0.5,
    },

    title: {
        color: '#FFFFFF',
        fontSize: 25,
        lineHeight: 30,
        fontWeight: '800',
        marginTop: 18,
    },

    subtitle: {
        color: '#DCD4F3',
        fontSize: 12,
        lineHeight: 17,
        marginTop: 5,
    },
});
