import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AppCard from '../../components/common/AppCard';
import AppButton from '../../components/common/AppButton';

import {
  COLORS,
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../constants/theme';

type Audience = 'customer' | 'helper';
type LegalType = 'terms' | 'privacy';

interface LegalDocument {
  audience: Audience;
  type: LegalType;
  title: string;
  content: string;
  version: number;
  updatedAt: string;
}

type ScreenStatus = 'loading' | 'success' | 'not-found' | 'error';

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1'
).replace(/\/+$/, '');

const getCacheKey = (audience: Audience, type: LegalType) =>
  `dosth_legal_${audience}_${type}`;

const isValidAudience = (value: string): value is Audience =>
  value === 'customer' || value === 'helper';

const isValidLegalType = (value: string): value is LegalType =>
  value === 'terms' || value === 'privacy';

const formatDate = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const safeOpenLink = async (url: string) => {
  try {
    const trimmedUrl = url.trim();

    if (!/^(https?:\/\/|mailto:|tel:)/i.test(trimmedUrl)) {
      return;
    }

    await Linking.openURL(trimmedUrl);
  } catch {
    // Ignore unsupported or unavailable links.
  }
};

/**
 * Renders a safe subset of inline Markdown.
 *
 * Supported:
 * - Bold
 * - Italic
 * - Links
 *
 * Raw HTML and images are ignored.
 */
function renderInlineMarkdown(text: string, keyPrefix: string) {
  const sanitized = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<[^>]*>/g, '');

  const pattern =
    /(\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+|tel:[^)\s]+)\)|\*\*(.+?)\*\*|__(.+?)__|\*(.+?)\*|_(.+?)_)/g;

  const elements: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(sanitized)) !== null) {
    if (match.index > lastIndex) {
      elements.push(
        <Text key={`${keyPrefix}-text-${index++}`}>
          {sanitized.slice(lastIndex, match.index)}
        </Text>
      );
    }

    if (match[2] && match[3]) {
      elements.push(
        <Text
          key={`${keyPrefix}-link-${index++}`}
          style={styles.markdownLink}
          accessibilityRole="link"
          onPress={() => void safeOpenLink(match![3])}
        >
          {match[2]}
        </Text>
      );
    } else {
      const boldText = match[4] || match[5];
      const italicText = match[6] || match[7];

      if (boldText) {
        elements.push(
          <Text
            key={`${keyPrefix}-bold-${index++}`}
            style={styles.markdownBold}
          >
            {boldText}
          </Text>
        );
      } else if (italicText) {
        elements.push(
          <Text
            key={`${keyPrefix}-italic-${index++}`}
            style={styles.markdownItalic}
          >
            {italicText}
          </Text>
        );
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < sanitized.length) {
    elements.push(
      <Text key={`${keyPrefix}-text-${index}`}>
        {sanitized.slice(lastIndex)}
      </Text>
    );
  }

  return elements;
}

/**
 * Safe Markdown block renderer.
 *
 * Supported:
 * - Headings
 * - Paragraphs
 * - Bold and italic
 * - Bullet lists
 * - Numbered lists
 * - Links
 * - Horizontal rules
 *
 * HTML and images are ignored.
 */
function LegalMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);

  const blocks: React.ReactNode[] = [];

  let paragraph: string[] = [];
  let index = 0;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;

    const paragraphText = paragraph.join(' ').trim();

    if (paragraphText) {
      blocks.push(
        <Text key={`paragraph-${index++}`} style={styles.paragraph}>
          {renderInlineMarkdown(paragraphText, `p-${index}`)}
        </Text>
      );
    }

    paragraph = [];
  };

  lines.forEach((rawLine, lineIndex) => {
    const line = rawLine.trim();

    // Ignore blank lines.
    if (!line) {
      flushParagraph();
      return;
    }

    // Ignore raw HTML and image syntax.
    if (/^<[^>]+>$/.test(line) || /^!\[.*\]\(.*\)$/.test(line)) {
      flushParagraph();
      return;
    }

    // Horizontal rules.
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushParagraph();

      blocks.push(
        <View
          key={`rule-${lineIndex}`}
          style={styles.horizontalRule}
        />
      );

      return;
    }

    // Headings: # through ######.
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      flushParagraph();

      const level = headingMatch[1].length;

      blocks.push(
        <Text
          key={`heading-${lineIndex}`}
          style={[
            styles.heading,
            level === 1 && styles.heading1,
            level === 2 && styles.heading2,
            level >= 3 && styles.heading3,
          ]}
        >
          {renderInlineMarkdown(
            headingMatch[2],
            `heading-${lineIndex}`
          )}
        </Text>
      );

      return;
    }

    // Bullet lists.
    const bulletMatch = line.match(/^[-*+]\s+(.+)$/);

    if (bulletMatch) {
      flushParagraph();

      blocks.push(
        <View
          key={`bullet-${lineIndex}`}
          style={styles.listItem}
        >
          <Text style={styles.listBullet}>•</Text>

          <Text style={styles.listText}>
            {renderInlineMarkdown(
              bulletMatch[1],
              `bullet-${lineIndex}`
            )}
          </Text>
        </View>
      );

      return;
    }

    // Numbered lists.
    const numberedMatch = line.match(/^\d+[.)]\s+(.+)$/);

    if (numberedMatch) {
      flushParagraph();

      const number = line.match(/^(\d+)/)?.[1] || '';

      blocks.push(
        <View
          key={`number-${lineIndex}`}
          style={styles.listItem}
        >
          <Text style={styles.listBullet}>{number}.</Text>

          <Text style={styles.listText}>
            {renderInlineMarkdown(
              numberedMatch[1],
              `number-${lineIndex}`
            )}
          </Text>
        </View>
      );

      return;
    }

    // Normal paragraph.
    paragraph.push(line);
  });

  flushParagraph();

  return <View>{blocks}</View>;
}

