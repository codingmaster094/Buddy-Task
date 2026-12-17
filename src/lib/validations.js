import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string({ required_error: "Title is required" })
    .trim()
    .min(1, "Title cannot be empty")
    .max(120, "Title cannot exceed 120 characters"),
  remindAt: z
    .string({ required_error: "remindAt is required" })
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "remindAt must be a valid ISO date string",
    })
    .transform((val) => new Date(val).toISOString()),
  intervalMinutes: z.number().int().min(1).max(1440).nullable().optional(),
  dailyTarget: z.coerce.number().int().min(1).max(100).optional(),
  popupPosition: z.enum(["bottom-right", "bottom-left", "top-right", "top-left", "center"]).optional(),
  intervalSeconds: z.number().int().min(1).max(86400).nullable().optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
  categoryId: z.string().nullable().optional(),
  characterId: z.string().nullable().optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    remindAt: z
      .string()
      .refine((val) => !Number.isNaN(Date.parse(val)), {
        message: "remindAt must be a valid ISO date string",
      })
      .transform((val) => new Date(val).toISOString())
      .optional(),
    status: z.enum(["pending", "triggered", "completed", "paused"]).optional(),
    intervalMinutes: z.number().int().min(1).max(1440).nullable().optional(),
  dailyTarget: z.coerce.number().int().min(1).max(100).optional(),
  popupPosition: z.enum(["bottom-right", "bottom-left", "top-right", "top-left", "center"]).optional(),
    intervalSeconds: z.number().int().min(1).max(86400).nullable().optional(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
    categoryId: z.string().nullable().optional(),
    characterId: z.string().nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const respondTaskSchema = z.object({
  action: z.enum(["done", "snoozed", "dismissed"], {
    required_error: "Action is required (done, snoozed, or dismissed)",
  }),
});
