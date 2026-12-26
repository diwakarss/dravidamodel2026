import { z } from "zod";

// Timeline year constraints - update these as data evolves
const YEAR_CONSTRAINTS = {
  minYear: 1990, // Oldest projects in dataset
  maxStartYear: 2035, // Allow projects starting up to 2035
  maxCompletionYear: 2050, // Allow completion dates up to 2050
} as const;

// Helper to validate URLs with safe protocols only (http/https)
const safeUrlSchema = z
  .string()
  .url()
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return ["http:", "https:"].includes(parsed.protocol);
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https protocol" }
  );

// Optional safe URL or local path (null allowed)
const optionalSafeUrl = z
  .string()
  .nullable()
  .refine(
    (val) => {
      if (val === null) return true;
      // Allow local paths starting with /
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return ["http:", "https:"].includes(parsed.protocol);
      } catch {
        return false;
      }
    },
    { message: "URL must use http or https protocol, or be a local path starting with /" }
  );

export const BilingualTextSchema = z.object({
  en: z.string(),
  ta: z.string(),
});

export const CoordinatesSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
});

export const LocationSchema = z.object({
  district: z.string(),
  city: z.string().optional(),
  coordinates: CoordinatesSchema.optional(),
});

// Budget may be null entirely or have null fields
export const BudgetSchema = z
  .object({
    crore: z.number().nullable(),
    notes: z.string().nullable().optional(),
    // Id of the project whose budget already includes this one, so totals count it once
    countedIn: z.string().optional(),
  })
  .nullable();

export const TimelineSchema = z.object({
  startYear: z.number().min(YEAR_CONSTRAINTS.minYear).max(YEAR_CONSTRAINTS.maxStartYear),
  completionYear: z.number().min(YEAR_CONSTRAINTS.minYear).max(YEAR_CONSTRAINTS.maxCompletionYear).nullable(),
  completionNotes: z.string().nullable().optional(),
});

export const MediaSchema = z.object({
  photoUrl: optionalSafeUrl,
  photoCaption: z.string().nullable(),
  cmPhotoInitiation: optionalSafeUrl,
  cmPhotoCompletion: optionalSafeUrl,
});

export const SourceSchema = z.object({
  title: z.string(),
  url: safeUrlSchema,
});

// Infrastructure sub-types (detailed categorization)
export const InfrastructureSubTypeSchema = z.enum([
  "Metro & Rail",
  "Roads & Bridges",
  "Bus & Transport",
  "Water & Sanitation",
  "Power & Energy",
  "Healthcare",
  "Education",
  "IT & Tech Parks",
  "Sports & Recreation",
  "Museums & Culture",
  "Urban Development",
  "Ports & Logistics",
]);

// Top-level category (for future expansion)
export const ProjectCategorySchema = z.enum([
  "Infrastructure",
  "Industries",
  "Education",
  "Social Welfare",
]);

// Project type schema (expanded with granular categories)
export const ProjectTypeSchema = z.enum([
  // Original types
  "Public Transport",
  "Roads/Highways",
  "Water/Sanitation",
  "Education/Health",
  "Power/Utilities",
  "Other",
  // New granular types
  "Cultural/Heritage",
  "Sports/Recreation",
  "Industrial/IT",
  "Housing",
  "Parks/Environment",
  "Ports/Logistics",
  "Public Safety",
  "Urban Development",
  "Tourism",
]);

export const ProjectStatusSchema = z.enum(["Completed", "Ongoing", "Planned"]);

// Funding source
export const FundingSourceSchema = z.enum(["State", "Joint"]);

export const ProjectSchema = z.object({
  id: z.string(),
  name: BilingualTextSchema,
  location: LocationSchema,
  category: ProjectCategorySchema.default("Infrastructure"),
  subType: InfrastructureSubTypeSchema.optional(), // Optional during migration
  type: ProjectTypeSchema, // Legacy field, kept for compatibility
  status: ProjectStatusSchema,
  funding: FundingSourceSchema.default("State"),
  budget: BudgetSchema,
  timeline: TimelineSchema,
  media: MediaSchema,
  sources: z.array(SourceSchema).min(1),
  notes: z.string().nullable().optional(),
});

export const ProjectsDataSchema = z.object({
  version: z.string(),
  generated: z.string(),
  totalProjects: z.number(),
  checksum: z.string(),
  projects: z.array(ProjectSchema),
});

export type Project = z.infer<typeof ProjectSchema>;
export type ProjectsData = z.infer<typeof ProjectsDataSchema>;
export type ProjectType = z.infer<typeof ProjectTypeSchema>;
export type ProjectCategory = z.infer<typeof ProjectCategorySchema>;
export type InfrastructureSubType = z.infer<typeof InfrastructureSubTypeSchema>;
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;
export type FundingSource = z.infer<typeof FundingSourceSchema>;
export type BilingualText = z.infer<typeof BilingualTextSchema>;
