import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme/colors';

type IconProps = {
  active?: boolean;
  color?: string;
  size?: number;
};

function strokeColor({ active, color }: IconProps) {
  return color ?? (active ? colors.accent : colors.faint);
}

/** List / clipboard — Today */
export function TodayIcon({ active, color, size = 22 }: IconProps) {
  const stroke = strokeColor({ active, color });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="5"
        y="4"
        width="14"
        height="16"
        rx="2.5"
        stroke={stroke}
        strokeWidth="1.8"
      />
      <Path
        d="M8.5 9.5h7M8.5 12.5h7M8.5 15.5h4.5"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Plus — Log visit FAB */
export function LogIcon({ color = colors.white, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 6.5v11M6.5 12h11"
        stroke={color}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Circle + check — synced status beside shop name */
export function SyncedCheckIcon({
  color = colors.synced,
  size = 18,
}: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle
        cx="12"
        cy="12"
        r="9"
        stroke={color}
        strokeWidth="2"
      />
      <Path
        d="M8.2 12.2l2.4 2.4 5.2-5.4"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/**
 * Dual circular arrows — Sync
 * Clear “refresh / upload again” metaphor for field agents.
 */
export function SyncIcon({ active, color, size = 22 }: IconProps) {
  const stroke = strokeColor({ active, color });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Top arrow arc (clockwise) */}
      <Path
        d="M19.5 12a7.5 7.5 0 0 0-12.8-5.3"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <Path
        d="M6.2 4.2v3.4h3.4"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Bottom arrow arc (counter-clockwise) */}
      <Path
        d="M4.5 12a7.5 7.5 0 0 0 12.8 5.3"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <Path
        d="M17.8 19.8v-3.4h-3.4"
        stroke={stroke}
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="12" r="1.4" fill={stroke} />
    </Svg>
  );
}

/** Pencil — edit */
export function EditIcon({ color = colors.muted, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M14.1 5.4l4.5 4.5M4 20l.7-3.8L16.4 4.5a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4L7.8 19.3 4 20z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Trash — delete */
export function DeleteIcon({ color = colors.danger, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 7h14M10 11v6M14 11v6M8.5 7l.6-2.2A1.5 1.5 0 0 1 10.5 4h3a1.5 1.5 0 0 1 1.4.8L15.5 7M7 7l.8 12.2A1.5 1.5 0 0 0 9.3 20.5h5.4a1.5 1.5 0 0 0 1.5-1.3L17 7"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Person — My Profile */
export function ProfileIcon({ active, color, size = 22 }: IconProps) {
  const stroke = strokeColor({ active, color });
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="8.5" r="3.2" stroke={stroke} strokeWidth="1.8" />
      <Path
        d="M5.5 18.5c1.4-2.6 3.7-4 6.5-4s5.1 1.4 6.5 4"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Chevron left — back */
export function BackIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15 6l-6 6 6 6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** Camera */
export function CameraIcon({ color = colors.inkSoft, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4.5 8.5h2.2l1.1-1.8h8.4l1.1 1.8h2.2A1.5 1.5 0 0 1 21 10v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18v-8a1.5 1.5 0 0 1 1.5-1.5z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="14" r="3.2" stroke={color} strokeWidth="1.8" />
    </Svg>
  );
}

/** Image / library */
export function GalleryIcon({ color = colors.inkSoft, size = 18 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect
        x="3.5"
        y="5"
        width="17"
        height="14"
        rx="2.5"
        stroke={color}
        strokeWidth="1.8"
      />
      <Path
        d="M3.5 15.5l4.2-3.6 3.3 2.8 3.4-4.2 6.1 5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="9" cy="9.2" r="1.4" fill={color} />
    </Svg>
  );
}

/** Bell — notifications */
export function BellIcon({ color = colors.muted, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 4.5a5.2 5.2 0 0 1 5.2 5.2v2.4l1.1 2.2a1 1 0 0 1-.9 1.5H6.6a1 1 0 0 1-.9-1.5l1.1-2.2V9.7A5.2 5.2 0 0 1 12 4.5z"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <Path
        d="M10 18.8a2 2 0 0 0 4 0"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}
