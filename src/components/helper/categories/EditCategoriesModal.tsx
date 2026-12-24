import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';

import { helperService } from '../../../services/helperService';
import type { HelperProfile } from '../../../types/helper';
import type { KycCategory } from '../../../types/kyc';
import { parseApiError } from '../../../utils/apiError';
import { toSavableCategoryIds } from '../../../utils/helperCategories';
import { platformAlert } from '../../../utils/platformAlert';
import AppButton from '../HelperButton';
import AppDialogHost from '../../common/AppDialogHost';
import CategoryChipSelector from '../../common/CategoryChipSelector';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  SPACING,
  FONT_SIZE,
  FONT_WEIGHT,
  BORDER_RADIUS,
} from '../../../constants/theme';

interface EditCategoriesModalProps {
  onClose: () => void;
  onSaved: (profile: HelperProfile) => void;
}

/** Mount only while editing, so every opening starts from the server's current selection. */
export default function EditCategoriesModal({ onClose, onSaved }: EditCategoriesModalProps) {
  const [available, setAvailable] = useState<KycCategory[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(() => {
    return helperService
      .getCategories()
      .then((data) => {
        const active = data.available.filter((c) => c.active);
        setAvailable(active);
        setSelectedIds(toSavableCategoryIds(data.selected.map((c) => c.id), active));
        setLoadError('');
      })
      .catch((error) => setLoadError(parseApiError(error).userMessage))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = (categoryId: number) => {
    setSelectedIds((previous) =>
      previous.includes(categoryId)
        ? previous.filter((id) => id !== categoryId)
        : [...previous, categoryId],
    );
  };

  const close = () => {
    if (!isSaving) onClose();
  };

  const save = async () => {
    const categoryIds = toSavableCategoryIds(selectedIds, available);
    if (isSaving || categoryIds.length === 0) return;
    setIsSaving(true);
    try {
      const profile = await helperService.updateCategories(categoryIds);
      onSaved(profile);
      onClose();
      platformAlert.success('Services updated', 'Your categories have been saved.');
    } catch (error) {
      const parsed = parseApiError(error);
      platformAlert.error('Could not save categories', parsed.userMessage);
      setIsSaving(false);
      // A category may have been deactivated while the modal was open.
      if (parsed.status === 400) void load();
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={close}>
      <View style={styles.overlay}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            Edit services
          </Text>
          <Text style={styles.subtitle}>
            Removing a service stops new offers for it and withdraws pending ones. Assigned and
            started jobs are not affected.
          </Text>

          <ScrollView style={styles.scroll}>
            {isLoading ? (
              <ActivityIndicator size="large" color={COLORS.primary} />
            ) : loadError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{loadError}</Text>
                <AppButton
                  title="Retry"
                  variant="outline"
                  onPress={() => {
                    setIsLoading(true);
                    void load();
                  }}
                />
              </View>
            ) : (
              <CategoryChipSelector
                categories={available}
                selectedIds={selectedIds}
                onToggle={toggle}
                disabled={isSaving}
              />
            )}
          </ScrollView>

          {!isLoading && !loadError && selectedIds.length === 0 ? (
            <Text style={styles.errorText}>Select at least one category.</Text>
          ) : null}

          <View style={styles.actions}>
            <AppButton
              title="Cancel"
              variant="outline"
              onPress={close}
              disabled={isSaving}
              style={styles.button}
            />
            <AppButton
              title="Save"
              onPress={() => void save()}
              loading={isSaving}
              disabled={isLoading || Boolean(loadError) || selectedIds.length === 0}
              style={styles.button}
            />
          </View>
        </View>
      </View>
      <AppDialogHost />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: COLORS.overlay,
  },
  sheet: {
    maxHeight: '85%',
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
    gap: SPACING.md,
  },
  title: {
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    fontWeight: FONT_WEIGHT.bold,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },
  scroll: { flexGrow: 0 },
  errorBox: { gap: SPACING.sm },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  button: { flex: 1 },
});
