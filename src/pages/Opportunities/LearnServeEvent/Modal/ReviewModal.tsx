import { Formik, Form, FormikHelpers } from "formik";

import ModalTextarea from "../../../../components/Inputs/ModalTextarea";

import StarPicker from "../../../../components/Inputs/StarPicker";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../../context/LanguageContext";
import { useCreateFeedbackMutation, useUpdateOpportunityFeedbackMutation } from "../../../../services/authService";
import * as Yup from "yup";
import { YupRequiredString } from "../../../../helpers/Schema";
import { toast } from "sonner";
import { useEffect } from "react";

interface ReviewModalProps {
  opportunityId: string | number;
  onClose: () => void;
  onLoadingChange: (isLoading: boolean) => void;
  refetch: () => void;
  editFeedback?: {
    id: number;
    rating: number;
    comment_en: string;
    comment_ar: string;
  };
  mode?: 'edit' | 'create';
}

interface FeedbackFormValues {
  rating: number;
  comment: string;
}
// Pop-up modal
function ReviewModal({
  opportunityId,
  onClose,
  onLoadingChange,
  refetch,
  editFeedback,
  mode,
}: ReviewModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [passInfo, { isLoading: createLoading }] = useCreateFeedbackMutation();
  const [updateFeedback, { isLoading: updateLoading }] = useUpdateOpportunityFeedbackMutation();
  const isLoading = mode === 'edit' ? updateLoading : createLoading;

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  const initialValues: FeedbackFormValues = mode === 'edit' && editFeedback
    ? {
        rating: editFeedback.rating,
        comment: selectedLanguage === 'ar' ? editFeedback.comment_ar : editFeedback.comment_en,
      }
    : {
        rating: 0,
        comment: '',
      };
  const validationSchema = Yup.object({
    rating: Yup.number()
      .min(1, t("VALIDATION.MINIMUM.RATING"))
      .max(5, t("VALIDATION.MAXIMUM.RATING"))
      .required(t("COMMON.REQUIRED.FIELD"))
      .typeError(t("VALIDATION.MINIMUM.RATING")),
    comment: YupRequiredString,
  });

  const handleSubmit = async (
    values: FeedbackFormValues,
    { resetForm }: FormikHelpers<FeedbackFormValues>
  ) => {
    try {
      if (mode === 'edit' && editFeedback) {
        const data: any = { rating: values.rating };
        if (selectedLanguage === 'en') {
          data.comment_en = values.comment;
        } else {
          data.comment_ar = values.comment;
        }
        const payload = {
          feedback_id: String(editFeedback.id),
          data,
          learn_serve_opportunity: opportunityId,
        };
        await updateFeedback(payload).unwrap();
        toast.success(t('COMMON.TOAST.FEEDBACK_UPDATED'));
      } else {
        const payload = {
          [`comment_${selectedLanguage}`]: values.comment,
          rating: values.rating,
          learn_serve_opportunity: opportunityId,
          primary_language: selectedLanguage,
        };
        await passInfo(payload).unwrap();
        toast.success(t('COMMON.TOAST.CREATE_FEEDBACK_SUCCESS'));
      }
      resetForm();
      refetch();
      onClose();
    } catch (err) {
      if (mode === 'edit') {
        toast.error(t('COMMON.TOAST.UPDATE_FAILED'));
      } else {
        toast.error(t('COMMON.TOAST.CREATE_FEEDBACK_FAILED'));
      }
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
    >
      {({}) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[10px] filtermodal">
          <Form id="review-modal-form">
            <div>              
              <StarPicker
                name="rating"
                maxStars={5}
                className="mb-4"
                size="large"
                centered
              />
            </div>
            <div>
              <ModalTextarea
                placeholder={t("COMMON.SHARE.YOUR.EXPERIENCE")}
                name="comment"
              />
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default ReviewModal;
