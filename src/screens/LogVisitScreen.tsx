import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVisits } from '../context/VisitsContext';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import {
  OUTCOME_LABELS,
  type VisitOutcome,
} from '../types/visit';

type Props = NativeStackScreenProps<RootStackParamList, 'LogVisit'>;

const OUTCOMES = Object.keys(OUTCOME_LABELS) as VisitOutcome[];

export function LogVisitScreen({ navigation }: Props) {
  const { addVisit } = useVisits();
  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome>('successful');
  const [note, setNote] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Camera permission needed',
        'Allow camera access to attach a shop-front photo. You can still save the visit without one.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.6,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo library permission needed',
        'Allow library access, or skip the photo and save the visit anyway.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.6,
      allowsEditing: true,
      aspect: [4, 3],
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const onSave = async () => {
    if (!shopName.trim()) {
      setFormError('Shop name is required.');
      return;
    }

    setFormError(null);
    setSaving(true);

    try {
      await addVisit({
        shopName,
        outcome,
        note,
        photoUri,
      });
      navigation.goBack();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save visit');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Log a visit</Text>
        <Text style={styles.help}>
          Saved on device first. Sync happens when the network is back.
        </Text>

        <Text style={styles.label}>Shop name</Text>
        <TextInput
          value={shopName}
          onChangeText={setShopName}
          placeholder="e.g. Gupta Kirana"
          placeholderTextColor={colors.muted}
          style={styles.input}
          autoCapitalize="words"
        />

        <Text style={styles.label}>Outcome</Text>
        <View style={styles.outcomeGrid}>
          {OUTCOMES.map((item) => {
            const selected = item === outcome;
            return (
              <Pressable
                key={item}
                onPress={() => setOutcome(item)}
                style={[styles.outcomeChip, selected && styles.outcomeChipSelected]}
              >
                <Text
                  style={[
                    styles.outcomeText,
                    selected && styles.outcomeTextSelected,
                  ]}
                >
                  {OUTCOME_LABELS[item]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Note</Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Optional details from the visit"
          placeholderTextColor={colors.muted}
          style={[styles.input, styles.noteInput]}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>Shop-front photo</Text>
        <View style={styles.photoActions}>
          <Pressable style={styles.secondaryBtn} onPress={() => void pickPhoto()}>
            <Text style={styles.secondaryBtnText}>Take photo</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => void pickFromLibrary()}
          >
            <Text style={styles.secondaryBtnText}>From library</Text>
          </Pressable>
        </View>

        {photoUri ? (
          <View style={styles.previewWrap}>
            <Image source={{ uri: photoUri }} style={styles.preview} />
            <Pressable onPress={() => setPhotoUri(null)}>
              <Text style={styles.removePhoto}>Remove photo</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.photoHint}>Optional, but useful in the field.</Text>
        )}

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <Pressable
          style={[styles.primaryBtn, saving && styles.primaryBtnDisabled]}
          onPress={() => void onSave()}
          disabled={saving}
        >
          <Text style={styles.primaryBtnText}>
            {saving ? 'Saving…' : 'Save visit'}
          </Text>
        </Pressable>

        <Pressable style={styles.cancelBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.ink,
  },
  help: {
    color: colors.muted,
    marginBottom: 8,
    lineHeight: 20,
  },
  label: {
    marginTop: 8,
    color: colors.ink,
    fontWeight: '700',
    fontSize: 14,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 16,
  },
  noteInput: {
    minHeight: 100,
  },
  outcomeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  outcomeChip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  outcomeChipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  outcomeText: {
    color: colors.ink,
    fontWeight: '600',
  },
  outcomeTextSelected: {
    color: colors.accent,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.ink,
    fontWeight: '700',
  },
  previewWrap: {
    gap: 8,
  },
  preview: {
    width: '100%',
    height: 180,
    backgroundColor: colors.line,
  },
  removePhoto: {
    color: colors.danger,
    fontWeight: '700',
  },
  photoHint: {
    color: colors.muted,
    fontSize: 13,
  },
  error: {
    color: colors.danger,
    marginTop: 4,
  },
  primaryBtn: {
    marginTop: 16,
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnDisabled: {
    opacity: 0.6,
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    color: colors.muted,
    fontWeight: '600',
  },
});
