import type { TopAlignment } from '@geomap/shared';

export function getAlignmentColor(alignment: TopAlignment | null): string {
  if (!alignment) return '#e5e7eb'; // gray-200

  switch (alignment) {
    case 'US':
      return '#2563eb'; // blue-600
    case 'CHINA':
      return '#dc2626'; // red-600
    case 'ISRAEL':
      return '#3b82f6'; // blue-500
    case 'INDEPENDENT':
      return '#6b7280'; // gray-500
    default:
      return '#e5e7eb';
  }
}

export function getAlignmentLabel(alignment: TopAlignment): string {
  switch (alignment) {
    case 'US':
      return 'US-aligned';
    case 'CHINA':
      return 'China-aligned';
    case 'ISRAEL':
      return 'Israel-aligned';
    case 'INDEPENDENT':
      return 'Independent';
  }
}
