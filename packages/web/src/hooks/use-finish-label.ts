import { MASTER_SET_ANY_FINISH, MASTER_SET_NONFOIL_FINISH } from "@magic-vault/shared";
import { useTranslation } from "react-i18next";

export function useFinishLabel(): (finish: string) => string {
  const { t } = useTranslation("common");
  return (finish) => {
    if (finish === MASTER_SET_ANY_FINISH) return t("cardFinish.any");
    if (finish === MASTER_SET_NONFOIL_FINISH) return t("cardFinish.nonfoil");
    return finish;
  };
}
