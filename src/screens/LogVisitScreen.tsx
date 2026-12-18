import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useMemo, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BusyOverlay } from '../components/BusyOverlay';
import { ConfirmModal } from '../components/ConfirmModal';
import { MotionLoader } from '../components/MotionLoader';
import {
  BackIcon,
  CameraIcon,
  DeleteIcon,
  GalleryIcon,
} from '../components/NavIcons';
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

const OUTCOME_HINTS: Record<VisitOutcome, string> = {
  successful: 'Order taken or restock done',
  no_contact: 'Owner / staff unavailable',
  closed: 'Shop was shut on arrival',
  follow_up: 'Needs another visit soon',
};

const SHOP_MAX = 80;
const NOTE_MAX = 500;

type Snapshot = {
  shopName: string;
  outcome: VisitOutcome;
  note: string;
  photoUris: string[];
};

function snapshotsEqual(a: Snapshot, b: Snapshot): boolean {
  return (
    a.shopName === b.shopName &&
    a.outcome === b.outcome &&
    a.note === b.note &&
    a.photoUris.join('|') === b.photoUris.join('|')
  );
}

export function LogVisitScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const {
    addVisit,
    updateVisit,
    getVisitById,
    loading,
    isOnline,
    apiConfig,
  } = useVisits();
  const visitId = route.params?.visitId;
  const editing = Boolean(visitId);
  const editHydrating = editing && loading;
  const offline = apiConfig.forceOffline || !isOnline;

  const [shopName, setShopName] = useState('');
  const [outcome, setOutcome] = useState<VisitOutcome>('successful');
  const [note, setNote] = useState('');
  const [photoUris, setPhotoUris] = useState<string[]>([]);
  const [baseline, setBaseline] = useState<Snapshot>({
    shopName: '',
    outcome: 'successful',
    note: '',
    photoUris: [],
  });
  const [saving, setSaving] = useState(false);
  const [saveConfirmOpen, setSaveConfirmOpen] = useState(false);
  const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false);
  const [missingVisit, setMissingVisit] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [shopTouched, setShopTouched] = useState(false);

  const current: Snapshot = useMemo(
    () => ({
      shopName,
      outcome,
      note,
      photoUris,
    }),
    [shopName, outcome, note, photoUris],
  );

  const dirty = !snapshotsEqual(current, baseline);
  const shopInvalid = shopTouched && !shopName.trim();
  const canAddPhotos = photoUris.length < MAX_VISIT_PHOTOS;
  const completeness = [
    Boolean(shopName.trim()),
    Boolean(outcome),
    photoUris.length > 0,
    Boolean(note.trim()),
  ].filter(Boolean).length;

  const resetToEmpty = () => {
    const empty: Snapshot = {
      shopName: '',
      outcome: 'successful',
      note: '',
      photoUris: [],
    };
    setShopName(empty.shopName);
    setOutcome(empty.outcome);
    setNote(empty.note);
    setPhotoUris(empty.photoUris);
    setBaseline(empty);
    setFormError(null);
    setShopTouched(false);
    setMissingVisit(false);
  };

  useEffect(() => {
    if (!visitId) {
      // Fresh log from the FAB / back from edit — clear the form once per route change.
      resetToEmpty();
      return;
    }

    const visit = getVisitById(visitId);
    if (!visit) {
      setMissingVisit(true);
      setFormError('That visit was deleted or is missing.');
      return;
    }

    const next: Snapshot = {
      shopName: visit.shopName,
      outcome: visit.outcome,
      note: visit.note,
      photoUris: getVisitPhotos(visit),
    };
    setShopName(next.shopName);
    setOutcome(next.outcome);
    setNote(next.note);
    setPhotoUris(next.photoUris);
    setBaseline(next);
    setFormError(null);
    setShopTouched(false);
    setMissingVisit(false);
    // Intentionally keyed only on visitId so context refreshes don't wipe in-progress edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visitId]);

  const leaveForm = () => {
    if (editing) {
      navigation.setParams({ visitId: undefined });
    }
    resetToEmpty();
    navigation.navigate('Today');
  };

  const requestLeave = () => {
    if (saving) {
      return;
    }
    if (dirty) {
      setDiscardConfirmOpen(true);
      return;
    }
    leaveForm();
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
    if (!canAddPhotos) {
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
    if (!canAddPhotos) {
      setFormError(`You can attach up to ${MAX_VISIT_PHOTOS} photos.`);
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Photo library permission needed',
        'Allow library access, or skip photos and save the visit anyway.',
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
    setShopTouched(true);
    if (!shopName.trim()) {
      setFormError('Shop name is required before you can save.');
      return;
    }
    if (missingVisit) {
      setFormError('This visit no longer exists. Start a new entry instead.');
      return;
    }
    setFormError(null);
    setSaveConfirmOpen(true);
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

      setSaveConfirmOpen(false);
      leaveForm();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not save visit');
      setSaveConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  if (editHydrating) {
    return (
      <View style={styles.safe}>
        <View style={styles.topBar}>
          <Pressable
            style={styles.backBtn}
            onPress={() => navigation.navigate('Today')}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <BackIcon size={18} color={colors.ink} />
          </Pressable>
          <Text style={styles.topTitle}>Edit visit</Text>
          <View style={styles.topSpacer} />
        </View>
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

      <View style={styles.topBar}>
        <Pressable
          style={styles.backBtn}
          onPress={requestLeave}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <BackIcon size={18} color={colors.ink} />
        </Pressable>
        <View style={styles.topCopy}>
          <Text style={styles.topKicker}>
            {editing ? 'Edit entry' : 'New entry'}
          </Text>
          <Text style={styles.topTitle}>
            {editing ? 'Edit visit' : 'Log a visit'}
          </Text>
        </View>
        <View style={styles.completeness}>
          <Text style={styles.completenessText}>{completeness}/4</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: 120 + Math.max(insets.bottom, 8) },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {offline ? (
          <View style={styles.bannerWarn}>
            <Text style={styles.bannerWarnTitle}>
              {apiConfig.forceOffline ? 'Demo offline' : 'No signal'}
            </Text>
            <Text style={styles.bannerWarnBody}>
              You can still log this visit — it stays on this phone and syncs
              later.
            </Text>
          </View>
        ) : (
          <View style={styles.bannerOk}>
            <Text style={styles.bannerOkBody}>
              Saved on this phone first. Sync happens from the header when
              you’re online.
            </Text>
          </View>
        )}

        {missingVisit ? (
          <View style={styles.bannerDanger}>
            <Text style={styles.bannerDangerTitle}>Visit not found</Text>
            <Text style={styles.bannerDangerBody}>
              It may have been deleted. Start a fresh entry or go back to Today.
            </Text>
            <Pressable
              style={styles.bannerAction}
              onPress={() => {
                navigation.setParams({ visitId: undefined });
                resetToEmpty();
              }}
            >
              <Text style={styles.bannerActionText}>Start new visit</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.progressRow}>
          {[
            { key: 'shop', label: 'Shop', done: Boolean(shopName.trim()) },
            { key: 'outcome', label: 'Outcome', done: true },
            {
              key: 'photos',
              label: 'Photos',
              done: photoUris.length > 0,
            },
            { key: 'notes', label: 'Notes', done: Boolean(note.trim()) },
          ].map((item) => (
            <View
              key={item.key}
              style={[styles.progressChip, item.done && styles.progressChipDone]}
            >
              <Text
                style={[
                  styles.progressChipText,
                  item.done && styles.progressChipTextDone,
                ]}
              >
                {item.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Shop</Text>
            <Text style={styles.sectionReq}>Required</Text>
          </View>
          <TextInput
            value={shopName}
            onChangeText={(value) => {
              setShopName(value.slice(0, SHOP_MAX));
              if (formError) {
                setFormError(null);
              }
            }}
            onBlur={() => setShopTouched(true)}
            placeholder="e.g. Gupta Kirana"
            placeholderTextColor={colors.faint}
            style={[styles.input, shopInvalid && styles.inputError]}
            autoCapitalize="words"
            maxLength={SHOP_MAX}
            editable={!missingVisit}
          />
          <View style={styles.fieldMeta}>
            {shopInvalid ? (
              <Text style={styles.fieldError}>Enter the shop name</Text>
            ) : (
              <Text style={styles.fieldHint}>As it appears on the street</Text>
            )}
            <Text style={styles.counter}>
              {shopName.length}/{SHOP_MAX}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Outcome</Text>
            <Text style={styles.sectionOpt}>Pick one</Text>
          </View>
          <View style={styles.outcomeGrid}>
            {OUTCOMES.map((item) => {
              const selected = item === outcome;
              return (
                <Pressable
                  key={item}
                  onPress={() => setOutcome(item)}
                  disabled={missingVisit}
                  style={[
                    styles.outcomeCard,
                    selected && styles.outcomeCardSelected,
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text
                    style={[
                      styles.outcomeTitle,
                      selected && styles.outcomeTitleSelected,
                    ]}
                  >
                    {OUTCOME_LABELS[item]}
                  </Text>
                  <Text style={styles.outcomeHint}>{OUTCOME_HINTS[item]}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Field notes</Text>
            <Text style={styles.sectionOpt}>Optional</Text>
          </View>
          <TextInput
            value={note}
            onChangeText={(value) => setNote(value.slice(0, NOTE_MAX))}
            placeholder="What happened, who you met, next steps…"
            placeholderTextColor={colors.faint}
            style={[styles.input, styles.noteInput]}
            multiline
            textAlignVertical="top"
            maxLength={NOTE_MAX}
            editable={!missingVisit}
          />
          <View style={styles.fieldMeta}>
            <Text style={styles.fieldHint}>Shown with View more on the card</Text>
            <Text style={styles.counter}>
              {note.length}/{NOTE_MAX}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={styles.sectionTitle}>Shop-front photos</Text>
            <Text style={styles.sectionOpt}>
              {photoUris.length}/{MAX_VISIT_PHOTOS}
            </Text>
          </View>

          <View style={styles.photoActions}>
            <Pressable
              style={[
                styles.photoAction,
                (!canAddPhotos || missingVisit) && styles.photoActionDisabled,
              ]}
              onPress={() => void pickPhoto()}
              disabled={!canAddPhotos || missingVisit}
              accessibilityRole="button"
              accessibilityLabel="Take photo"
            >
              <CameraIcon size={18} color={colors.inkSoft} />
              <Text style={styles.photoActionText}>Camera</Text>
            </Pressable>
            <Pressable
              style={[
                styles.photoAction,
                (!canAddPhotos || missingVisit) && styles.photoActionDisabled,
              ]}
              onPress={() => void pickFromLibrary()}
              disabled={!canAddPhotos || missingVisit}
              accessibilityRole="button"
              accessibilityLabel="Choose from library"
            >
              <GalleryIcon size={18} color={colors.inkSoft} />
              <Text style={styles.photoActionText}>Library</Text>
            </Pressable>
          </View>

          {photoUris.length > 0 ? (
            <>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.previewRow}
              >
                {photoUris.map((uri, index) => (
                  <View key={`${uri}-${index}`} style={styles.previewItem}>
                    <Image source={{ uri }} style={styles.previewThumb} />
                    <Pressable
                      onPress={() =>
                        setPhotoUris((prev) =>
                          prev.filter((item) => item !== uri),
                        )
                      }
                      style={styles.removeThumb}
                      accessibilityRole="button"
                      accessibilityLabel={`Remove photo ${index + 1}`}
                    >
                      <DeleteIcon size={14} color={colors.danger} />
                      <Text style={styles.removePhoto}>Remove</Text>
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
              {photoUris.length > 1 ? (
                <Pressable
                  onPress={() => setPhotoUris([])}
                  style={styles.clearPhotos}
                >
                  <Text style={styles.clearPhotosText}>Clear all photos</Text>
                </Pressable>
              ) : null}
            </>
          ) : (
            <View style={styles.photoEmpty}>
              <Text style={styles.photoEmptyTitle}>No photos yet</Text>
              <Text style={styles.photoEmptyBody}>
                Optional proof from the field. You can save without photos and
                add them later by editing.
              </Text>
            </View>
          )}

          {!canAddPhotos ? (
            <Text style={styles.photoLimit}>
              Photo limit reached ({MAX_VISIT_PHOTOS}). Remove one to add another.
            </Text>
          ) : null}
        </View>

        {formError ? (
          <View style={styles.errorBox}>
            <Text style={styles.error}>{formError}</Text>
          </View>
        ) : null}

        {dirty ? (
          <Text style={styles.dirtyHint}>Unsaved changes on this form</Text>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.footer,
          { paddingBottom: Math.max(insets.bottom, 12) },
        ]}
      >
        <Pressable
          style={({ pressed }) => [
            styles.cancelBtn,
            pressed && styles.cancelBtnPressed,
          ]}
          onPress={requestLeave}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Cancel"
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.saveBtn,
            (saving || missingVisit) && styles.saveBtnDisabled,
            pressed && !saving && !missingVisit && styles.saveBtnPressed,
          ]}
          onPress={requestSave}
          disabled={saving || missingVisit}
          accessibilityRole="button"
          accessibilityLabel={editing ? 'Update visit' : 'Save visit'}
        >
          {saving ? (
            <View style={styles.saveInner}>
              <MotionLoader kind="save" size={24} color={colors.white} />
              <Text style={styles.saveBtnText}>
                {editing ? 'Updating…' : 'Saving…'}
              </Text>
            </View>
          ) : (
            <Text style={styles.saveBtnText}>
              {editing ? 'Update visit' : 'Save visit'}
            </Text>
          )}
        </Pressable>
      </View>

      <ConfirmModal
        visible={saveConfirmOpen}
        title={editing ? 'Save your changes?' : 'Save this visit?'}
        message={
          editing
            ? `Update “${shopName.trim() || 'this visit'}” on this phone. It will sync again when you’re online.`
            : `Log “${shopName.trim() || 'this shop'}” on this phone${
                photoUris.length
                  ? ` with ${photoUris.length} photo${photoUris.length === 1 ? '' : 's'}`
                  : ''
              }. You can edit or delete it later.`
        }
        confirmLabel={editing ? 'Save changes' : 'Save visit'}
        cancelLabel="Keep editing"
        tone="default"
        busy={saving}
        onCancel={() => {
          if (!saving) {
            setSaveConfirmOpen(false);
          }
        }}
        onConfirm={() => void onConfirmSave()}
      />

      <ConfirmModal
        visible={discardConfirmOpen}
        title="Discard changes?"
        message="You’ll lose unsaved edits on this form and return to Today."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        tone="danger"
        onCancel={() => setDiscardConfirmOpen(false)}
        onConfirm={() => {
          setDiscardConfirmOpen(false);
          leaveForm();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  topCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  topKicker: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  topTitle: {
    color: colors.ink,
    fontFamily: fonts.displaySemi,
    fontSize: 18,
    letterSpacing: -0.3,
  },
  topSpacer: {
    width: 40,
  },
  completeness: {
    minWidth: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(217, 29, 63, 0.28)',
  },
  completenessText: {
    color: colors.accentInk,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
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
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 14,
  },
  bannerOk: {
    backgroundColor: colors.syncedSoft,
    borderWidth: 1,
    borderColor: 'rgba(61, 220, 151, 0.28)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerOkBody: {
    color: colors.synced,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: fonts.body,
  },
  bannerWarn: {
    backgroundColor: colors.offlineSoft,
    borderWidth: 1,
    borderColor: 'rgba(255, 138, 92, 0.28)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 4,
  },
  bannerWarnTitle: {
    color: colors.offline,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  bannerWarnBody: {
    color: colors.inkSoft,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: fonts.bodyRegular,
  },
  bannerDanger: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.28)',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  bannerDangerTitle: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  bannerDangerBody: {
    color: colors.inkSoft,
    fontSize: 12,
    lineHeight: 17,
    fontFamily: fonts.bodyRegular,
  },
  bannerAction: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  bannerActionText: {
    color: colors.ink,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  progressRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  progressChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
  },
  progressChipDone: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(217, 29, 63, 0.35)',
  },
  progressChipText: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.bodySemi,
  },
  progressChipTextDone: {
    color: colors.accentInk,
  },
  section: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    letterSpacing: -0.2,
  },
  sectionReq: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  sectionOpt: {
    color: colors.faint,
    fontFamily: fonts.bodySemi,
    fontSize: 11,
  },
  input: {
    backgroundColor: colors.bgElevated,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: colors.ink,
    fontSize: 16,
    fontFamily: fonts.body,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  noteInput: {
    minHeight: 120,
  },
  fieldMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fieldHint: {
    flex: 1,
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.bodyRegular,
  },
  fieldError: {
    flex: 1,
    color: colors.danger,
    fontSize: 11,
    fontFamily: fonts.bodySemi,
  },
  counter: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.body,
  },
  outcomeGrid: {
    gap: 8,
  },
  outcomeCard: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 4,
  },
  outcomeCardSelected: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  outcomeTitle: {
    color: colors.muted,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  outcomeTitleSelected: {
    color: colors.ink,
  },
  outcomeHint: {
    color: colors.faint,
    fontFamily: fonts.bodyRegular,
    fontSize: 12,
    lineHeight: 16,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
  },
  photoAction: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.bgElevated,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  photoActionDisabled: {
    opacity: 0.4,
  },
  photoActionText: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  previewRow: {
    gap: 10,
    paddingVertical: 2,
  },
  previewItem: {
    width: 112,
    gap: 6,
  },
  previewThumb: {
    width: 112,
    height: 112,
    borderRadius: 12,
    backgroundColor: colors.surfaceMuted,
  },
  removeThumb: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  removePhoto: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  clearPhotos: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  clearPhotosText: {
    color: colors.muted,
    fontFamily: fonts.bodySemi,
    fontSize: 12,
  },
  photoEmpty: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.lineStrong,
    borderRadius: 12,
    padding: 14,
    gap: 4,
    backgroundColor: colors.bgElevated,
  },
  photoEmptyTitle: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  photoEmptyBody: {
    color: colors.faint,
    fontFamily: fonts.bodyRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  photoLimit: {
    color: colors.warning,
    fontFamily: fonts.bodySemi,
    fontSize: 12,
  },
  errorBox: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 122, 0.28)',
    padding: 12,
  },
  error: {
    color: colors.danger,
    fontFamily: fonts.bodySemi,
    fontSize: 13,
    lineHeight: 18,
  },
  dirtyHint: {
    color: colors.warning,
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.bgElevated,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  cancelBtn: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cancelBtnPressed: {
    backgroundColor: colors.surfaceHover,
  },
  cancelBtnText: {
    color: colors.inkSoft,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  saveBtn: {
    flex: 1.35,
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  saveBtnPressed: {
    backgroundColor: colors.accentHover,
  },
  saveBtnDisabled: {
    opacity: 0.45,
  },
  saveInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveBtnText: {
    color: colors.white,
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
});
