'use client';

import { useEffect, useState } from 'react';
import { type GreetingKey, greetingKey } from './greeting-key';

/**
 * Дата и приветствие над формой входа: «Доброе утро», «Добрый день» ... по часам устройства (образец Smartup Web, 1.01).
 * Сервер не знает часовой пояс человека, поэтому до запуска скрипта стоит нейтральное «Здравствуйте».
 */
export function Greeting({
  locale,
  labels,
  subtitle,
}: {
  locale: string;
  labels: Record<GreetingKey | 'neutral', string>;
  subtitle: string;
}) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const date = now ? new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(now) : '';
  return (
    <div className="auth-greeting">
      <span className="auth-date">{date ? date.charAt(0).toUpperCase() + date.slice(1) : ' '}</span>
      <h1 className="auth-h">{now ? labels[greetingKey(now.getHours())] : labels.neutral}</h1>
      <p className="auth-sub">{subtitle}</p>
    </div>
  );
}
