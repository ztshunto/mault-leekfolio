import { z } from "zod";
import {
  GRADED_SLAB_CERT_NUMBER_MAX_LENGTH,
  GRADED_SLAB_GRADERS,
  GRADED_SLAB_GRADES,
  GRADED_SLAB_PRICE_MAX,
} from "../constants/graded-slabs.constant";
import {
  LOOKING_FOR_CARD_ID_MAX_LENGTH,
  LOOKING_FOR_GAME_KEY_MAX_LENGTH,
  LOOKING_FOR_LANGUAGE_MAX_LENGTH,
} from "../constants/looking-for-list.constant";
import { MASTER_SET_FINISH_MAX_LENGTH } from "../constants/master-sets.constant";
import { formValidationMessage } from "../form-validation";

const gradedSlabGradingSchema = z.object({
  grader: z.enum(GRADED_SLAB_GRADERS),
  grade: z.number().refine((grade) => GRADED_SLAB_GRADES.includes(grade)),
  certNumber: z
    .string()
    .trim()
    .max(
      GRADED_SLAB_CERT_NUMBER_MAX_LENGTH,
      formValidationMessage("textTooLong", { max: GRADED_SLAB_CERT_NUMBER_MAX_LENGTH }),
    ),
  price: z
    .number()
    .min(0, formValidationMessage("atLeast", { min: 0 }))
    .max(GRADED_SLAB_PRICE_MAX, formValidationMessage("atMost", { max: GRADED_SLAB_PRICE_MAX }))
    .nullable(),
});

const gradedSlabCardRefSchema = z.object({
  gameKey: z.string().min(1).max(LOOKING_FOR_GAME_KEY_MAX_LENGTH),
  lang: z.string().min(1).max(LOOKING_FOR_LANGUAGE_MAX_LENGTH),
  cardId: z.string().min(1).max(LOOKING_FOR_CARD_ID_MAX_LENGTH),
  finish: z.string().min(1).max(MASTER_SET_FINISH_MAX_LENGTH),
});

export const gradedSlabInputSchema = gradedSlabCardRefSchema.merge(gradedSlabGradingSchema);

export const storedGradedSlabSchema = gradedSlabInputSchema.extend({
  id: z.string().min(1),
  currency: z.string().min(1),
});

export const gradedSlabFormSchema = gradedSlabGradingSchema.extend({
  card: gradedSlabCardRefSchema
    .extend({
      name: z.string(),
      setCode: z.string(),
      setName: z.string(),
      collectorNumber: z.string(),
      imageUrl: z.string().nullable(),
    })
    .nullable()
    .refine((card) => card !== null, formValidationMessage("gradedSlabCardRequired")),
});
