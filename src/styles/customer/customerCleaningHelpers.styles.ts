import { StyleSheet } from 'react-native';
import { COLORS, FONT_WEIGHT } from '../../constants/theme';
export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F8F6FC',
    },

    container: {
        flex: 1,
        width: '100%',
        maxWidth: 600,
        alignSelf: 'center',
    },

    scrollView: {
        flex: 1,
    },

    content: {
        paddingHorizontal: 18,
        paddingTop: 12,
        paddingBottom: 20,
    },

    headingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
    },

    backButton: {
        width: 25,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },

    headingText: {
        flex: 1,
    },

    title: {
        fontSize: 18,
        lineHeight: 23,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },

    subtitle: {
        fontSize: 11,
        lineHeight: 15,
        color: '#6B6478',
    },

    filters: {
        flexDirection: 'row',
        gap: 6,
        marginBottom: 10,
        flexWrap: 'wrap',
    },

    filterButton: {
        paddingHorizontal: 13,
        paddingVertical: 7,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#CBBBEA',
        backgroundColor: '#FFFFFF',
    },

    filterSelected: {
        backgroundColor: '#392276',
        borderColor: '#392276',
    },

    filterText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.medium,
        color: '#392276',
    },

    filterSelectedText: {
        color: '#FFFFFF',
        fontWeight: FONT_WEIGHT.semibold,
    },

    helperList: {
        gap: 10,
    },

    helperCard: {
        backgroundColor: '#FFFFFF',
        borderColor: '#CBBBEA',
        borderWidth: 1,
        borderRadius: 15,
        padding: 13,
    },

    helperTop: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 9,
    },

    avatar: {
        width: 49,
        height: 49,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
    },

    avatarText: {
        fontSize: 15,
        fontWeight: FONT_WEIGHT.bold,
    },

    helperInfo: {
        flex: 1,
        minWidth: 0,
    },

    helperName: {
        fontSize: 14,
        lineHeight: 19,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
        marginBottom: 2,
    },

    helperMeta: {
        fontSize: 11,
        lineHeight: 16,
        color: '#6B6478',
    },

    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 8,
        paddingVertical: 5,
        flexShrink: 0,
    },

    statusText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
    },

    onlineBadge: {
        backgroundColor: '#DCFCE7',
    },

    onlineText: {
        color: '#166534',
    },

    busyBadge: {
        backgroundColor: '#EEE8FA',
    },

    busyText: {
        color: '#6D4DB3',
    },

    introduction: {
        fontSize: 12,
        lineHeight: 16,
        color: '#50465F',
        marginTop: 10,
    },

    footer: {
        paddingHorizontal: 18,
        paddingTop: 10,
        paddingBottom: 12,
        backgroundColor: '#F8F6FC',
    },

    matchButton: {
        minHeight: 45,
        backgroundColor: '#392276',
        borderRadius: 11,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 10,
    },

    matchText: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#FFFFFF',
        textAlign: 'center',
    },

    footerDescription: {
        fontSize: 11,
        lineHeight: 16,
        color: '#6B6478',
        textAlign: 'center',
        marginTop: 10,
        paddingHorizontal: 5,
    },
});
