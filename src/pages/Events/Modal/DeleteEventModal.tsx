import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
import { useRequestEventDeletionMutation } from "../../../services/authService";
import { toast } from "sonner";
import { useLanguage } from "../../../context/LanguageContext";

interface DeleteEventModalProps {
    eventId: string;
    setOpenModal: () => void;
    refetch: () => void;
    eventTitle?: {
      title_en: string;
      title_ar: string;
    };
}

function DeleteEventModal({
    eventId, 
    setOpenModal, 
    refetch,
    // eventTitle
}: DeleteEventModalProps) {
    const { t } = useTranslation();
    const { selectedLanguage } = useLanguage();
    const [requestDeletion, { isLoading: deleteLoading }] = useRequestEventDeletionMutation();

    const handleDelete = async () => {
        if (!eventId) return;
        try {
            const response = await requestDeletion({ eventId: eventId }).unwrap();
            const successMessage = (response as any)?.message_en || (response as any)?.message_ar;
            toast.success(successMessage || t("COMMON.TOAST.DELETE_EVENT_SUCCESS"));
            setOpenModal();
            refetch();
        } catch (err: any) {
            if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
                const errors = err.data.errors;
                Object.keys(errors).forEach((key) => {
                    const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.DELETE_EVENT_FAILED");
                    toast.error(errorMessage);
                });
            }
            else if (err?.data?.message_en || err?.data?.message_ar) {
                toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.DELETE_EVENT_FAILED"));
            }
            else {
                toast.error(t("COMMON.TOAST.DELETE_EVENT_FAILED"));
            }
        }
    };

    return (
        <div className="md:w-[100%] rounded-lg bg-white filtermodal">
            <h2 className='text-center pb-10 text-lg'>
                {t("COMMON.ARE_YOU_SURE_DELETE_VOLUNTEER_EVENT")}
                {/* opportunity: eventTitle?.[`title_${selectedLanguage as 'en' | 'ar'}`] || t("COMMON.OPPORTUNITY") */}
            </h2>
            <div className="flex xss:flex-col justify-center w-full gap-5">
                <Button
                    variant="primary"
                    type="submit"
                    size="medium"
                    onClick={handleDelete}
                    disabled={deleteLoading}
                    className="xss:!w-full"
                >
                    {t("COMMON.CONFIRM")}
                </Button>
                <Button
                    variant="secondary"
                    size="medium"
                    type="button"
                    onClick={() => setOpenModal()}
                    disabled={deleteLoading}
                    className="xss:!w-full"
                >
                    {t("COMMON.CANCEL")}
                </Button>
            </div>
        </div>
    );
}

export default DeleteEventModal;
