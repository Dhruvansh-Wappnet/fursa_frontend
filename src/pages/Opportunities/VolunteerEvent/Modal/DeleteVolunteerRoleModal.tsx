import { useTranslation } from "react-i18next";
import { Button } from "../../../../components/Inputs/Button";
import { useDeleteVolunteerOppurtunityRoleMutation } from "../../../../services/authService";
import { toast } from "sonner";
import { useLanguage } from "../../../../context/LanguageContext";

interface DeleteRoleModalProps {
    roleId: string;
    setOpenForm: () => void;
    refetch: () => void;
    dropdownRefetch?: () => void;
    // roleName?: {
    //   id: string;
    //   role_name_en: string;
    //   role_name_ar: string;
    //   [key: string]: string | any;
    // };
  }
// Pop-up modal
function DeleteVolunteerRoleModal({roleId, setOpenForm, refetch, dropdownRefetch} : DeleteRoleModalProps) {
  const { t } = useTranslation();
  const [deleteRole, { isLoading: deleteLoading }] = useDeleteVolunteerOppurtunityRoleMutation(); 
  const { selectedLanguage } = useLanguage();
  const handleDelete = async () => {
    if (!roleId) return;
    try {
      await deleteRole(roleId).unwrap();
      toast.success(t("COMMON.TOAST.DELETE_OPPURTUNITY_ROLE_SUCCESS"));
      setOpenForm()
      refetch();
      if(dropdownRefetch) {
        dropdownRefetch();
      }
    } catch (err: any) {      
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.DELETE_OPPURTUNITY_ROLE_FAILED");
          toast.error(errorMessage);
        });
      }
      else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.DELETE_OPPURTUNITY_ROLE_FAILED"));
      }
      else {
        toast.error(t("COMMON.TOAST.DELETE_OPPURTUNITY_ROLE_FAILED"));
      }
    }
  };
  return (
    <div className="md:w-[100%] rounded-lg bg-white filtermodal">
      <h2 className='text-center text-lg pb-10'>
        {t("COMMON.ARE_YOU_SURE_DELETE_ROLE")}
      </h2>
      {/* {t("COMMON.ARE_YOU_SURE_DELETE_ROLE", { role: roleName?.[`role_name_${selectedLanguage}`] || t("COMMON.ROLE") })} */}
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
          onClick={() => setOpenForm()}
          disabled={deleteLoading}
          className="xss:!w-full"
        >
          {t("COMMON.CANCEL")}
        </Button>
      </div>
    </div>
  );
}

export default DeleteVolunteerRoleModal;