export default function LegalScreen() {
  const params = useLocalSearchParams<{
    audience?: string;
    type?: string;
  }>();

  const audienceParam = Array.isArray(params.audience)
    ? params.audience[0]
    : params.audience;

  const typeParam = Array.isArray(params.type)
    ? params.type[0]
    : params.type;

  const audience = audienceParam?.toLowerCase();
  const type = typeParam?.toLowerCase();

  const validParams =
    audience &&
    type &&
    isValidAudience(audience) &&
    isValidLegalType(type);

  const [document, setDocument] = useState<LegalDocument | null>(null);
  const [status, setStatus] = useState<ScreenStatus>('loading');
  const [isOfflineCopy, setIsOfflineCopy] = useState(false);

  const loadLegalDocument = useCallback(async () => {
    if (!validParams) {
      setStatus('error');
      return;
    }

    const selectedAudience = audience as Audience;
    const selectedType = type as LegalType;

    const cacheKey = getCacheKey(selectedAudience, selectedType);

    setStatus('loading');
    setIsOfflineCopy(false);

    let cachedDocument: LegalDocument | null = null;

    try {
      const cachedValue = await AsyncStorage.getItem(cacheKey);

      if (cachedValue) {
        try {
          cachedDocument = JSON.parse(cachedValue) as LegalDocument;
        } catch {
          await AsyncStorage.removeItem(cacheKey);
        }
      }
    } catch {
      // Continue with the network request.
    }

    try {
      // Use fetch directly instead of the authenticated Axios client.
      // Public legal endpoints must not send Authorization headers.
      const response = await fetch(
        `${API_BASE_URL}/public/legal/${selectedAudience}/${selectedType}`,
        {
          method: 'GET',
          headers: {
            Accept: 'application/json',
          },
        }
      );

      if (response.status === 404) {
        setDocument(null);
        setStatus('not-found');
        return;
      }

      if (!response.ok) {
        throw new Error(`Unable to load legal document (${response.status})`);
      }

      const data = (await response.json()) as LegalDocument;

      if (
        !data.content ||
        typeof data.content !== 'string' ||
        typeof data.version !== 'number'
      ) {
        throw new Error('Invalid legal document response');
      }

      const normalizedDocument: LegalDocument = {
        ...data,
        audience: selectedAudience,
        type: selectedType,
      };

      setDocument(normalizedDocument);
      setStatus('success');

      try {
        await AsyncStorage.setItem(
          cacheKey,
          JSON.stringify(normalizedDocument)
        );
      } catch {
        // Display the document even if local caching fails.
      }
    } catch {
      // Network failure: use the last successfully cached document.
      if (cachedDocument) {
        setDocument(cachedDocument);
        setStatus('success');
        setIsOfflineCopy(true);
      } else {
        setDocument(null);
        setStatus('error');
      }
    }
  }, [audience, type, validParams]);

  useEffect(() => {
    void loadLegalDocument();
  }, [loadLegalDocument]);

  const screenTitle =
    type === 'terms' ? 'Terms and Conditions' : 'Privacy Policy';

  const audienceTitle =
    audience === 'helper' ? 'Helper' : 'Customer';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons
            name="arrow-back"
            size={23}
            color={COLORS.text}
          />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>{screenTitle}</Text>
          <Text style={styles.headerSubtitle}>
            {audienceTitle} document
          </Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {status === 'loading' && (
          <View style={styles.centerState}>
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
            />

            <Text style={styles.stateText}>
              Loading {screenTitle.toLowerCase()}...
            </Text>
          </View>
        )}

        {status === 'error' && (
          <AppCard padding={SPACING.lg}>
            <View style={styles.centerState}>
              <Ionicons
                name="cloud-offline-outline"
                size={42}
                color={COLORS.textSecondary}
              />

              <Text style={styles.stateTitle}>
                Unable to load document
              </Text>

              <Text style={styles.stateText}>
                Please check your internet connection and try again.
              </Text>

              <AppButton
                title="Retry"
                onPress={() => void loadLegalDocument()}
                style={styles.retryButton}
              />
            </View>
          </AppCard>
        )}

        {status === 'not-found' && (
          <AppCard padding={SPACING.lg}>
            <View style={styles.centerState}>
              <Ionicons
                name="document-text-outline"
                size={42}
                color={COLORS.textSecondary}
              />

              <Text style={styles.stateTitle}>
                Not available yet
              </Text>

              <Text style={styles.stateText}>
                This document has not been published yet. Please check again later.
              </Text>

              <AppButton
                title="Retry"
                onPress={() => void loadLegalDocument()}
                style={styles.retryButton}
              />
            </View>
          </AppCard>
        )}

        {status === 'success' && document && (
          <>
            <AppCard padding={SPACING.md} style={styles.documentCard}>
              <View style={styles.metadata}>
                <View style={styles.metadataText}>
                  <Text style={styles.updatedLabel}>
                    Last updated
                  </Text>

                  <Text style={styles.updatedDate}>
                    {formatDate(document.updatedAt)}
                  </Text>
                </View>

                <View style={styles.versionBadge}>
                  <Text style={styles.versionText}>
                    v{document.version}
                  </Text>
                </View>
              </View>

              {isOfflineCopy && (
                <View style={styles.offlineNotice}>
                  <Ionicons
                    name="cloud-offline-outline"
                    size={16}
                    color={COLORS.warning}
                  />

                  <Text style={styles.offlineText}>
                    Showing saved offline copy
                  </Text>
                </View>
              )}

              <View style={styles.divider} />

              <Text style={styles.documentTitle}>
                {document.title || screenTitle}
              </Text>

              <LegalMarkdown content={document.content} />
            </AppCard>

            {isOfflineCopy && (
              <AppButton
                title="Try loading latest version"
                variant="outline"
                onPress={() => void loadLegalDocument()}
                style={styles.retryLatestButton}
              />
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },

  headerText: {
    flex: 1,
  },

  headerTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },

  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
    textTransform: 'capitalize',
  },

  container: {
    flex: 1,
  },

  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl || 32,
  },

  documentCard: {
    marginBottom: SPACING.md,
  },

  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  metadataText: {
    flex: 1,
  },

  updatedLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
  },

  updatedDate: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: FONT_WEIGHT.semibold,
    marginTop: 3,
  },

  versionBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.primaryLight,
    borderRadius: BORDER_RADIUS.full,
  },

  versionText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.xs,
    fontWeight: FONT_WEIGHT.bold,
  },

  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.warningLight,
    borderRadius: BORDER_RADIUS.sm,
    gap: SPACING.xs,
  },

  offlineText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xs,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  documentTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.xl,
    fontWeight: FONT_WEIGHT.bold,
    marginBottom: SPACING.md,
  },

  heading: {
    color: COLORS.text,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },

  heading1: {
    fontSize: FONT_SIZE.xl,
  },

  heading2: {
    fontSize: FONT_SIZE.lg,
  },

  heading3: {
    fontSize: FONT_SIZE.md,
  },

  paragraph: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    lineHeight: 25,
    marginBottom: SPACING.md,
  },

  markdownBold: {
    fontWeight: FONT_WEIGHT.bold,
  },

  markdownItalic: {
    fontStyle: 'italic',
  },

  markdownLink: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },

  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
    paddingLeft: SPACING.xs,
  },

  listBullet: {
    width: 25,
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: FONT_WEIGHT.semibold,
  },

  listText: {
    flex: 1,
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    lineHeight: 25,
  },

  horizontalRule: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },

  centerState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.xl,
  },

  stateTitle: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
    marginTop: SPACING.md,
    textAlign: 'center',
  },

  stateText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    lineHeight: 22,
    marginTop: SPACING.sm,
  },

  retryButton: {
    marginTop: SPACING.lg,
    minWidth: 140,
  },

  retryLatestButton: {
    marginTop: SPACING.sm,
  },
});