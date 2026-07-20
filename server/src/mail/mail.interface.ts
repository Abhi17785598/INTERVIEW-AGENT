export const MAIL_SERVICE = Symbol('MAIL_SERVICE');

export interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface IMailService {
  sendMail(options: SendMailOptions): Promise<void>;
}
