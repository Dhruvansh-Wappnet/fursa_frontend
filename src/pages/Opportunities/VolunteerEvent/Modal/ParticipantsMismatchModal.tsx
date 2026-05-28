import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/Inputs/Button";
import { useDeleteAllRolesOfOpportunityMutation } from "../../../../services/authService";
import { toast } from "sonner";
import { useLanguage } from "../../../../context/LanguageContext";

interface ParticipantsMismatchModalProps {
  // opportunityTotal: number;
  id : number;
  // rolesTotal: number;
  onClose: () => void;
  roleModalClose?: () => void;
  refetch: () => void;
  stopNavigationBlock: () => void;
}

function ParticipantsMismatchModal({
  // opportunityTotal,
  // rolesTotal,
  onClose,
  id,
  roleModalClose,
  refetch,
  stopNavigationBlock,
}: ParticipantsMismatchModalProps) {
  const { t } = useTranslation();
  const [deleteAllRoles] = useDeleteAllRolesOfOpportunityMutation()
  const { selectedLanguage } = useLanguage();


   const handleDeleteAllRoles = async () => {
      try {
        // Delete time slots
        await deleteAllRoles({ opportunity_id: id }).unwrap();
        refetch?.();
        toast.success(t("COMMON.TOAST.DELETE_ROLES_SUCCESS"));
        await stopNavigationBlock();
        
        // Add a small delay before closing modals to ensure state updates are processed
        setTimeout(() => {
          onClose();
          roleModalClose?.();
        }, 500);
        
      } catch (error: any) {
        console.error("Error in handleConfirmDeleteTimeSlots:", error);
        toast.error(
          error?.data?.[`message_${selectedLanguage}`] ||
            t("COMMON.TOAST.DELETE_ROLES_FAILED")
        );
      }
    };

  return (
    <div className="flex flex-col items-center justify-center">
      <p className="text-center pb-10 text-lg">
        {/* {t("COMMON.PARTICIPANTS_MISMATCH_MESSAGE", {
          opportunityTotal,
          rolesTotal,
        })} */}
        {t("COMMON.CONFIRM_DELETE_ALL_ROLES")}
      </p>
      <div className="flex xss:flex-col justify-center w-full gap-5">
        <Button
          variant="primary"
          type="submit"
          size="medium"
          onClick={handleDeleteAllRoles}
          // disabled={isRegistering}
          className="xss:!w-full"
        >
          {t("COMMON.CONFIRM")}
        </Button>
        <Button
          variant="secondary"
          size="medium"
          type="button"
          onClick={onClose}
          // disabled={isRegistering}
          className="xss:!w-full"
        >
          {t("COMMON.CANCEL")}
        </Button>
      </div>
    </div>
  );
}

export default ParticipantsMismatchModal;
