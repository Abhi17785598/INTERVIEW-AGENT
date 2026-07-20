export const BCRYPT_SALT_ROUNDS = 12;

export const STRONG_PASSWORD_OPTIONS = {
  minLength: 8,
  minLowercase: 1,
  minUppercase: 1,
  minNumbers: 1,
  minSymbols: 1,
};

export const MAX_PASSWORD_LENGTH = 72; // bcrypt silently truncates beyond 72 bytes
