export enum EmailDeliveryAction {
  SendEmail = 'emaildelivery.sendEmail',
  DidSendEmail = 'emaildelivery.didSendEmail'
}

export const SERVICE_NAME = 'email-delivery';

export const MAX_EMAIL_FILES_BYTES = 10 * 1024 * 1024;

export const MAX_EMAIL_VARIABLES_BYTES = 4 * 1024;
