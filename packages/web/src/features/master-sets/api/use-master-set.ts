import { useOrg } from "@/features/companies/api/use-organization";
import { useFeatureFlag } from "@/features/feature-flags/api/use-feature-flag";
import { masterSetQueryOptions } from "@/features/master-sets/api/master-sets";
import { useQuery } from "@tanstack/react-query";

export function useMasterSet(masterSetId: string | undefined) {
  const { activeOrg } = useOrg();
  const isEnabled = useFeatureFlag("masterSets");
  return useQuery(masterSetQueryOptions(activeOrg?.id, masterSetId, isEnabled));
}
