import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MASTER_SET_ANY_FINISH,
  MASTER_SET_NONFOIL_FINISH,
  MASTER_SET_SLOTS_MAX,
  addMasterSetSlots,
  formatSlabGrade,
  gradedSlabInputSchema,
  gradedSlabsAsOwnedCopies,
  gradedSlabsTotalPrice,
  masterSetFinishesOfCard,
  masterSetInputSchema,
  ownedMasterSetSlotCount,
  toMasterSetSlotRef,
  withOwnedMasterSetCounts,
  type MasterSetOwnedCopies,
  type MasterSetSlotRef,
} from "@magic-vault/shared";

const slot = (cardId: string, finish: string, gameKey = "pokemon", lang = "en"): MasterSetSlotRef => ({
  gameKey,
  lang,
  cardId,
  finish,
});

const owned = (
  cardId: string,
  foilType: string | null,
  copies = 1,
  gameKey = "pokemon",
  lang = "en",
): MasterSetOwnedCopies => ({
  gameKey,
  lang,
  cardId,
  isFoil: foilType !== null,
  foilType,
  copies,
});

test("a card gets one slot per finish it was printed in", () => {
  assert.deepEqual(masterSetFinishesOfCard({ foilTypes: ["Reverse Holo"] }), [
    MASTER_SET_NONFOIL_FINISH,
    "Reverse Holo",
  ]);
  assert.deepEqual(
    masterSetFinishesOfCard({ foilTypes: ["Holo", "Reverse Holo"], foilOnlyFoilType: "Holo" }),
    ["Holo", "Reverse Holo"],
  );
  assert.deepEqual(masterSetFinishesOfCard({}), [MASTER_SET_ANY_FINISH]);
});

test("a copy fills only the slot of its own finish, or a slot that takes any finish", () => {
  const slots = [
    slot("a", MASTER_SET_NONFOIL_FINISH),
    slot("a", "Reverse Holo"),
    slot("b", MASTER_SET_ANY_FINISH),
    slot("c", "Holo"),
  ];
  const counted = withOwnedMasterSetCounts(slots, [
    owned("a", "Reverse Holo", 2),
    owned("b", "Holo"),
    owned("b", null, 3),
    owned("c", "Reverse Holo"),
  ]);
  assert.deepEqual(counted.map((entry) => entry.ownedCount), [0, 2, 4, 0]);
  assert.equal(ownedMasterSetSlotCount(counted), 2);
});

test("a Japanese copy never fills an English slot", () => {
  const slots = [
    slot("083", MASTER_SET_ANY_FINISH),
    slot("083", MASTER_SET_ANY_FINISH, "pokemonjp", "ja"),
  ];
  const counted = withOwnedMasterSetCounts(slots, [owned("083", null, 1, "pokemonjp", "ja")]);
  assert.deepEqual(counted.map((entry) => entry.ownedCount), [0, 1]);
});

test("adding slots skips repeats and stops at the limit", () => {
  const slots = addMasterSetSlots(
    [slot("a", "Holo")],
    [slot("a", "Holo"), slot("a", "Reverse Holo")],
  );
  assert.deepEqual(slots.map((entry) => entry.finish), ["Holo", "Reverse Holo"]);
  const many = Array.from({ length: MASTER_SET_SLOTS_MAX + 5 }, (_, index) =>
    slot(String(index), MASTER_SET_ANY_FINISH),
  );
  assert.equal(addMasterSetSlots([], many).length, MASTER_SET_SLOTS_MAX);
});

test("a master set needs a name and at least one card, and stores only references", () => {
  const card = { ...slot("a", "Holo"), name: "Farfetch'd", imageUrl: null };
  assert.deepEqual(toMasterSetSlotRef(card), slot("a", "Holo"));
  const parsed = masterSetInputSchema.safeParse({ name: "  Leeks ", slots: [card] });
  assert.deepEqual(parsed.success && parsed.data, { name: "Leeks", slots: [slot("a", "Holo")] });
  assert.equal(masterSetInputSchema.safeParse({ name: " ", slots: [card] }).success, false);
  assert.equal(masterSetInputSchema.safeParse({ name: "Leeks", slots: [] }).success, false);
});

test("a graded slab fills the spot of its card and finish", () => {
  const slabs = gradedSlabsAsOwnedCopies([
    { gameKey: "pokemon", lang: "en", cardId: "a", finish: "Holo" },
    { gameKey: "pokemon", lang: "en", cardId: "b", finish: MASTER_SET_NONFOIL_FINISH },
  ]);
  const counted = withOwnedMasterSetCounts(
    [slot("a", "Holo"), slot("a", "Reverse Holo"), slot("b", MASTER_SET_NONFOIL_FINISH)],
    slabs,
  );
  assert.deepEqual(counted.map((entry) => entry.ownedCount), [1, 0, 1]);
});

test("slab totals skip unpriced slabs and other currencies", () => {
  assert.equal(
    gradedSlabsTotalPrice(
      [
        { price: 120.5, currency: "USD" },
        { price: null, currency: "USD" },
        { price: 99, currency: "EUR" },
        { price: 30, currency: "USD" },
      ],
      "USD",
    ),
    150.5,
  );
  assert.equal(formatSlabGrade(9.5), "9.5");
  assert.equal(formatSlabGrade(10), "10");
});

test("a slab needs a valid grader, a whole or half grade and a non-negative price", () => {
  const slab = {
    ...slot("a", "Holo"),
    grader: "PSA",
    grade: 9.5,
    certNumber: " 12345 ",
    price: 40,
  };
  const parsed = gradedSlabInputSchema.safeParse(slab);
  assert.equal(parsed.success && parsed.data.certNumber, "12345");
  assert.equal(gradedSlabInputSchema.safeParse({ ...slab, grade: 9.3 }).success, false);
  assert.equal(gradedSlabInputSchema.safeParse({ ...slab, grader: "Beckett" }).success, false);
  assert.equal(gradedSlabInputSchema.safeParse({ ...slab, price: -1 }).success, false);
  assert.equal(gradedSlabInputSchema.safeParse({ ...slab, price: null }).success, true);
});
