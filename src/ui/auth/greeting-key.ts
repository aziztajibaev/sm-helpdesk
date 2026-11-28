/** Приветствие на странице входа по часу на устройстве человека (образец Smartup Web, auth.model.ts). */
export type GreetingKey = 'morning' | 'day' | 'evening' | 'night';

export function greetingKey(hour: number): GreetingKey {
  if (hour >= 5 && hour <= 11) return 'morning';
  if (hour >= 12 && hour <= 17) return 'day';
  if (hour >= 18 && hour <= 22) return 'evening';
  return 'night';
}
