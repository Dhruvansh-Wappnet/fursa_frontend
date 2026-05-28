import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/Inputs/Button";
import { useUnregisterFromLearnServeOpportunityMutation } from "../../../../services/authService";
import { toast } from "sonner";
import { useLanguage } from "../../../../context/LanguageContext";

interface UnregisterLearnServeConfirmationModalProps {
  opportunityId: string;
  onClose: () => void;
  refetch: () => void;
}

function UnregisterLearnServeConfirmationModal({
  opportunityId,
  onClose,
  refetch,
}: UnregisterLearnServeConfirmationModalProps) {
  const { t } = useTranslation();
  const [unregisterFromLearnServeOpportunity, { isLoading }] = useUnregisterFromLearnServeOpportunityMutation();
  const { selectedLanguage } = useLanguage();
  
  const handleConfirm = async () => {
    if (!opportunityId) return;
    try {
      await unregisterFromLearnServeOpportunity(opportunityId).unwrap();
      toast.success(t("COMMON.TOAST.UNREGISTRATION_SUCCESSFUL"));
      onClose();
      refetch();
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.UNREGISTRATION_FAILED");
          toast.error(errorMessage);
        });
      }
      else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.UNREGISTRATION_FAILED"));
      } 
      else {
        toast.error(t("COMMON.TOAST.UNREGISTRATION_FAILED"));
      }
    }
  };
  
  return (
    <div className="md:w-[100%] rounded-lg bg-white filtermodal">
      <p className="text-lg text-center pb-10">{t("COMMON.LEARNSERVE.UNREGISTER_CONFIRMATION_MESSAGE")}</p>
      <div className="flex xss:flex-col justify-center w-full gap-5">
        <Button
          variant="primary"
          type="button"
          size="medium"
          onClick={handleConfirm}
          disabled={isLoading}
          className="xss:!w-full"
        >
          {t("COMMON.CONFIRM")}
        </Button>
        <Button
          variant="secondary"
          size="medium"
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="xss:!w-full"
        >
          {t("COMMON.CANCEL")}
        </Button>
      </div>
    </div>
  );
}

export default UnregisterLearnServeConfirmationModal;
