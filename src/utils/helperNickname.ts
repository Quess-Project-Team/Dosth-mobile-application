import type { HelperProfile } from '../types/helper';
import type { User } from '../types/auth';

export const NICKNAME_REGEX = /^[A-Za-z]{1,50}$/;

export function getNicknameValidationError(value: string): string {
  const nickname = value.trim();
  if (!nickname) return 'Enter a nickname.';
  if (nickname.length > 50) return 'Nickname must be 50 characters or fewer.';
  if (!NICKNAME_REGEX.test(nickname)) {
    return 'Use English letters only, with no spaces or special characters.';
  }
  return '';
}

export function getHelperDisplayName(
  profile: Pick<HelperProfile, 'nickname' | 'full_name'> | null | undefined,
  user: Pick<User, 'name'> | null | undefined
): string {
  return (
    profile?.nickname?.trim() ||
    profile?.full_name?.trim() ||
    user?.name?.trim() ||
    'Helper'
  );
}
