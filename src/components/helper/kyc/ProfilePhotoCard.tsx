import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import Ionicons from '@expo/vector-icons/Ionicons';

import { helperKycService, type KycUploadFile } from '../../../services/helperKycService';
import { validateKycImage } from '../../../utils/kycValidation';
import type { KycDocument } from '../../../types/kyc';

type Props = {
  document?: KycDocument;
  uploading: boolean;
  disabled: boolean;
  error?: string;
  onError: (message?: string) => void;
  onUpload: (file: KycUploadFile) => Promise<void>;
  onRemove: (document: KycDocument) => Promise<void>;
};

export default function ProfilePhotoCard({ document, uploading, disabled, error, onError, onUpload, onRemove }: Props) {
  const [saved, setSaved] = useState<{ id: number; uri: string } | null>(null);
  const id = document?.documentId;
  const localUri = document?.uri;

  // After a reload there is no local file, so load the saved photo from the server.
  useEffect(() => {
    if (!id || localUri) return;
    let active = true;
    helperKycService
      .getDocumentContent(id)
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (active) setSaved({ id, uri: String(reader.result) });
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {}); // the placeholder stays
    return () => {
      active = false;
    };
  }, [id, localUri]);

  const uri = localUri || (saved && saved.id === id ? saved.uri : null);

  const pick = async () => {
    onError();
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });
      if (result.canceled || !result.assets.length) return;
      const asset = result.assets[0];
      const problem = validateKycImage(asset);
      if (problem) {
        onError(problem);
        return;
      }
      await onUpload({
        uri: asset.uri,
        name: asset.name,
        mimeType: asset.mimeType,
        file: (asset as { file?: unknown }).file,
      });
    } catch {
      onError('We could not open that photo. Please try selecting it again.');
    }
  };

  const rejected = document?.status === 'REJECTED';

  return (
    <View>
      <Text style={s.title}>Profile photograph</Text>
      <Text style={s.hint}>A clear portrait without any ID in the frame. Customers see it once approved.</Text>
      <Pressable
        style={[s.card, document && s.cardAdded, (rejected || Boolean(error)) && s.cardRejected]}
        onPress={() => void pick()}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={document ? 'Replace profile photograph' : 'Add profile photograph'}
      >
        <View style={s.avatar}>
          {uploading ? (
            <ActivityIndicator color="#17152B" />
          ) : uri ? (
            <Image source={{ uri }} style={s.image} />
          ) : (
            <Ionicons name="person" size={44} color="#9A99A8" />
          )}
        </View>
        <Text style={s.action}>{document ? 'Photo added. Tap to replace.' : 'Tap to add your photo'}</Text>
        {rejected ? <Text style={s.error}>{document?.rejectionReason || 'Rejected. Add a new photo.'}</Text> : null}
        {error ? <Text style={s.error} accessibilityRole="alert">{error}</Text> : null}
      </Pressable>
      {document ? (
        <Pressable onPress={() => void onRemove(document)} disabled={disabled} accessibilityRole="button">
          <Text style={s.remove}>Remove photo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  title: { color: '#17152B', fontSize: 16, fontWeight: '800' },
  hint: { color: '#6B6A7B', marginTop: 4, marginBottom: 12 },
  card: { alignItems: 'center', gap: 10, padding: 20, borderRadius: 16, borderWidth: 1, borderColor: '#E6E7EC', backgroundColor: '#FFFFFF' },
  cardAdded: { backgroundColor: '#FFF4D1', borderColor: '#17152B' },
  cardRejected: { borderColor: '#C62828' },
  avatar: { width: 112, height: 112, borderRadius: 56, overflow: 'hidden', backgroundColor: '#F0F4F5', alignItems: 'center', justifyContent: 'center' },
  image: { width: 112, height: 112 },
  action: { color: '#17152B', fontWeight: '700' },
  error: { color: '#C62828' },
  remove: { color: '#6B6A7B', textAlign: 'center', paddingVertical: 10, textDecorationLine: 'underline' },
});
