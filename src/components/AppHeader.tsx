import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { MotionLoader } from './MotionLoader';
import { BellIcon, SyncIcon } from './NavIcons';
import { SkeletonBone } from './Skeleton';

type AppLanguage = 'en' | 'hi';

type Props = {
  agentName: string;
  loading?: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  unsyncedCount: number;
  forceOffline: boolean;
  onOpenSync: () => void;
  onRetrySync: () => void;
};

function syncLabel({
  forceOffline,
  isOnline,
  isSyncing,
  unsyncedCount,
}: {
  forceOffline: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  unsyncedCount: number;
}): string {
  if (isSyncing) {
    return 'Uploading…';
  }
  if (forceOffline) {
    return 'Demo offline';
  }
  if (!isOnline) {
    return 'No signal';
  }
  if (unsyncedCount > 0) {
    return `${unsyncedCount} waiting`;
  }
  return 'Online';
}

export function AppHeader({
  agentName,
  loading = false,
  isOnline,
  isSyncing,
  unsyncedCount,
  forceOffline,
  onOpenSync,
  onRetrySync,
}: Props) {
  const [language, setLanguage] = useState<AppLanguage>('en');
  const offline = forceOffline || !isOnline;
  const label = syncLabel({
    forceOffline,
    isOnline,
    isSyncing,
    unsyncedCount,
  });
  const canRetry = !isSyncing && !forceOffline && unsyncedCount > 0 && isOnline;

  const tone = isSyncing
    ? 'syncing'
    : offline
      ? 'offline'
      : unsyncedCount > 0
        ? 'waiting'
        : 'online';

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.brandBlock}>
          <Text style={styles.logo}>
            <Text style={styles.logoAccent}>ID8</Text>
            <Text style={styles.logoBrace}>{' {'}</Text>
            <Text style={styles.logoWord}>FIELD</Text>
            <Text style={styles.logoBrace}>{'}'}</Text>
          </Text>
          {loading ? (
            <SkeletonBone width={168} height={22} radius={6} />
          ) : (
            <Text style={styles.welcome}>Welcome, {agentName}</Text>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={[
              styles.iconBtn,
              language === 'hi' && styles.langBtnActive,
            ]}
            onPress={() =>
              setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))
            }
            accessibilityRole="button"
            accessibilityLabel={
              language === 'en'
                ? 'Language English. Tap to switch to Hindi'
                : 'Language Hindi. Tap to switch to English'
            }
            hitSlop={6}
          >
            <Text
              style={[
                styles.langGlyph,
                language === 'hi' && styles.langGlyphActive,
              ]}
            >
              {language === 'en' ? 'A' : 'म'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.iconBtn}
            onPress={() => {
              // Notifications placeholder — intentionally inert.
            }}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={6}
          >
            <BellIcon size={19} color={colors.muted} />
          </Pressable>

          <Pressable
            style={[
              styles.syncBtn,
              tone === 'online' && styles.syncOnline,
              tone === 'offline' && styles.syncOffline,
              tone === 'waiting' && styles.syncWaiting,
              tone === 'syncing' && styles.syncSyncing,
            ]}
            onPress={() => {
              if (canRetry) {
                onRetrySync();
              }
              onOpenSync();
            }}
            accessibilityRole="button"
            accessibilityLabel={`Sync, ${label}`}
          >
            {isSyncing ? (
              <MotionLoader
                kind="sync"
                size={16}
                color={colors.warning}
              />
            ) : (
              <SyncIcon
                size={16}
                color={
                  tone === 'offline'
                    ? colors.offline
                    : tone === 'waiting'
                      ? colors.accent
                      : colors.synced
                }
              />
            )}
            <Text
              style={[
                styles.syncText,
                tone === 'online' && styles.syncTextOnline,
                tone === 'offline' && styles.syncTextOffline,
                tone === 'waiting' && styles.syncTextWaiting,
                tone === 'syncing' && styles.syncTextSyncing,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
            {unsyncedCount > 0 && !isSyncing ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {unsyncedCount > 9 ? '9+' : unsyncedCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.bg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandBlock: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  logo: {
    fontSize: 12,
    letterSpacing: 0.5,
  },
  logoAccent: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
  },
  logoBrace: {
    color: colors.accent,
    fontFamily: fonts.bodyBold,
  },
  logoWord: {
    color: colors.ink,
    fontFamily: fonts.bodySemi,
  },
  welcome: {
    color: colors.ink,
    fontSize: 20,
    fontFamily: fonts.display,
    letterSpacing: -0.4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  langBtnActive: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(217, 29, 63, 0.4)',
  },
  langGlyph: {
    color: colors.muted,
    fontSize: 15,
    fontFamily: fonts.bodyBold,
    lineHeight: 18,
  },
  langGlyphActive: {
    color: colors.accentInk,
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    maxWidth: 148,
  },
  syncOnline: {
    backgroundColor: colors.syncedSoft,
    borderColor: 'rgba(61, 220, 151, 0.28)',
  },
  syncOffline: {
    backgroundColor: colors.offlineSoft,
    borderColor: 'rgba(255, 138, 92, 0.28)',
  },
  syncWaiting: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(217, 29, 63, 0.35)',
  },
  syncSyncing: {
    backgroundColor: colors.warningSoft,
    borderColor: 'rgba(255, 184, 77, 0.35)',
  },
  syncText: {
    fontSize: 11,
    fontFamily: fonts.bodyBold,
    flexShrink: 1,
  },
  syncTextOnline: {
    color: colors.synced,
  },
  syncTextOffline: {
    color: colors.offline,
  },
  syncTextWaiting: {
    color: colors.accent,
  },
  syncTextSyncing: {
    color: colors.warning,
  },
  badge: {
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 4,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontFamily: fonts.bodyBold,
  },
});
