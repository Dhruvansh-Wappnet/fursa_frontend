import { Formik, Form, FormikHelpers } from "formik";
import { useTranslation } from "react-i18next";
import ModalTextarea from "../../../components/Inputs/ModalTextarea";
import UploadDocument from "../../../components/Inputs/UploadDocument";
import { useLanguage } from "../../../context/LanguageContext";
import {
  useCreateCommunityPostReplyMutation,
  useUpdateReplyMutation,
  useGetReplyByIdQuery,
} from "../../../services/authService";
import { useEffect, useState } from "react";
import * as Yup from "yup";
import { YupRequiredString, YupStringMaxLength } from "../../../helpers/Schema";
import { toast } from "sonner";
import Loader from "../../../components/UI/Loader";

interface ReplyFormValues {
  text: string;
  images: File[];
  [key: string]: any; // Add index signature to allow string indexing
}

interface ReplyFormProps {
  postId: string;
  onLoadingChange: (isLoading: boolean) => void;
  afterReplyCreation: () => void;
  replyId?: string; // For edit mode
  refetch?: () => void; // For refreshing replies list
  formRef?: React.RefObject<HTMLFormElement | null>;
  validateFormRef?: React.RefObject<(() => Promise<boolean>) | null>;
}
// Pop-up modal
function ReplyForm({
  postId,
  onLoadingChange,
  afterReplyCreation,
  replyId,
  refetch,
  validateFormRef,
  formRef
}: ReplyFormProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [createReply, { isLoading: createLoading }] = useCreateCommunityPostReplyMutation();
  const [updateReply, { isLoading: updateLoading }] = useUpdateReplyMutation();
  const [modifiedReplyImages, setModifiedReplyImages] = useState<Array<{ id: number; image: string }>>([]);
  const [existingImageIds, setExistingImageIds] = useState<number[]>([]);

  const { data: apiResponse, isLoading: getDetailsLoading } = useGetReplyByIdQuery(
    { id: replyId ?? "" },
    {
      skip: !replyId,
      refetchOnMountOrArgChange: true,
    }
  );

  const replyData = Array.isArray(apiResponse?.data)
    ? apiResponse?.data[0]
    : apiResponse?.data;

  useEffect(() => {
    // Combine loading states for parent component
    onLoadingChange?.(createLoading || updateLoading || getDetailsLoading);
  }, [createLoading, updateLoading, getDetailsLoading, onLoadingChange]);

  useEffect(() => {
    if (replyData) {
      const replyImages =
        replyData.reply_images?.map((img: any) => ({
          id: img.id,
          image: img.image,
        })) || [];

      setModifiedReplyImages(replyImages);
      setExistingImageIds(replyData.reply_images?.map((img: any) => img.id) || []);
    }
  }, [replyData]);

  const initialValues: ReplyFormValues = {
    text: replyData?.[`text_${selectedLanguage}`] || "",
    images: [],
  };

  const validationSchema = Yup.object({
    text: YupStringMaxLength(280).concat(YupRequiredString),
  });

  const handleSubmit = async (
    values: ReplyFormValues,
    { resetForm }: FormikHelpers<ReplyFormValues>
  ) => {
    try {
      const formData = new FormData();
      formData.append(`text_${selectedLanguage}`, values.text);
      formData.append("primary_language", selectedLanguage);

      if (!replyId) {
        formData.append("post", postId);
      }

      // Handle existing images for update
      if (replyId) {
        if (existingImageIds.length > 0) {
          existingImageIds.forEach((id) => {
            formData.append("existing_image_ids", id.toString());
          });
        }
      }

      // Add new images
      values.images.forEach((file) => {
        if (file instanceof File) {
          formData.append(`images`, file);
        }
      });

      const response = replyId
        ? await updateReply({ id: replyId, formData }).unwrap()
        : await createReply(formData).unwrap();
      console.log(response)

      toast.success(
        replyId
          ? t("COMMON.TOAST.REPLY_UPDATE_SUCCESS")
          : t("COMMON.TOAST.COMMUNITY_POST_REPLY_SUCCESS")
      );

      afterReplyCreation();
      resetForm();
      refetch?.();
    } catch (err: any) {
      console.error("Reply operation failed:", err);
      
      // Handle structured error response
      if (err?.data && typeof err.data === 'object') {
        const errors = err.data;
        let errorDisplayed = false;
        
        Object.keys(errors).forEach((key) => {
          const errorValue = errors[key];
          if (errorValue && typeof errorValue === 'object' && (errorValue.en || errorValue.ar)) {
            const errorMessage = errorValue[selectedLanguage] || errorValue.en || errorValue.ar;
            if (errorMessage) {
              toast.error(errorMessage);
              errorDisplayed = true;
            }
          }
        });
        
        if (!errorDisplayed) {
          toast.error(
            replyId
              ? t("COMMON.TOAST.REPLY_UPDATE_FAILED")
              : t("COMMON.TOAST.COMMUNITY_POST_REPLY_FAILED")
          );
        }
      } else {
        toast.error(
          replyId
            ? t("COMMON.TOAST.REPLY_UPDATE_FAILED")
            : t("COMMON.TOAST.COMMUNITY_POST_REPLY_FAILED")
        );
      }
    }
  };

  const handleRemoveExistingFile = (
    index: number,
    isExistingFile: boolean,
    fieldName: string,
    setFieldValue: (field: string, value: any) => void,
    values: ReplyFormValues
  ) => {
    if (isExistingFile) {
      const removedImageId = modifiedReplyImages[index].id;
      setModifiedReplyImages(prev => prev.filter((_, i) => i !== index));
      setExistingImageIds(prev => prev.filter(id => id !== removedImageId));

      const currentFiles = Array.isArray(values[fieldName])
        ? values[fieldName]
        : [];
      setFieldValue(
        fieldName,
        currentFiles.filter((file: any) => file instanceof File)
      );
    }
  };

  if (getDetailsLoading && replyId) {
    return <Loader />;
  }

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={handleSubmit}
      validationSchema={validationSchema}
      enableReinitialize={true}
    >
      {({ setFieldValue, values, validateForm }) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[30px] filtermodal">
          <Form ref={formRef}>
            {validateFormRef && (
              <input
                type="hidden"
                ref={() => {
                  if (validateFormRef.current === null) {
                    validateFormRef.current = async () => {
                      const errors = await validateForm();
                      return Object.keys(errors).length === 0;
                    };
                  }
                }}
              />
            )}
            <div>
              <ModalTextarea
                placeholder={t("COMMON.REPLY_IDEA")}
                name="text"
              />
            </div>
            <div>
              <UploadDocument
                name="images"
                label={t("COMMON.UPLOAD_IMAGE")}
                instructions={[t("COMMON.MAX_FILE_SIZE")]}
                multiple={true}
                accept="image/jpeg, image/png"
                setFieldValue={setFieldValue}
                existingFiles={modifiedReplyImages.map(file => ({
                  id: file.id,
                  image: file.image,
                }))}
                onRemove={(index, isExisting) =>
                  handleRemoveExistingFile(
                    index,
                    isExisting,
                    "images",
                    setFieldValue,
                    values
                  )
                }
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  event.preventDefault();
                  const newFiles = event.target.files
                    ? Array.from(event.target.files)
                    : [];
                  const updatedFiles = [...(values.images || []), ...newFiles];
                  setFieldValue("images", updatedFiles);
                }}
              />
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default ReplyForm;