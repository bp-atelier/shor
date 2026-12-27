import { AlertCircle } from 'lucide-react';
import type { MeterErrorType } from '../hooks/useNoiseMeter';
import type { TranslationKey } from '../i18n/translations';

interface PermissionBannerProps {
  errorType: MeterErrorType;
  t: (key: TranslationKey) => string;
}

export function PermissionBanner({ errorType, t }: PermissionBannerProps) {
  if (!errorType) return null;

  return (
    <div className="permission-banner" role="alert">
      <AlertCircle size={16} />
      <span>{errorType === 'permission' ? t('permissionDenied') : t('micError')}</span>
    </div>
  );
}
