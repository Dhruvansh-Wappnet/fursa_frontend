import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import Input from "../../components/Inputs/Input"; // Reusable Input component
import { Button } from "../../components/Inputs/Button";
import { useForgotPasswordMutation } from "../../services/authService";
import { YupEmail } from "../../helpers/Schema";
import { LoginValues } from "../../lib/Types/authTypes";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "../../helpers/HelperFunctions";
import { useLanguage } from "../../context/LanguageContext";

interface ForgotPasswordProps {
  onClose?: () => void;
  onShowEmailVerification?: (email: string, otp_type: string) => void;
  isModal?: boolean;
}

function ForgotPassword({ onShowEmailVerification, onClose, isModal }: ForgotPasswordProps) {
  const { t } = useTranslation();
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const navigate = useNavigate();
  const initialValues: LoginValues = {
    email: "",
  };
  const validationSchema = Yup.object({
    email: YupEmail,
  });
  const { selectedLanguage } = useLanguage();

  const handleSubmit = async (
    values: LoginValues,
    { resetForm }: FormikHelpers<LoginValues>
  ) => {
    try {
      const response = await forgotPassword(values).unwrap();
      console.log(response)
      toast.success(t("COMMON.TOAST.EMAIL_SENT_SUCCESSFULLY")); // Translation for success
      resetForm();
      if (onShowEmailVerification) {
        onShowEmailVerification(values.email || "", "password");
        onClose?.();
      } else {
        navigate("/email-verification", {
          state: { email: values.email, otp_type: "password" },
        });
      }

    } catch (error: any) {
      const nonFieldErrors = error?.data?.errors?.non_field_errors;
      const isNotActive =
        nonFieldErrors?.en?.includes("is not active") ||
        nonFieldErrors?.[0]?.includes("is not active") ||
        (typeof nonFieldErrors === "string" &&
          nonFieldErrors.includes("is not active"));

      if (isNotActive) {
        toast.error(t("COMMON.TOAST.USER_NOT_ACTIVE"));
        if (onClose && onShowEmailVerification) {
          onClose();
          onShowEmailVerification(values.email || "", "register");
        } else {
          navigate("/email-verification", {
            state: { email: values.email, otp_type: "register" },
          });
        }

      }
      else if (error?.data?.errors) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.EMAIL_SEND_FAILED");
          toast.error(errorMessage);
        });
      }
      else {
        toast.error(t("COMMON.TOAST.EMAIL_SEND_FAILED"));
      }
    }
  };

  return (
    <div className={cn(!onClose && "border-t", "border-[#000]")}>
      <div className={`${isModal ? "" : "2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]"}`}>
        {!isModal &&
          <h2 className="2xl:pb-11 lg:pb-5 pb-5 text-center font-bold xs:text-[22px] xs:leading-[26px] text-[28px] leading-[48px] md:text-[32px] md:leading-[52px] lg:text-[30px]  lg:leading-[60px] 2xl:text-[50px] xl:leading-[68.09px] tracking-[0px] text-[#29246D]">
            {t("COMMON.FORGOT_PASSWORD")}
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
                    name="email"
                    type="email"
                    label={t("COMMON.ENTER_EMAIL")}
                  />

                  <Button
                    className="mx-auto mt-[25px]"
                    variant="primary"
                    size="medium"
                    type="submit"
                    disabled={isLoading}
                  >
                    {t("COMMON.SEND")}
                  </Button>
                </Form>
                <p className="text-primary-5 text-center extrasmall:text-base font-[400] text-[20px] leading-[27.24px] pt-7">
                  {t("COMMON.FORGOT_PASSWORD_INSTRUCTION")}
                </p>
              </div>
            </div>
          )}
        </Formik>
      </div>
    </div>
  );
}

export default ForgotPassword;
