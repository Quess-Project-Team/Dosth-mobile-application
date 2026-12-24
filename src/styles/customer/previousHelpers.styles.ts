
import { StyleSheet } from 'react-native';
import { FONT_WEIGHT } from '../../constants/theme';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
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
        marginBottom: 18,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    headingText: {
        flex: 1,
    },
    title: {
        fontSize: 20,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },
    subtitle: {
        fontSize: 12,
        color: '#6B6478',
        marginTop: 3,
    },
    filters: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 7,
        marginBottom: 18,
    },
    filterButton: {
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E4EC',
        backgroundColor: '#FFFFFF',
    },
    filterSelected: {
        backgroundColor: '#FFF2C2',
        borderColor: '#FFC619',
    },
    filterText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.medium,
        color: '#151629',
    },
    filterSelectedText: {
        color: '#151629',
        fontWeight: FONT_WEIGHT.semibold,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        marginBottom: 10,
    },
    helperList: {
        gap: 12,
    },
    helperCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#CBBBEA',
        borderRadius: 15,
        padding: 14,
    },
    helperTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E8DEF4',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#4C2886',
    },
    helperInfo: {
        flex: 1,
    },
    helperName: {
        fontSize: 14,
        fontWeight: FONT_WEIGHT.bold,
        color: '#392276',
    },
    helperMeta: {
        fontSize: 11,
        color: '#6B6478',
        marginTop: 3,
    },
    statusBadge: {
        borderRadius: 20,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },
    onlineBadge: {
        backgroundColor: '#DCFCE7',
    },
    offlineBadge: {
        backgroundColor: '#F1F0F4',
    },
    statusText: {
        fontSize: 10,
        fontWeight: FONT_WEIGHT.semibold,
    },
    onlineText: {
        color: '#166534',
    },
    offlineText: {
        color: '#6B6478',
    },
    serviceBox: {
        backgroundColor: '#F8F6FC',
        borderRadius: 9,
        padding: 10,
        marginTop: 12,
    },
    serviceText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#392276',
    },
    bookingDate: {
        fontSize: 11,
        color: '#6B6478',
        marginTop: 5,
    },
    cardFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 13,
    },
    rating: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.semibold,
        color: '#50465F',
    },
    bookButton: {
        backgroundColor: '#392276',
        borderRadius: 9,
        paddingHorizontal: 17,
        paddingVertical: 10,
    },
    bookButtonText: {
        fontSize: 12,
        fontWeight: FONT_WEIGHT.bold,
        color: '#FFFFFF',
    },
    stateBox: {
        alignItems: 'center',
        paddingVertical: 45,
        paddingHorizontal: 20,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
        marginTop: 12,
    },
    emptyDescription: {
        fontSize: 12,
        lineHeight: 18,
        color: '#6B6478',
        textAlign: 'center',
        marginTop: 7,
    },
    exploreButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: '#FFC619',
        borderRadius: 12,
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginTop: 22,
        minHeight: 44,
    },
    exploreButtonText: {
        fontSize: 13,
        fontWeight: FONT_WEIGHT.bold,
        color: '#151629',
    },
});
