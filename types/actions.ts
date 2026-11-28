export type ErrorCode =
  | "INVALID_INPUT"
  | "INVALID_CAPTCHA"
  | "USERNAME_EXISTS"
  | "EMAIL_EXISTS"
  | "UNKNOWN";

export type ActionResult = { success: boolean; code?: ErrorCode };
