import { Formik, Form, FormikHelpers } from "formik";

import ModalTextarea from "../../../components/Inputs/ModalTextarea";
import { useTranslation } from "react-i18next";
import { useCommunityPostContactUsMutation } from "../../../services/authService";
import { useEffect } from "react";
import * as Yup from "yup";
import { YupRequiredString, YupStringMaxLength } from "../../../helpers/Schema";
import { toast } from "sonner";

interface FormValues {
  message: string;
}

interface ContactUsProps {
  postId: string;
  onLoadingChange: (isLoading: boolean) => void;
  afterReplyCreation: () => void;
}
// Pop-up modal
function Contactus({postId, onLoadingChange, afterReplyCreation}: ContactUsProps) {
   const { t } = useTranslation();
    const [passInfo, { isLoading }] = useCommunityPostContactUsMutation();
  
    useEffect(() => {
      onLoadingChange?.(isLoading);
    }, [isLoading, onLoadingChange]);
    const initialValues: FormValues = {
      message: "",
    };
  
    const validationSchema = Yup.object({
      message: YupStringMaxLength(300).concat(YupRequiredString),
    });
  
    const handleSubmit = async (
      values: FormValues,
      { resetForm }: FormikHelpers<FormValues>
    ) => {
      try {
        const payload = {
          message: values.message,
          post_id: postId,
        };
  
        const response = await passInfo(payload).unwrap();
        console.log(response);
        toast.success(t("COMMON.TOAST.CONTACT_US_SUCCESS"));
        resetForm();
        afterReplyCreation()
      } catch (err) {
        console.error("Post creation failed:", err);
        toast.error(t("COMMON.TOAST.CONTACT_US_FAILED"));
      }
    };
  return (
    <Formik
      initialValues={initialValues} 
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {() => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[20px] filtermodal">
          <Form>
            <div>
              <ModalTextarea
                placeholder={t("COMMON.SHARE_YOUR_MESSAGE")}
                name="message"
              />
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default Contactus;
