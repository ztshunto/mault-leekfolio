import { z } from "zod";
import {
  LOOKING_FOR_CARD_ID_MAX_LENGTH,
  LOOKING_FOR_GAME_KEY_MAX_LENGTH,
  LOOKING_FOR_LANGUAGE_MAX_LENGTH,
} from "../constants/looking-for-list.constant";
import {
  MASTER_SET_FINISH_MAX_LENGTH,
  MASTER_SET_NAME_MAX_LENGTH,
  MASTER_SET_SLOTS_MAX,
} from "../constants/master-sets.constant";
import { formValidationMessage } from "../form-validation";

const masterSetSlotRefSchema = z.object({
  gameKey: z.string().min(1).max(LOOKING_FOR_GAME_KEY_MAX_LENGTH),
  lang: z.string().min(1).max(LOOKING_FOR_LANGUAGE_MAX_LENGTH),
  cardId: z.string().min(1).max(LOOKING_FOR_CARD_ID_MAX_LENGTH),
  finish: z.string().min(1).max(MASTER_SET_FINISH_MAX_LENGTH),
});

const masterSetNameSchema = z
  .string()
  .trim()
  .min(1, formValidationMessage("nameRequired"))
  .max(
    MASTER_SET_NAME_MAX_LENGTH,
    formValidationMessage("nameTooLong", { max: MASTER_SET_NAME_MAX_LENGTH }),
  );

const noMasterSetCardsMessage = formValidationMessage("masterSetCardsRequired");
const tooManyMasterSetCardsMessage = formValidationMessage("masterSetTooManyCards", {
  max: MASTER_SET_SLOTS_MAX,
});

export const masterSetInputSchema = z.object({
  name: masterSetNameSchema,
  slots: z
    .array(masterSetSlotRefSchema)
    .min(1, noMasterSetCardsMessage)
    .max(MASTER_SET_SLOTS_MAX, tooManyMasterSetCardsMessage),
});

export const storedMasterSetSchema = masterSetInputSchema.extend({ id: z.string().min(1) });

export const masterSetFormSchema = z.object({
  name: masterSetNameSchema,
  slots: z
    .array(
      masterSetSlotRefSchema.extend({
        name: z.string(),
        setCode: z.string(),
        setName: z.string(),
        collectorNumber: z.string(),
        imageUrl: z.string().nullable(),
      }),
    )
    .min(1, noMasterSetCardsMessage)
    .max(MASTER_SET_SLOTS_MAX, tooManyMasterSetCardsMessage),
});
