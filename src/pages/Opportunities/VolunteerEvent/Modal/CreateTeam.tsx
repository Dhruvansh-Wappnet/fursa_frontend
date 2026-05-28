import { Formik, Form, FormikHelpers } from "formik";
import { useTranslation } from "react-i18next";
import ModalInput from "../../../../components/Inputs/Modalinput";
import * as Yup from "yup";
import {
  YupRequiredString,
  YupStringMaxLength,
} from "../../../../helpers/Schema";
import { useLanguage } from "../../../../context/LanguageContext";
import {
  useCreateTeamMutation,
  useGetTeamByIdQuery,
  useUpdateTeamMutation,
} from "../../../../services/authService";
import { toast } from "sonner";
import { Button } from "../../../../components/Inputs/Button";
import Loader from "../../../../components/UI/Loader";

interface TeamFormValues {
  team_name: string;
}

interface CreateTeamModalProps {
  opportunityId: string;
  teamId?: string;
  setOpenForm: () => void;
  refetch: () => void;
  dropdownRefetch?: () => void;
}
// Pop-up modal
function CreateTeam({
  setOpenForm,
  opportunityId,
  refetch,
  dropdownRefetch,
  teamId,
}: CreateTeamModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();

  const [createTeam, { isLoading: createLoading }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: updateLoading }] = useUpdateTeamMutation();

  const { data: teamData, isLoading: teamLoading } = useGetTeamByIdQuery(
    teamId || "",
    {
      skip: !teamId,
      refetchOnMountOrArgChange: true,
    }
  );

  const initialValues: TeamFormValues = {
    team_name: teamData?.data?.[`team_name_${selectedLanguage}`] || "",
  };

  const validationSchema = Yup.object({
    team_name: YupStringMaxLength(100).concat(YupRequiredString),
  });

  const handleSubmit = async (
    values: TeamFormValues,
    { resetForm }: FormikHelpers<TeamFormValues>
  ) => {
    try {
      const payload = {
        [`team_name_${selectedLanguage}`]: values.team_name,
        opportunity: opportunityId,
      };

      if (teamId) {
        await updateTeam({ id: teamId, data: payload }).unwrap();
        toast.success(t("COMMON.TOAST.UPDATE_TEAM_SUCCESS"));
      } else {
        await createTeam(payload).unwrap();
        toast.success(t("COMMON.TOAST.CREATE_TEAM_SUCCESS"));
      }

      resetForm();
      setOpenForm();
      refetch();
      if(dropdownRefetch) {
        dropdownRefetch();
      }
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.CREATE_TEAM_FAILED");
          toast.error(errorMessage);
        });
      }
      else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(err?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.CREATE_TEAM_FAILED"));
      }
      else {
        toast.error(t("COMMON.TOAST.CREATE_TEAM_FAILED"));
      }
    }
  };

  if (teamLoading) {
    return <Loader />; // Loading state
  }

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ dirty }) => (
        <Form>
          <div>
            {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5">
              {t("TEAM.ENTER_TEAM_NAME")}
            </p> */}
            <ModalInput
              name="team_name"
              placeholder={t("TEAM.ENTER_TEAM_NAME")}
              type="text"
            />
          </div>
          <div className="flex xss:flex-col justify-center w-full gap-5 pt-5">
            <Button
              variant="primary"
              type="submit"
              size="medium"
              disabled={createLoading || updateLoading || (!!teamId && !dirty)}
              className="xss:!w-full"
            >
              {t("COMMON.SAVE")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              type="button"
              className="xss:!w-full"
              disabled={createLoading || updateLoading}
              onClick={() => setOpenForm()}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}

export default CreateTeam;
