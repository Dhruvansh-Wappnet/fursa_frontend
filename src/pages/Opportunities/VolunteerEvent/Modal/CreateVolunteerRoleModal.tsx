import { Formik, Form, FormikHelpers } from "formik";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import ModalInput from "../../../../components/Inputs/Modalinput";
import ModalTextarea from "../../../../components/Inputs/ModalTextarea";
import {
  YupNumberOnly,
  YupRequiredString,
  YupStringMaxLength,
} from "../../../../helpers/Schema";
import { useLanguage } from "../../../../context/LanguageContext";
import { toast } from "sonner";
import {
  useCreateVolunteerOppurtunityRoleMutation,
  useGetVolunteerOppurtunityRoleByIdQuery,
  useUpdateVolunteerOppurtunityRoleMutation,
} from "../../../../services/authService";
import { Button } from "../../../../components/Inputs/Button";
import Loader from "../../../../components/UI/Loader";

interface RoleFormValues {
  role_name: string;
  instructions: string;
  participants_needed: string;
}

interface CreateRoleModalProps {
  oppurtunityId: string;
  roleId?: string;
  setOpenForm: () => void;
  refetch: () => void;
  dropdownRefetch?: () => void;
  participantsStillNeeded?: number;
}
// Pop-up modal
function CreateVolunteerRoleModal({
  setOpenForm,
  oppurtunityId,
  refetch,
  dropdownRefetch,
  roleId,
  participantsStillNeeded = 0,
}: CreateRoleModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [passInfo, { isLoading: submitLoading }] =
    useCreateVolunteerOppurtunityRoleMutation();
  const [updateRole] = useUpdateVolunteerOppurtunityRoleMutation(); // Hook for updating a role
  const { data: roleData, isLoading: roleLoading } =
    useGetVolunteerOppurtunityRoleByIdQuery(roleId || "", {
      skip: !roleId,
      refetchOnMountOrArgChange: true,
    });

  const initialValues: RoleFormValues = {
    role_name: roleData?.data?.[`role_name_${selectedLanguage}`] || "",
    instructions: roleData?.data?.[`instructions_${selectedLanguage}`] || "",
    participants_needed: roleData?.data?.participants_needed || (roleId ? "" : String(participantsStillNeeded)),
  };

  const validationSchema = Yup.object({
    role_name: YupStringMaxLength(100).concat(YupRequiredString),
    instructions: Yup.string().concat(YupRequiredString),
    participants_needed: YupNumberOnly,
  });

  const handleSubmit = async (
    values: RoleFormValues,
    { resetForm }: FormikHelpers<RoleFormValues>
  ) => {
    try {
      const payload = {
        [`role_name_${selectedLanguage}`]: values.role_name,
        [`instructions_${selectedLanguage}`]: values.instructions,
        participants_needed: values.participants_needed,
        opportunity: oppurtunityId,
      };
      if (roleId) {
        // Update role if roleId is provided
        const response = await updateRole({
          id: roleId,
          data: payload,
        }).unwrap();
        console.log(response);
        toast.success(t("COMMON.TOAST.UPDATE_OPPURTUNITY_ROLE_SUCCESS"));
      } else {
        // Create a new role if no roleId is provided
        const resposne = await passInfo(payload).unwrap();
        console.log(resposne);
        toast.success(t("COMMON.TOAST.CREATE_OPPURTUNITY_ROLE_SUCCESS"));
      }
      resetForm();
      setOpenForm();
      refetch();
      if (dropdownRefetch) {
        dropdownRefetch();
      }
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.CREATE_OPPURTUNITY_ROLE_FAILED");
          toast.error(errorMessage);
        });
      } else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(
          err?.data?.[`message_${selectedLanguage}`] ||
            t("COMMON.TOAST.CREATE_OPPURTUNITY_ROLE_FAILED")
        );
      } else {
        toast.error(t("COMMON.TOAST.CREATE_OPPURTUNITY_ROLE_FAILED"));
      }
    }
  };

  if (roleLoading) {
    return <Loader />; // Loading state
  }
  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ dirty }) => (
        <div className="md:w-[100%] rounded-lg bg-white filtermodal">
          <Form>
            <div className="grid grid-cols-2 xss:grid-cols-1 xss:gap-0 md:grid-cols-2 gap-6 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-2 mobilescreen:pb-2">
                  {t("VOLUNTEER.ENTER_ROLE")}
                </p>
                <ModalInput
                  name="role_name"
                  type="text"
                  placeholder={t("VOLUNTEER.ENTER_ROLE")}
                />
              </div>
              <div className="lg:w-1/3 md:w-1/2 xss:w-full">
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-2 mobilescreen:pb-2">
                  {t("VOLUNTEER.NEEDED")}
                </p>
                <ModalInput
                  name="participants_needed"
                  type="text"
                  placeholder={t("COMMON.ENTER.NUMBER")}
                />
              </div>
            </div>
            <div>
              <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-2 mobilescreen:pb-2">
                {t("VOLUNTEER.ENTER_INSTRUCTION")}
              </p>
              <ModalTextarea
                name="instructions"
                placeholder={t("VOLUNTEER.ENTER_INSTRUCTION")}
                className="ModalTextareaclr"
              />
            </div>
            <div className="flex xss:flex-col justify-center w-full gap-5 pt-4">
              <Button
                variant="primary"
                type="submit"
                size="medium"
                disabled={submitLoading || (!!roleId && !dirty)}
                className="xss:!w-full"
              >
                {t("COMMON.SAVE")}
              </Button>
              <Button
                variant="secondary"
                size="medium"
                type="button"
                className="xss:!w-full"
                disabled={submitLoading}
                onClick={() => setOpenForm()}
              >
                {t("COMMON.CANCEL")}
              </Button>
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default CreateVolunteerRoleModal;
