import type { FingerId, Language } from './types';

export interface KeyDef {
  key: string;
  label: string;
  finger: FingerId;
  width?: number;
  homeBump?: boolean;
}

export const FINGER_COLORS: Record<FingerId, string> = {
  'left-pinky': '#FF8FAB',
  'left-ring': '#FFB347',
  'left-middle': '#FFE066',
  'left-index': '#80ED99',
  'right-index': '#72EFDD',
  'right-middle': '#74C0FC',
  'right-ring': '#B197FC',
  'right-pinky': '#F783AC',
  thumb: '#D0BFFF',
};

export const FINGER_NAMES: Record<FingerId, Record<Language, string>> = {
  'left-pinky': { en: 'Left Pinky', id: 'Kelingking Kiri' },
  'left-ring': { en: 'Left Ring', id: 'Jari Manis Kiri' },
  'left-middle': { en: 'Left Middle', id: 'Jari Tengah Kiri' },
  'left-index': { en: 'Left Index', id: 'Telunjuk Kiri' },
  'right-index': { en: 'Right Index', id: 'Telunjuk Kanan' },
  'right-middle': { en: 'Right Middle', id: 'Jari Tengah Kanan' },
  'right-ring': { en: 'Right Ring', id: 'Jari Manis Kanan' },
  'right-pinky': { en: 'Right Pinky', id: 'Kelingking Kanan' },
  thumb: { en: 'Thumb (Space)', id: 'Ibu Jari (Spasi)' },
};

export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { key: 'q', label: 'Q', finger: 'left-pinky' },
    { key: 'w', label: 'W', finger: 'left-ring' },
    { key: 'e', label: 'E', finger: 'left-middle' },
    { key: 'r', label: 'R', finger: 'left-index' },
    { key: 't', label: 'T', finger: 'left-index' },
    { key: 'y', label: 'Y', finger: 'right-index' },
    { key: 'u', label: 'U', finger: 'right-index' },
    { key: 'i', label: 'I', finger: 'right-middle' },
    { key: 'o', label: 'O', finger: 'right-ring' },
    { key: 'p', label: 'P', finger: 'right-pinky' },
  ],
  [
    { key: 'a', label: 'A', finger: 'left-pinky' },
    { key: 's', label: 'S', finger: 'left-ring' },
    { key: 'd', label: 'D', finger: 'left-middle' },
    { key: 'f', label: 'F', finger: 'left-index', homeBump: true },
    { key: 'g', label: 'G', finger: 'left-index' },
    { key: 'h', label: 'H', finger: 'right-index' },
    { key: 'j', label: 'J', finger: 'right-index', homeBump: true },
    { key: 'k', label: 'K', finger: 'right-middle' },
    { key: 'l', label: 'L', finger: 'right-ring' },
    { key: ';', label: ';', finger: 'right-pinky' },
  ],
  [
    { key: 'z', label: 'Z', finger: 'left-pinky' },
    { key: 'x', label: 'X', finger: 'left-ring' },
    { key: 'c', label: 'C', finger: 'left-middle' },
    { key: 'v', label: 'V', finger: 'left-index' },
    { key: 'b', label: 'B', finger: 'left-index' },
    { key: 'n', label: 'N', finger: 'right-index' },
    { key: 'm', label: 'M', finger: 'right-index' },
    { key: ',', label: ',', finger: 'right-middle' },
    { key: '.', label: '.', finger: 'right-ring' },
    { key: '!', label: '!', finger: 'right-pinky' },
  ],
  [{ key: ' ', label: 'SPACE', finger: 'thumb', width: 6 }],
];

const KEY_TO_FINGER: Record<string, FingerId> = {};
for (const row of KEYBOARD_ROWS) {
  for (const k of row) {
    KEY_TO_FINGER[k.key] = k.finger;
  }
}

export function getFingerForChar(ch: string | null | undefined): FingerId | null {
  if (!ch) return null;
  const lower = ch.toLowerCase();
  return KEY_TO_FINGER[lower] ?? null;
}
