import { Button } from '../../../../components/Inputs/Button'
import { useTranslation } from 'react-i18next';
import { useDeleteTeamMutation } from '../../../../services/authService';
import { toast } from 'sonner';
import { useLanguage } from '../../../../context/LanguageContext';

interface DeleteRoleModalProps {
    teamId: string;
    setOpenDeleteModal: () => void;
    refetch: () => void;
    dropdownRefetch?: () => void;
    teamName?: {
      id: string;
      team_name_en: string;
      team_ar?: string;
      team_name_ar: string;
      [key: string]: string | any;
    };
  }
// Pop-up modal
function DeleteTeam({teamId, setOpenDeleteModal, refetch, dropdownRefetch, teamName} : DeleteRoleModalProps) {
      const { t } = useTranslation();
      const { selectedLanguage } = useLanguage();

        const [deleteTeam, { isLoading: deleteLoading }] = useDeleteTeamMutation();
      const handleDelete = async () => {
        if (!teamId) return;
        try {
          await deleteTeam(teamId).unwrap();
          toast.success(t("COMMON.TOAST.DELETE_TEAM_SUCCESS"));
          setOpenDeleteModal();
          refetch();
          if(dropdownRefetch) {
            dropdownRefetch();
          }
        } catch (err: any) {
          if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
            const errors = err.data.errors;
            Object.keys(errors).forEach((key) => {
              const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.DELETE_TEAM_FAILED");
              toast.error(errorMessage);
            });
          }
          else if (err?.data?.message_en || err?.data?.message_ar) {
            toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.DELETE_TEAM_FAILED"));
          }
          else {
            toast.error(t("COMMON.TOAST.DELETE_TEAM_FAILED"));
          }
        }
      };
        
  return (
    <div className="md:w-[100%] rounded-lg bg-white filtermodal">
       <h2 className='text-center text-lg pb-10'>
         {t("COMMON.ARE_YOU_SURE_DELETE_TEAM", { team: teamName?.[`team_name_${selectedLanguage}`] || t("COMMON.TEAM") })}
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
              onClick={() => setOpenDeleteModal()}
              disabled={deleteLoading}
              className="xss:!w-full"
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        </div>
  )
}

export default DeleteTeam
