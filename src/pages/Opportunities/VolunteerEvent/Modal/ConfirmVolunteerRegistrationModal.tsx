import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/Inputs/Button";
import { useRegisterForVolunteerOpportunityMutation } from "../../../../services/authService";
import { toast } from "sonner";
import { useLanguage } from "../../../../context/LanguageContext";
import { useNavigate } from "react-router-dom";

interface ConfirmVolunteerRegistrationModalProps {
  opportunityId: string;
  onClose: () => void;
  refetch: () => void;
  orgnizationId?: string;
  opportunityDetails: {
    title_ar: string;
    title_en: string;
    start_date: string;
  };
}

function ConfirmVolunteerRegistrationModal({
  opportunityId,
  onClose,
  refetch,
  orgnizationId,
  opportunityDetails
}: ConfirmVolunteerRegistrationModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [registerForVolunteerOpportunity, { isLoading }] = useRegisterForVolunteerOpportunityMutation();
  const { selectedLanguage } = useLanguage();
  
  const handleConfirm = async () => {
    if (!opportunityId) return;
    try {
      // For opportunities with no roles, we don't need to pass the role_id parameter
      if (orgnizationId) {
        await registerForVolunteerOpportunity({
          organization_id: orgnizationId,
          opportunity_id: opportunityId,
        }).unwrap();
      } else {
        await registerForVolunteerOpportunity({
          opportunity_id: opportunityId,
        }).unwrap();
      }
      
      toast.success(t("COMMON.TOAST.REGISTRATION_SUCCESSFUL"));
      navigate("/register-now", {state: opportunityDetails});
      onClose();
      refetch();
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.REGISTRATION_FAILED");
          toast.error(errorMessage);
        });
      }
      else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.REGISTRATION_FAILED"));
      } 
      else {
        toast.error(t("COMMON.TOAST.REGISTRATION_FAILED"));
      }
    }
  };
  
  return (
    <div className="md:w-[100%] rounded-lg bg-white filtermodal">
      <h2 className='text-center text-lg pb-10'>
        {t("COMMON.ARE_YOU_SURE_REGISTER_VOLUNTEER_OPPORTUNITY")}
      </h2>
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

export default ConfirmVolunteerRegistrationModal;