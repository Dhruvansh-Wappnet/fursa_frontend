import { Formik, Form, FormikHelpers } from "formik";
import Input from "../../components/Inputs/Input"; // Reusable Input component
import { Button } from "../../components/Inputs/Button";
import { toast } from "sonner";
import { useChangePasswordMutation } from "../../services/authService";
import { useLocation, useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { YupRequiredString, YupStrongPassword } from "../../helpers/Schema";
import { useTranslation } from "react-i18next";
import { resetPasswords } from "../../lib/Types/authTypes";
import { cn } from "../../helpers/HelperFunctions";
import { useLanguage } from "../../context/LanguageContext";

interface ResetPasswordProps {
  email?: string;
  token?: string;
  onClose?: () => void;
  onShowLogin?: () => void;
  isModal?: boolean;
}

function ResetPassword({ email: propEmail, token: propToken, onClose, onShowLogin, isModal }: ResetPasswordProps) {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const email = propEmail || location.state?.email || "";
  const token = propToken || location.state?.token || "";
  const { selectedLanguage } = useLanguage();

  const initialValues: resetPasswords = {
    password: "",
    confirmPassword: "",
  };

  const validationSchema = Yup.object({
    password: YupStrongPassword,
    confirmPassword: YupRequiredString.oneOf(
      [Yup.ref("password")],
      t("COMMON.PASSWORDS.MUST.MATCH")
    ),
  });

  const handleSubmit = async (
    values: resetPasswords,
    { resetForm }: FormikHelpers<resetPasswords>
  ) => {
    try {
      const response = await changePassword({
        password: values.password,
        token,
        email,
      }).unwrap();

      console.log(response)
      toast.success(t("COMMON.TOAST.PASSWORD_RESET_SUCCESSFUL")); // Translation for success
      resetForm();
      if (onClose && onShowLogin) {
        onClose();
        onShowLogin();
      } else {
        navigate("/login", { state: { email } });
      }
    } catch (error: any) {
      if (error?.data?.errors) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.PASSWORD_RESET_FAILED");
          toast.error(errorMessage);
        });
      }
      else {
        toast.error(t("COMMON.TOAST.PASSWORD_RESET_FAILED"));
      }
    }
  };

  return (
    <div className={cn(!onClose && "border-t", "border-[#000]")}>
      <div className={`${isModal ? "" : "2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]"}`}>
        {!isModal &&
          <h2 className="2xl:pb-11 lg:pb-5 pb-5 text-center font-bold xs:text-[22px] xs:leading-[26px] text-[28px] leading-[48px] md:text-[32px] md:leading-[52px] lg:text-[30px]  lg:leading-[60px] 2xl:text-[50px] xl:leading-[68.09px] tracking-[0px] text-[#29246D]">
            {t("COMMON.RESET_PASSWORD")}
          </h2>
        }

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
        >
          {() => (
            <div className="flex justify-center">
              <div className="w-[90%] 2xl:w-[658px] lg:w-[658px] md:w-[90%] rounded-lg bg-white">
                <Form>
                  <Input
                    name="password" // ✅ Matches `initialValues` and Yup schema
                    type="password"
                    label={t("COMMON.ENTER_NEW_PASSWORD")}
                  />
                  <Input
                    name="confirmPassword" // ✅ Matches `initialValues` and Yup schema
                    type="password"
                    label={t("COMMON.CONFIRM_NEW_PASSWORD")}
                  />

                  <Button
                    className="mx-auto mt-[25px]"
                    variant="primary"
                    size="medium"
                    type="submit"
                    disabled={isLoading}
                  >
                    {t("COMMON.SUBMIT")}
                  </Button>
                </Form>
                <p className="text-primary-5 text-center extrasmall:text-base font-[400] text-[20px] leading-[27.24px] pt-7">
                  {t("COMMON.PLEASE_ENTER_NEW_PASSWORD")}
                </p>
              </div>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default ResetPassword;
