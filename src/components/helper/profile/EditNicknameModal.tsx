import { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { helperService } from '../../../services/helperService';
import type { HelperProfile } from '../../../types/helper';
import { getNicknameValidationError } from '../../../utils/helperNickname';
import { parseApiError } from '../../../utils/apiError';
import { platformAlert } from '../../../utils/platformAlert';
import AppButton from '../HelperButton';
import AppTextInput from '../HelperTextInput';
import AppDialogHost from '../../common/AppDialogHost';
import { HELPER_COLORS as COLORS } from '../../../constants/helperTheme';
import {
  BORDER_RADIUS,
  FONT_SIZE,
  FONT_WEIGHT,
  SPACING,
} from '../../../constants/theme';

interface EditNicknameModalProps {
  currentNickname: string | null;
  onClose: () => void;
  onSaved: (profile: HelperProfile) => void;
}

export default function EditNicknameModal({
  currentNickname,
  onClose,
  onSaved,
}: EditNicknameModalProps) {
  const [nickname, setNickname] = useState(currentNickname ?? '');
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const isSavingRef = useRef(false);
  const validationError = hasAttemptedSave
    ? getNicknameValidationError(nickname)
    : '';

  const close = () => {
    if (!isSavingRef.current) onClose();
  };

  const save = async () => {
    if (isSavingRef.current) return;

    setHasAttemptedSave(true);
    const trimmedNickname = nickname.trim();
    const validationMessage = getNicknameValidationError(nickname);
    if (validationMessage) return;

    isSavingRef.current = true;
    setIsSaving(true);
    setSaveError('');
    try {
      const updatedProfile = await helperService.updateProfile({
        nickname: trimmedNickname,
      });
      onSaved(updatedProfile);
      onClose();
      platformAlert.success('Nickname saved', 'Your Helper nickname has been updated.');
    } catch (error) {
      setSaveError(parseApiError(error).userMessage);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={close}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {currentNickname ? 'Edit nickname' : 'Add nickname'}
          </Text>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.form}
          >
            <AppTextInput
              label=""
              value={nickname}
              onChangeText={(value) => {
                setNickname(value);
                setSaveError('');
              }}
              placeholder="Enter your nickname"
              autoCapitalize="words"
              autoCorrect={false}
              editable={!isSaving}
              error={validationError}
              returnKeyType="done"
              onSubmitEditing={() => void save()}
            />
            {saveError ? (
              <Text style={styles.saveError} accessibilityRole="alert">
                {saveError}
              </Text>
            ) : null}
          </ScrollView>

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
              disabled={isSaving}
              style={styles.button}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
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
  form: {
    gap: SPACING.md,
  },
  saveError: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  button: {
    flex: 1,
  },
});
