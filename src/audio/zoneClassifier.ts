import type { NoiseZone } from '../types';
import type { TranslationKey } from '../i18n/translations';

export interface ZoneMeta {
  zone: NoiseZone;
  colorVar: string;
  labelKey: TranslationKey;
  tipKey: TranslationKey;
}

export function classifyZone(dba: number): ZoneMeta {
  if (dba < 45) {
    return {
      zone: 'quiet',
      colorVar: 'var(--zone-quiet)',
      labelKey: 'zoneQuietLabel',
      tipKey: 'zoneQuietTip',
    };
  }
  if (dba < 70) {
    return {
      zone: 'moderate',
      colorVar: 'var(--zone-moderate)',
      labelKey: 'zoneModerateLabel',
      tipKey: 'zoneModerateTip',
    };
  }
  if (dba < 85) {
    return {
      zone: 'loud',
      colorVar: 'var(--zone-loud)',
      labelKey: 'zoneLoudLabel',
      tipKey: 'zoneLoudTip',
    };
  }
  return {
    zone: 'harmful',
    colorVar: 'var(--zone-harmful)',
    labelKey: 'zoneHarmfulLabel',
    tipKey: 'zoneHarmfulTip',
  };
}

export function getZoneColorVar(zone: NoiseZone): string {
  switch (zone) {
    case 'quiet':
      return 'var(--zone-quiet)';
    case 'moderate':
      return 'var(--zone-moderate)';
    case 'loud':
      return 'var(--zone-loud)';
    case 'harmful':
      return 'var(--zone-harmful)';
  }
}
