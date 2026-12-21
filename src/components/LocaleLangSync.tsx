'use client';

import { useEffect } from 'react';
import type { Locale } from '@/lib/i18n';

interface LocaleLangSyncProps {
  locale: Locale;
}

// ซิงก์แอตทริบิวต์ lang บนแท็ก <html> ให้ตรงกับภาษาปัจจุบัน (en / th) เมื่อมีการสลับภาษาฝั่ง Client
export function LocaleLangSync({ locale }: LocaleLangSyncProps) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return null;
}
