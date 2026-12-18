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
