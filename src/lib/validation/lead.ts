import { z } from "zod";
import { providerIdSchema, workloadLineSchema } from "@/lib/validation/workload";

export const SPEND_BAND_OPTIONS = [
  "< $500 / mo",
  "$500 – $2,000 / mo",
  "$2,000 – $10,000 / mo",
  "$10,000 – $50,000 / mo",
  "> $50,000 / mo",
] as const;

export const publicSlugSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9_-]{16,64}$/, "Invalid report identifier.");

export const leadCaptureFormSchema = z.object({
  email: z
    .string({ required_error: "Work email is required." })
    .trim()
    .min(3, "Enter a valid email address.")
    .max(254, "Email address is too long.")
    .email("Enter a valid email address."),
  companyName: z
    .string()
    .trim()
    .max(120, "Company name must be 120 characters or fewer."),
  role: z
    .string()
    .trim()
    .max(80, "Role must be 80 characters or fewer."),
  monthlySpendBand: z
    .enum(["", ...SPEND_BAND_OPTIONS], {
      errorMap: () => ({ message: "Select a valid monthly spend band." }),
    }),
});

export const createReportRequestSchema = leadCaptureFormSchema.extend({
  title: z
    .string()
    .trim()
    .max(120, "Report title must be 120 characters or fewer.")
    .optional(),
  includeMeterlineDiscount: z.boolean().default(true),
  workloads: z
    .array(workloadLineSchema)
    .min(1, "At least one valid workload is required to generate a report.")
    .max(20, "A maximum of 20 workloads can be saved per report."),
});

export const priceDropAlertSchema = z.object({
  email: z
    .string({ required_error: "Email address is required." })
    .trim()
    .min(3, "Enter a valid email address.")
    .max(254, "Email address is too long.")
    .email("Enter a valid email address."),
  provider: providerIdSchema.or(z.literal("")).default(""),
  modelId: z.string().trim().max(120).default(""),
  reportSlug: publicSlugSchema.or(z.literal("")).default(""),
});

export type LeadCaptureFormValues = z.infer<typeof leadCaptureFormSchema>;
export type CreateReportRequest = z.infer<typeof createReportRequestSchema>;
export type PriceDropAlertInput = z.infer<typeof priceDropAlertSchema>;
