import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import {
  COLORS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface ProfileHeaderProps {
  name?: string;
  approvalStatus?: string;
  phone?: string;
  avatarUri?: string | null;
  avatarHeaders?: Record<string, string>;
  isUpdatingAvatar?: boolean;
  onAvatarPress?: () => void;
}

export default function ProfileHeader({
  name,
  approvalStatus,
  phone,
  avatarUri,
  avatarHeaders,
  isUpdatingAvatar = false,
  onAvatarPress,
}: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headingRow}>
        {onAvatarPress ? (
          <Pressable
            onPress={onAvatarPress}
            disabled={isUpdatingAvatar}
            style={styles.avatarWrapper}
            accessibilityRole="button"
            accessibilityLabel="Change profile picture"
          >
            {avatarUri ? (
              <Image
                source={
                  avatarHeaders
                    ? { uri: avatarUri, headers: avatarHeaders }
                    : { uri: avatarUri }
                }
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={24} color={COLORS.primary} />
              </View>
            )}
            <View style={styles.cameraBadge}>
              {isUpdatingAvatar ? (
                <ActivityIndicator size={10} color={COLORS.white} />
              ) : (
                <Ionicons name="camera" size={12} color={COLORS.white} />
              )}
            </View>
          </Pressable>
        ) : null}

        <View style={styles.titleContainer}>
          <Text style={styles.title}>{name || 'My profile'}</Text>
          <Text style={styles.subtitle}>
            {phone ? `${phone} · Professional profile` : 'Your professional profile'}
          </Text>
        </View>

        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>{approvalStatus || 'Live'}</Text>
        </View>
      </View>

      {/* Description */}
      <View style={styles.descriptionContainer}>
        <View style={styles.descriptionIcon}>
          <Ionicons
            name="person-outline"
            size={17}
            color={COLORS.primary}
          />
        </View>

        <Text style={styles.description}>
          This is how customers see you when browsing helpers.
          A complete profile helps build trust and get more service requests.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.lg,
  },

  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  avatarWrapper: {
    position: 'relative',
    width: 52,
    height: 52,
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  avatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  titleContainer: {
    flex: 1,
  },

  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xxl,
    fontWeight: FONT_WEIGHT.bold,
  },

  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 3,
  },

  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full ?? 20,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },

  liveText: {
    color: COLORS.success,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.semibold,
  },

  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.md,
  },

  descriptionIcon: {
    marginRight: SPACING.sm,
    marginTop: 1,
  },

  description: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    lineHeight: 19,
  },
});