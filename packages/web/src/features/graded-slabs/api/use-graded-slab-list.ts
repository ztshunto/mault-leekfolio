import { useOrg } from "@/features/companies/api/use-organization";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { gradedSlabListQueryOptions } from "@/features/graded-slabs/api/graded-slabs";
import { useQuery } from "@tanstack/react-query";

export function useGradedSlabList() {
  const { activeOrg } = useOrg();
  const isEnabled = useFeatureFlag("gradedSlabs");
  return useQuery(gradedSlabListQueryOptions(activeOrg?.id, isEnabled));
}
