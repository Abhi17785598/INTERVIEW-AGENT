interface OtpEmailContent {
  subject: string;
  html: string;
  text: string;
}

export function buildEmailVerificationOtpEmail(otp: string, expiryMinutes: number): OtpEmailContent {
  const subject = 'Verify your email address';
  const text = `Your verification code is ${otp}. It expires in ${expiryMinutes} minutes.`;
  const html = `<p>Your verification code is:</p><h2>${otp}</h2><p>This code expires in ${expiryMinutes} minutes. If you did not request this, you can safely ignore this email.</p>`;

  return { subject, html, text };
}

export function buildPasswordResetOtpEmail(otp: string, expiryMinutes: number): OtpEmailContent {
  const subject = 'Reset your password';
  const text = `Your password reset code is ${otp}. It expires in ${expiryMinutes} minutes.`;
  const html = `<p>Your password reset code is:</p><h2>${otp}</h2><p>This code expires in ${expiryMinutes} minutes. If you did not request this, you can safely ignore this email.</p>`;

  return { subject, html, text };
}
