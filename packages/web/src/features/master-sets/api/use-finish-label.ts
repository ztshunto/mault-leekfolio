import { MASTER_SET_ANY_FINISH, MASTER_SET_NONFOIL_FINISH } from "@magic-vault/shared";
import { useTranslation } from "react-i18next";

export function useFinishLabel(): (finish: string) => string {
  const { t } = useTranslation("master-sets");
  return (finish) => {
    if (finish === MASTER_SET_ANY_FINISH) return t("finish.any");
    if (finish === MASTER_SET_NONFOIL_FINISH) return t("finish.nonfoil");
    return finish;
  };
}
