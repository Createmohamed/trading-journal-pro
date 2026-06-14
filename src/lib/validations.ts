import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(60),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const optionalString = z
  .string()
  .optional()
  .transform((v) => (v === "" ? undefined : v));

const optionalNumber = z
  .union([z.number(), z.string()])
  .optional()
  .transform((v) => {
    if (v === "" || v === undefined || v === null) return undefined;
    const n = typeof v === "string" ? Number(v) : v;
    return Number.isNaN(n) ? undefined : n;
  });

export const psychologySchema = z.object({
  mistakesMadeToday: optionalString,
  biggestMistake: optionalString,
  lessonsLearnedToday: optionalString,
  workedWell: optionalString,
  didntWork: optionalString,
});

export const mindsetSchema = z.object({
  moodBeforeTrading: optionalString,
  thinkingBeforeTrade: optionalString,
  thinkingDuringTrade: optionalString,
  thinkingAfterTrade: optionalString,
  followedPlan: z.boolean().optional().default(false),
  planExplanation: optionalString,
});

export const improvementSchema = z.object({
  improveTomorrow: optionalString,
  rulesNextSession: optionalString,
  focusArea: optionalString,
});

export const ratingsSchema = z.object({
  disciplineRating: z.coerce.number().min(0).max(10).default(0),
  emotionalControlRating: z.coerce.number().min(0).max(10).default(0),
});

export const tradeSchema = z.object({
  date: z.string().min(1, "Date is required"),
  day: optionalString,
  pair: z.string().min(1, "Pair is required"),
  customPair: optionalString,
  lotSize: z.coerce.number().positive("Lot size must be greater than 0"),
  tradeDirection: z.enum(["BUY", "SELL"]),
  session: z.string().min(1, "Session is required"),
  marketStructure: optionalString,
  bias: optionalString,
  biasReason: optionalString,
  setupType: optionalString,
  openTradeTime: optionalString,
  closeTradeTime: optionalString,
  holdTime: optionalString,
  targetPips: optionalNumber,
  stopLossPips: optionalNumber,
  riskRewardRatio: optionalNumber,
  result: z.enum(["WIN", "LOSS", "BREAKEVEN"]),
  profitLoss: z.coerce.number().default(0),
  psychology: psychologySchema.optional(),
  mindset: mindsetSchema.optional(),
  improvement: improvementSchema.optional(),
  ratings: ratingsSchema.optional(),
});

export const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().email("Enter a valid email address"),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type TradeInput = z.infer<typeof tradeSchema>;
export type TradeFormInput = z.input<typeof tradeSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type PasswordChangeInput = z.infer<typeof passwordChangeSchema>;
