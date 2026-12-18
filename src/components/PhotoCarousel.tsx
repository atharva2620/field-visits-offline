import { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

type Props = {
  uris: string[];
  height?: number;
  borderRadius?: number;
  onPressPhoto?: (index: number) => void;
  style?: ViewStyle;
};

export function PhotoCarousel({
  uris,
  height = 104,
  borderRadius = 14,
  onPressPhoto,
  style,
}: Props) {
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(104);
  const listRef = useRef<FlatList<string>>(null);

  if (uris.length === 0) {
    return (
      <View
        style={[
          styles.placeholder,
          { width: height, height, borderRadius },
          style,
        ]}
      >
        <Text style={styles.placeholderText}>No photo</Text>
      </View>
    );
  }

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(event.nativeEvent.contentOffset.x / Math.max(width, 1));
    if (next !== index && next >= 0 && next < uris.length) {
      setIndex(next);
    }
  };

  return (
    <View
      style={[{ width: height, height }, style]}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 0) {
          setWidth(w);
        }
      }}
    >
      <FlatList
        ref={listRef}
        data={uris}
        keyExtractor={(uri, i) => `${uri}-${i}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={{ borderRadius, overflow: 'hidden' }}
        renderItem={({ item, index: photoIndex }) => (
          <Pressable
            onPress={() => onPressPhoto?.(photoIndex)}
            accessibilityRole="imagebutton"
            accessibilityLabel={`Photo ${photoIndex + 1} of ${uris.length}`}
          >
            <Image
              source={{ uri: item }}
              style={{ width, height, borderRadius }}
            />
          </Pressable>
        )}
      />

      {uris.length > 1 ? (
        <View style={styles.dots} pointerEvents="none">
          {uris.map((_, i) => (
            <View
              key={`dot-${i}`}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}

      {uris.length > 1 ? (
        <View style={styles.countPill} pointerEvents="none">
          <Text style={styles.countText}>
            {index + 1}/{uris.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/** Full-width pager for the detail drawer. */
export function PhotoCarouselWide({
  uris,
  initialIndex = 0,
  height = 240,
  viewportWidth,
  onIndexChange,
}: {
  uris: string[];
  initialIndex?: number;
  height?: number;
  /** Prefer portrait column width so landscape web stays correct. */
  viewportWidth?: number;
  onIndexChange?: (index: number) => void;
}) {
  const screenW = Dimensions.get('window').width;
  const width = Math.max(
    200,
    viewportWidth ?? Math.min(screenW - 32, 430 - 32),
  );
  const [index, setIndex] = useState(initialIndex);
  const listRef = useRef<FlatList<string>>(null);

  if (uris.length === 0) {
    return (
      <View style={[styles.widePlaceholder, { height }]}>
        <Text style={styles.placeholderText}>No shop-front photos</Text>
      </View>
    );
  }

  return (
    <View>
      <FlatList
        ref={listRef}
        data={uris}
        keyExtractor={(uri, i) => `wide-${uri}-${i}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={Math.min(initialIndex, uris.length - 1)}
        getItemLayout={(_data, i) => ({
          length: width,
          offset: width * i,
          index: i,
        })}
        onScroll={(event) => {
          const next = Math.round(
            event.nativeEvent.contentOffset.x / Math.max(width, 1),
          );
          if (next !== index && next >= 0 && next < uris.length) {
            setIndex(next);
            onIndexChange?.(next);
          }
        }}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <Image
            source={{ uri: item }}
            style={{ width, height, borderRadius: 16 }}
          />
        )}
      />
      {uris.length > 1 ? (
        <View style={styles.wideDots}>
          {uris.map((_, i) => (
            <View
              key={`wd-${i}`}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  widePlaceholder: {
    borderRadius: 16,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: colors.faint,
    fontSize: 11,
    fontFamily: fonts.body,
    textAlign: 'center',
  },
  dots: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
  },
  wideDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: {
    backgroundColor: colors.white,
    width: 12,
  },
  countPill: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  countText: {
    color: colors.white,
    fontSize: 10,
    fontFamily: fonts.bodyBold,
  },
});
