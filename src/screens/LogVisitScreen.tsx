import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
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
import { BusyOverlay } from '../components/BusyOverlay';
import { ConfirmModal } from '../components/ConfirmModal';
import { MotionLoader } from '../components/MotionLoader';
import { LogFormSkeleton } from '../components/Skeleton';
import { useVisits } from '../context/VisitsContext';
import type { RootTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import {
  getVisitPhotos,
  MAX_VISIT_PHOTOS,
  OUTCOME_LABELS,
  type VisitOutcome,
} from '../types/visit';

type Props = BottomTabScreenProps<RootTabParamList, 'Log'>;

const OUTCOMES = Object.keys(OUTCOME_LABELS) as VisitOutcome[];

export function LogVisitScreen({ navigation, route }: Props) {
  const { addVisit, updateVisit, getVisitById, loading } = useVisits();
  const visitId = route.params?.visitId;
  const editing = Boolean(visitId);
  const editHydrating = editing && loading;

  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome>('successful');
  const [note, setNote] = useState('');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setShopName('');
    setOutcome('successful');
    setNote('');
    setPhotoUris([]);
    setFormError(null);
  };

  useEffect(() => {
    if (!visitId) {
      resetForm();
      return;
    }

    const visit = getVisitById(visitId);
    if (!visit) {
      setFormError('That visit was deleted or is missing.');
      return;
    }

    setShopName(visit.shopName);
    setOutcome(visit.outcome);
    setNote(visit.note);
    setPhotoUris(getVisitPhotos(visit));
    setFormError(null);
  }, [visitId, getVisitById]);

  const clearEditMode = () => {
    navigation.setParams({ visitId: undefined });
    resetForm();
  };

  const appendPhotos = (uris: string[]) => {
    setPhotoUris((prev) => {
      const next = [...prev];
      for (const uri of uris) {
        if (!next.includes(uri) && next.length < MAX_VISIT_PHOTOS) {
          next.push(uri);
        }
      }
      return next;
    });
  };

  const pickPhoto = async () => {
    if (photoUris.length >= MAX_VISIT_PHOTOS) {
      setFormError(`You can attach up to ${MAX_VISIT_PHOTOS} photos.`);
      return;
    }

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
      appendPhotos([result.assets[0].uri]);
      setFormError(null);
    }
  };

  const pickFromLibrary = async () => {
    if (photoUris.length >= MAX_VISIT_PHOTOS) {
      setFormError(`You can attach up to ${MAX_VISIT_PHOTOS} photos.`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo library permission needed',
        'Allow library access, or skip the photo and save the visit anyway.',
      );
      return;
    }

    const remaining = MAX_VISIT_PHOTOS - photoUris.length;
    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.6,
      allowsMultipleSelection: true,
      selectionLimit: remaining,
    });

    if (!result.canceled && result.assets.length > 0) {
      appendPhotos(result.assets.map((asset) => asset.uri).filter(Boolean));
      setFormError(null);
    }
  };

  const requestSave = () => {
    if (!shopName.trim()) {
      setFormError('Shop name is required.');
      return;
    }
    setFormError(null);
    setConfirmOpen(true);
  };

  const onConfirmSave = async () => {
    setSaving(true);

    try {
      const payload = {
        shopName,
        outcome,
        note,
        photoUris,
      };

      if (editing && visitId) {
        await updateVisit(visitId, payload);
      } else {
        await addVisit(payload);
      }

      setConfirmOpen(false);
      clearEditMode();
      navigation.navigate('Today');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save visit');
      setConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  if (editHydrating) {
    return (
      <View style={styles.safe}>
        <View style={styles.hydrateOxyn}>
          <MotionLoader kind="load" size={56} color={colors.accent} />
          <Text style={styles.hydrateLabel}>Loading visit to edit…</Text>
        </View>
        <LogFormSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.safe}>
      <BusyOverlay
        visible={saving}
        kind="save"
        label={editing ? 'Updating visit…' : 'Saving visit…'}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>{editing ? 'Edit entry' : 'New entry'}</Text>
        <Text style={styles.title}>{editing ? 'Edit visit' : 'Log a visit'}</Text>
        <Text style={styles.help}>
          {editing
            ? 'Changes are saved on this phone and marked for sync again.'
            : 'Saved on this phone the moment you tap Save. It will still be here after you refresh.'}
        </Text>

        <Text style={styles.label}>Shop name</Text>
        <TextInput
          value={shopName}
          onChangeText={setShopName}
          placeholder="e.g. Gupta Kirana"
          placeholderTextColor={colors.faint}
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
          placeholderTextColor={colors.faint}
          style={[styles.input, styles.noteInput]}
          multiline
          textAlignVertical="top"
        />

        <Text style={styles.label}>
          Shop-front photos ({photoUris.length}/{MAX_VISIT_PHOTOS})
        </Text>
        <View style={styles.photoActions}>
          <Pressable style={styles.secondaryBtn} onPress={() => void pickPhoto()}>
            <Text style={styles.secondaryBtnText}>Take photo</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryBtn}
            onPress={() => void pickFromLibrary()}
          >
            <Text style={styles.secondaryBtnText}>Library</Text>
          </Pressable>
        </View>

        {photoUris.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.previewRow}
          >
            {photoUris.map((uri) => (
              <View key={uri} style={styles.previewItem}>
                <Image source={{ uri }} style={styles.previewThumb} />
                <Pressable
                  onPress={() =>
                    setPhotoUris((prev) => prev.filter((item) => item !== uri))
                  }
                  style={styles.removeThumb}
                  accessibilityRole="button"
                  accessibilityLabel="Remove photo"
                >
                  <Text style={styles.removePhoto}>Remove</Text>
                </Pressable>
              </View>
            ))}
          </ScrollView>
        ) : (
          <Text style={styles.photoHint}>
            Optional — add up to {MAX_VISIT_PHOTOS} photos. Swipe them later on
            the visit card.
          </Text>
        )}

        {formError ? <Text style={styles.error}>{formError}</Text> : null}

        <Pressable
          style={[styles.primaryBtn, saving && styles.primaryBtnDisabled]}
          onPress={requestSave}
          disabled={saving}
        >
          {saving ? (
            <View style={styles.primaryBtnInner}>
              <MotionLoader kind="save" size={28} color={colors.white} />
              <Text style={styles.primaryBtnText}>
                {editing ? 'Updating…' : 'Saving…'}
              </Text>
            </View>
          ) : (
            <Text style={styles.primaryBtnText}>
              {editing ? 'Update visit' : 'Save visit'}
            </Text>
          )}
        </Pressable>

        {editing ? (
          <Pressable style={styles.cancelBtn} onPress={clearEditMode}>
            <Text style={styles.cancelText}>Cancel edit</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={confirmOpen}
        title={editing ? 'Save your changes?' : 'Save this visit?'}
        message={
          editing
            ? `Update “${shopName.trim() || 'this visit'}” on this phone. It will sync again when you’re online.`
            : `Log “${shopName.trim() || 'this shop'}” on this phone. You can edit or delete it later.`
        }
        confirmLabel={editing ? 'Save changes' : 'Save visit'}
        cancelLabel="Go back"
        tone="default"
        busy={saving}
        onCancel={() => {
          if (!saving) {
            setConfirmOpen(false);
          }
        }}
        onConfirm={() => void onConfirmSave()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  hydrateOxyn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  hydrateLabel: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
    fontFamily: fonts.body,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 10,
  },
  kicker: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 26,
    fontFamily: fonts.display,
    color: colors.ink,
    letterSpacing: -0.6,
  },
  help: {
    color: colors.muted,
    marginBottom: 10,
    lineHeight: 20,
    fontFamily: fonts.bodyRegular,
    fontSize: 13,
  },
  label: {
    marginTop: 8,
    color: colors.accentInk,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.ink,
    fontSize: 16,
    fontFamily: fonts.body,
  },
  noteInput: {
    minHeight: 108,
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
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  outcomeChipSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  outcomeText: {
    color: colors.muted,
    fontFamily: fonts.bodySemi,
    fontSize: 13,
  },
  outcomeTextSelected: {
    color: colors.ink,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  previewRow: {
    gap: 10,
    paddingVertical: 4,
  },
  previewItem: {
    width: 120,
    gap: 6,
  },
  previewThumb: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
  },
  removeThumb: {
    alignItems: 'center',
  },
  removePhoto: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  photoHint: {
    color: colors.faint,
    fontSize: 13,
    fontFamily: fonts.bodyRegular,
  },
  error: {
    color: colors.danger,
    marginTop: 4,
    fontFamily: fonts.bodySemi,
  },
  primaryBtn: {
    marginTop: 16,
    backgroundColor: colors.accent,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 12,
  },
  primaryBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  primaryBtnDisabled: {
    opacity: 0.85,
  },
  primaryBtnText: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    color: colors.muted,
    fontFamily: fonts.bodySemi,
  },
});
