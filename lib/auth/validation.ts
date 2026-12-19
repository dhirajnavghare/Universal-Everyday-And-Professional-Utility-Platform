import { z } from "zod";
import {
  MAX_SYNC_IMPORT_BYTES,
  MAX_SYNC_KEYS,
  MAX_SYNC_VALUE_BYTES,
  isAllowedSyncKey,
} from "./types";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .email("Please enter a valid email address.")
  .max(254, "Email address is too long.");

const newPasswordField = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(128, "Password must be 128 characters or fewer.");

export const registerSchema = z.object({
  name: z.string().trim().max(80, "Name must be 80 characters or fewer.").optional().default(""),
  email: emailField,
  password: newPasswordField,
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Please enter your password.").max(128),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(32, "Invalid or missing reset token.").max(200),
  password: newPasswordField,
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Please enter your current password to confirm.").max(128),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().max(80, "Name must be 80 characters or fewer."),
});

export const syncDataDeleteKeySchema = z
  .string()
  .refine(isAllowedSyncKey, "Unsupported storage key.");

export const syncDataPutSchema = z
  .object({
    key: z.string().refine(isAllowedSyncKey, "Unsupported storage key."),
    value: z.unknown(),
  })
  .superRefine((data, ctx) => {
    try {
      const serialized = JSON.stringify(data.value);
      if (serialized === undefined) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Value must be JSON-serializable." });
        return;
      }
      if (Buffer.byteLength(serialized, "utf8") > MAX_SYNC_VALUE_BYTES) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Value exceeds the ${Math.round(MAX_SYNC_VALUE_BYTES / 1024)} KB per-item limit.`,
        });
      }
    } catch {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Value must be valid JSON." });
    }
  });

export const syncImportSchema = z
  .object({
    items: z.record(z.string(), z.unknown()),
  })
  .superRefine((data, ctx) => {
    const entries = Object.entries(data.items);
    if (entries.length > MAX_SYNC_KEYS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `At most ${MAX_SYNC_KEYS} items can be imported at once.`,
      });
      return;
    }
    let totalBytes = 0;
    for (const [key, val] of entries) {
      if (!isAllowedSyncKey(key)) continue;
      try {
        const serialized = JSON.stringify(val);
        if (serialized === undefined) continue;
        const size = Buffer.byteLength(serialized, "utf8");
        if (size > MAX_SYNC_VALUE_BYTES) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Item "${key}" exceeds the size limit.`,
          });
          return;
        }
        totalBytes += size;
      } catch {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Import contains invalid JSON." });
        return;
      }
    }
    if (totalBytes > MAX_SYNC_IMPORT_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Total import size exceeds ${Math.round(MAX_SYNC_IMPORT_BYTES / 1024)} KB.`,
      });
    }
  });
