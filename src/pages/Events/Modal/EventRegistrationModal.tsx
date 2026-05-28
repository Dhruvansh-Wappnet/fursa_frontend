import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../../context/LanguageContext";
import { useRegisterForEventMutation } from "../../../services/authService";
import { Button } from "../../../components/Inputs/Button";

interface EventRegistrationModalProps {
  eventId: string;
  setOpenForm: () => void;
  refetch: () => void;
  opportunityDetails : {
    title_ar :  string;
    title_en : string;
    start_date : string;
    isInPerson : boolean;
  }
}

function EventRegistrationModal({eventId, setOpenForm, refetch, opportunityDetails} : EventRegistrationModalProps) {
  const { t } = useTranslation();
  const navigate = useNavigate()
  const [registerForLearnServeOpportunity, { isLoading: isRegistering }] = useRegisterForEventMutation();
  const { selectedLanguage } = useLanguage();
  
  const handleConfirm = async () => {
    if (!eventId) return;
    try {
      await registerForLearnServeOpportunity({ 
        event: eventId 
      }).unwrap();
      toast.success(t("COMMON.TOAST.REGISTRATION_SUCCESSFUL"));
      navigate("/event-thankyou", {state : opportunityDetails})
      setOpenForm();
      refetch();
      // Reload the page to ensure UI state is properly updated
      window.location.reload();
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
      <h2 className='text-center pb-10 text-lg'>
         {t("COMMON.ARE_YOU_SURE_REGISTER_FOR_EVENT")}
      </h2>
      <div className="flex xss:flex-col justify-center w-full gap-5">
        <Button
          variant="primary"
          type="submit"
          size="medium"
          onClick={handleConfirm}
          disabled={isRegistering}
          className="xss:!w-full"
        >
          {t("COMMON.CONFIRM")}
        </Button>
        <Button
          variant="secondary"
          size="medium"
          type="button"
          onClick={() => setOpenForm()}
          disabled={isRegistering}
          className="xss:!w-full"
        >
          {t("COMMON.CANCEL")}
        </Button>
      </div>
    </div>
  );
}

export default EventRegistrationModal; 