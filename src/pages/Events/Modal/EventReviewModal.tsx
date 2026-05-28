
import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { useEffect } from "react";
import { useLanguage } from "../../../context/LanguageContext";
import { useTranslation } from "react-i18next";
import { useCreateEventFeedbackMutation, useUpdateEventFeedbackMutation } from "../../../services/authService";
import { YupRequiredString } from "../../../helpers/Schema";
import StarPicker from "../../../components/Inputs/StarPicker";
import ModalTextarea from "../../../components/Inputs/ModalTextarea";


interface ReviewModalProps {
  eventId: string | number;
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

function EventReviewModal({
  eventId,
  onClose,
  onLoadingChange,
  refetch,
  editFeedback,
  mode,
}: ReviewModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [passInfo, { isLoading: createLoading }] = useCreateEventFeedbackMutation();
  const [updateFeedback, { isLoading: updateLoading }] = useUpdateEventFeedbackMutation();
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
          event: eventId,
        };
        await updateFeedback(payload).unwrap();
        toast.success(t('COMMON.TOAST.FEEDBACK_UPDATED'));
      } else {
        const payload = {
          [`comment_${selectedLanguage}`]: values.comment,
          rating: values.rating,
          event: eventId,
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
      enableReinitialize
    >
      {({}) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[10px] filtermodal">
          <Form id="event-review-modal-form">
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

export default EventReviewModal;
