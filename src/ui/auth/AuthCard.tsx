import type { ComponentProps } from 'react';
import { cn } from '@/ui/cn';

/**
 * Форма на странице входа: без карточки, прямо на фоне, крупный заголовок (образец Smartup Web, 1.01).
 * Замена Card для страниц группы (auth); вид задаёт src/ui/auth/auth-page.css.
 */
export function AuthCard({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('auth-card', className)} {...props} />;
}

export function AuthCardHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('auth-card-hd', className)} {...props} />;
}

export function AuthCardContent({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('auth-card-bd', className)} {...props} />;
}
