import { Formik, Form } from "formik";
import { useTranslation } from "react-i18next";
import Input from "../../../../components/Inputs/Input";
import SelectInput from "../../../../components/Inputs/SelectInput";
import {
  useGetRolesOfOppurtunityQuery,
  useRegisterForVolunteerOpportunityMutation,
} from "../../../../services/authService";
import { useEffect, useState } from "react";
import { useLanguage } from "../../../../context/LanguageContext";
import * as Yup from "yup";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface VolunteerRegisterRoleModalProps {
  opportunityId: string;
  orgnizationId?: string;
  onLoadingChange: (isLoading: boolean) => void; // New callback prop
  onClose: () => void;
  opportunityDetails : {
    title_ar : string;
    title_en : string;
    start_date : string;
  }
}

interface FormValues {
  role: string;
}

interface Role {
  id: string;
  role_name_en: string;
  role_name_ar: string;
  remaining_slots: number;
  instructions_en: string;
  instructions_ar: string;
  [key: string]: string | number; // Add index signature to allow dynamic property access
}

interface RoleOption {
  label: string;
  value: string;
  remaining_slots?: number;
  instructions?: string;
}

function VolunteerRegisterRoleModal({
  opportunityId,
  orgnizationId,
  onLoadingChange,
  onClose,
  opportunityDetails,
}: VolunteerRegisterRoleModalProps) {
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [rolesList, setRolesList] = useState<Role[]>([]);
  const [registerForVolunteerOpportunity, { isLoading }] =
    useRegisterForVolunteerOpportunityMutation();

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  const validationSchema = Yup.object().shape({
    role: Yup.string().required(t("COMMON.REQUIRED.FIELD")),
  });

  const { data: rolesData, isLoading: rolesLoading } =
    useGetRolesOfOppurtunityQuery(
      { opportunity_id: opportunityId, page: currentPage, limit: 10 },
      {
        skip: !opportunityId,
        refetchOnMountOrArgChange: true,
      }
    );

  useEffect(() => {
    if (rolesData?.data) {
      const newRoles = rolesData.data.filter(
        (newRole: Role) =>
          !rolesList.some((existing) => existing.id === newRole.id)
      );
      setRolesList((prev) => [...prev, ...newRoles]);
    }
  }, [rolesData]);

  const handleMenuScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !rolesLoading
    ) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const roleOptions: RoleOption[] = [
    ...rolesList.map((role) => ({
      label: String(role[`role_name_${selectedLanguage}`]),
      value: String(role.id),
      remaining_slots: role.remaining_slots,
      instructions: String(role[`instructions_${selectedLanguage}`]),
    })),
  ];

  const handleSubmit = async (values: FormValues) => {
    try {
      if (orgnizationId) {
        await registerForVolunteerOpportunity({
          organization_id: orgnizationId,
          opportunity_id: opportunityId,
          role_id: values.role,
        }).unwrap();
      } else {
        await registerForVolunteerOpportunity({
          opportunity_id: opportunityId,
          role_id: values.role,
        }).unwrap();
      }

      toast.success(t("COMMON.TOAST.REGISTRATION_SUCCESSFUL"));
      navigate("/register-now", {state : opportunityDetails})
      onClose();
    } catch (error: any) {
      if (error?.data?.errors && Object.keys(error.data.errors).length > 0) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.REGISTRATION_FAILED");
          toast.error(errorMessage);
        });
      }
      else if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(error?.data?.[`message_${selectedLanguage}`] || t("COMMON.TOAST.REGISTRATION_FAILED"));
      }
      else {
        toast.error(t("COMMON.TOAST.REGISTRATION_FAILED"));
      }
    }
  };

  return (
    <Formik
      initialValues={{ role: "" }}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({ setFieldValue }) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[20px] filtermodal">
          <Form>
            <div className="flex mobilescreen:flex-col gap-[50px] mobilescreen:gap-[0px] relative">
              <div className=" w-1/3 mobilescreen:w-full">
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
                  {t("COMMON.CHOOSE.YOUR.ROLE")}
                </p>
                <div className="space-y-0 flex gap-4 items-center xsmall:flex-col selectfiled">
                  <SelectInput
                    name="role"
                    label={t("COMMON.SELECT.ROLE")}
                    options={roleOptions}
                    onMenuScrollToBottom={handleMenuScroll}
                    disabled={rolesLoading}
                    onChange={(selectedOption) => {
                      setFieldValue("role", selectedOption?.value || "");
                      setSelectedRole(selectedOption);
                    }}
                  />
                </div>
              </div>

              <div className="selectfiled w-1/4 mobilescreen:w-full">
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
                  {t("COMMON.REMAINING")}
                </p>
                <Input
                  name="remaining"
                  type="text"
                  placeholder=""
                  readOnly
                  value={selectedRole?.remaining_slots || 0}
                />
              </div>
            </div>
            {selectedRole?.instructions && (
              <div className="">
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-2 mobilescreen:pb-0">
                  {t("COMMON.INSTRUCTION")}
                </p>
                <p className="text-[#181822CC]/80 text-lg">
                  {selectedRole.instructions}
                </p>
              </div>
            )}
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default VolunteerRegisterRoleModal;
