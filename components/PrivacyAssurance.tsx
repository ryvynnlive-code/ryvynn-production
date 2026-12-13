'use client';

import { useI18n } from '@/contexts/I18nContext';

export default function PrivacyAssurance({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();

  return (
    <div
      style={{
        background: 'rgba(0, 201, 232, 0.06)',
        border: '1px solid rgba(0, 201, 232, 0.18)',
        borderRadius: 12,
        padding: compact ? '12px 16px' : '16px 20px',
        marginBottom: compact ? 16 : 24,
        fontSize: compact ? 12 : 13,
        lineHeight: 1.6,
        color: '#a0aec0',
      }}
    >
      <strong style={{ color: '#00C9E8', fontWeight: 600 }}>
        {t('privacy.assurance.title') || 'Privacy Assurance'}
      </strong>
      <p style={{ margin: '6px 0 0 0' }}>
        {t('privacy.assurance.body') ||
          'Session-bound authentication. Client-side encryption for journals and vaults. No tracking, no third-party analytics, ephemeral options available. Your data stays yours.'}
      </p>
    </div>
  );
}
