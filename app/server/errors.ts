const STATUS = {
  INVALID_REQUEST: 400,
  INVALID_EMAIL: 400,
  INVALID_PASSWORD: 400,
  INVALID_QUANTITY: 400,
  INVALID_QUESTION: 400,
  INVALID_CREDENTIALS: 401,
  UNAUTHENTICATED: 401,
  UNKNOWN_SYMBOL: 404,
  NOT_FOUND: 404,
  EMAIL_TAKEN: 409,
  INSUFFICIENT_FUNDS: 409,
  INSUFFICIENT_SHARES: 409,
  ORDER_ID_REUSED: 409,
  ASSISTANT_UNAVAILABLE: 503,
} as const;

export type ErrorCode = keyof typeof STATUS;

/** An expected error. The browser gets only the code and translates it. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode) {
    super(code);
    this.code = code;
    this.status = STATUS[code];
  }
}
