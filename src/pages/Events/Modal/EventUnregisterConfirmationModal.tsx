import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "../../../components/Inputs/Button";
import { useLanguage } from "../../../context/LanguageContext";
import { useUnregisterFromEventMutation } from "../../../services/authService";

interface EventUnregisterConfirmationModalProps {
  eventId: string;
  onClose: () => void;
  refetch: () => void;
}

function EventUnregisterConfirmationModal({
  eventId,
  onClose,
  refetch,
}: EventUnregisterConfirmationModalProps) {
  const { t } = useTranslation();
  const [unregisterFromEventOpportunity, { isLoading }] = useUnregisterFromEventMutation();
  const { selectedLanguage } = useLanguage();
  
  const handleConfirm = async () => {
    if (!eventId) return;
    try {
      await unregisterFromEventOpportunity(eventId).unwrap();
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
      <p className="text-lg text-center pb-10">{t("COMMON.EVENT.UNREGISTER_CONFIRMATION_MESSAGE")}</p>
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

export default EventUnregisterConfirmationModal; 