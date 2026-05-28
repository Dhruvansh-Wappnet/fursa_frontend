import { Formik, Form, Field, FormikHelpers, FormikValues } from "formik";
import { useTranslation } from "react-i18next";
import ModalTextarea from "../../../components/Inputs/ModalTextarea";
import UploadDocument from "../../../components/Inputs/UploadDocument";
import Toggle from "../../../components/Inputs/Toggle";
import { YupRequiredString } from "../../../helpers/Schema";
import * as Yup from "yup";
import {
  useCreateCommunityPostMutation,
  useGetCommunityPostByIdQuery,
  useUpdateCommunityPostMutation,
} from "../../../services/authService";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { useLanguage } from "../../../context/LanguageContext";
import Loader from "../../../components/UI/Loader";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";

interface PostFormValues {
  // title: string;
  idea_text: string;
  images: File[];
  proposing_idea: boolean;
  is_funding_required: boolean;
}

interface CreatePostModalProps {
  onLoadingChange: (isLoading: boolean) => void;
  afterPostCreation: () => void;
  refetch: () => void;
  id?: string;
  formRef?: React.RefObject<HTMLFormElement | null>;
  validateFormRef?: React.RefObject<(() => Promise<boolean>) | null>;
}
// Pop-up modal
function CreatePostModal({
  onLoadingChange,
  afterPostCreation,
  refetch,
  id,
  formRef,
  validateFormRef,
}: CreatePostModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [passInfo, { isLoading }] = useCreateCommunityPostMutation();
  const [updatePost, { isLoading: updateLoading }] =
    useUpdateCommunityPostMutation();
  const [modifiedPostImages, setModifiedPostImages] = useState<
    Array<{ id: number; image: string }>
  >([]);
  const [existingImageIds, setExistingImageIds] = useState<number[]>([]);
  const user = useSelector((state: RootState) => state.auth.user);
  const user_type = user?.user_type;
  const showToggles =
    user_type !== "organization" ||
    (user_type === "organization" &&
      user?.organizer_type_display?.value_en === "Volunteer Team");

  const { data: apiResponse, isLoading: getDetailsLoading } =
    useGetCommunityPostByIdQuery(
      { id: id ?? "" },
      {
        skip: !id,
        refetchOnMountOrArgChange: true,
        refetchOnFocus: true,
      }
    );

  const postData = Array.isArray(apiResponse?.data)
    ? apiResponse?.data[0]
    : apiResponse?.data;

  useEffect(() => {
    onLoadingChange?.(isLoading);
  }, [isLoading, onLoadingChange]);

  useEffect(() => {
    onLoadingChange?.(updateLoading);
  }, [updateLoading, onLoadingChange]);

  useEffect(() => {
    if (postData) {
      const oppImages =
        postData.post_images?.map((img: any) => ({
          id: img.id,
          image: img.image,
        })) || [];

      setModifiedPostImages(oppImages);

      setExistingImageIds(postData.post_images.map((img: any) => img.id));
    }
  }, [postData]);

  const initialValues: PostFormValues = {
    // title: postData?.[`title_${selectedLanguage}`] || "",
    idea_text: postData?.[`idea_text_${selectedLanguage}`] || "",
    images: [],
    proposing_idea: id
      ? postData?.proposing_idea === false
        ? false
        : true
      : false, // Default to false if no id
    is_funding_required: id
      ? postData?.is_funding_required === false
        ? false
        : true
      : false, // Default to false if no id
  };

  const validationSchema = Yup.object({
    // title: YupStringMaxLength(100).concat(YupRequiredString),
    idea_text: Yup.string().concat(YupRequiredString),
  });

  const handleSubmit = async (
    values: PostFormValues,
    { resetForm }: FormikHelpers<PostFormValues>
  ) => {
    try {
      const formData = new FormData();
      // formData.append(`title_${selectedLanguage}`, values.title);
      formData.append(`idea_text_${selectedLanguage}`, values.idea_text);
      formData.append("primary_language", selectedLanguage);

      if (showToggles) {
        formData.append("proposing_idea", String(values.proposing_idea));
        formData.append(
          "is_funding_required",
          String(values.is_funding_required)
        );
      }

      if (id) {
        const hadOriginalImages = postData?.post_images?.length > 0;

        if (hadOriginalImages) {
          if (existingImageIds.length > 0) {
            existingImageIds.forEach((id) => {
              formData.append("existing_image_ids", id.toString());
            });
          }
        }
      }

      values?.images?.forEach((file) => {
        if (file instanceof File) {
          formData.append(`images`, file);
        }
      });

      const response = id
        ? await updatePost({ id, formData }).unwrap()
        : await passInfo(formData).unwrap();
      console.log(response);
      toast.success(
        id
          ? t("COMMON.TOAST.COMMUNITY_POST_UPDATED")
          : t("COMMON.TOAST.COMMUNITY_POST_SUCCESS")
      );
      resetForm();
      afterPostCreation();
      refetch();
    } catch (err: any) {
      console.error("Post creation failed:", err);
      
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
            id
              ? t("COMMON.TOAST.COMMUNITY_POST_UPDATE_FAILED")
              : t("COMMON.TOAST.COMMUNITY_POST_FAILED")
          );
        }
      } else {
        toast.error(
          id
            ? t("COMMON.TOAST.COMMUNITY_POST_UPDATE_FAILED")
            : t("COMMON.TOAST.COMMUNITY_POST_FAILED")
        );
      }
    }
  };

  const handleRemoveExistingFile = (
    index: number,
    isExistingFile: boolean,
    fieldName: string,
    setFieldValue: (field: string, value: any) => void,
    values: FormikValues
  ) => {
    if (isExistingFile) {
      const removedImageId = modifiedPostImages[index].id;

      setModifiedPostImages((prev) => prev.filter((_, i) => i !== index));

      setExistingImageIds((prev) => prev.filter((id) => id !== removedImageId));

      const currentFiles = Array.isArray(values[fieldName])
        ? values[fieldName]
        : [];
      setFieldValue(
        fieldName,
        currentFiles.filter((file: any) => file instanceof File)
      );
    }
  };

  if (getDetailsLoading) {
    return <Loader />;
  }

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={handleSubmit}
      validationSchema={validationSchema}
    >
      {({ setFieldValue, values, validateForm }) => (
        <div className="md:w-[100%] rounded-lg bg-white pb-[20px] mobilescreen:pb-8 filtermodal">
          <Form className="createpost" ref={formRef}>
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
            <div className="w-1/3 mobilescreen:w-full">
              {/* <Input
                name="title"
                label={t("COMMON.ENTER_TITLE")}
                type="text"
                onFocus={() => setFieldTouched("title", true)}
                className="mb-2"
              /> */}
            </div>
            <div>
              <ModalTextarea
                placeholder={t("COMMON.SHARE_IDEA")}
                name="idea_text"
                className="pb-1"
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
                existingFiles={modifiedPostImages.map((file) => ({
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
            {showToggles && (
              <>
                <div className="py-6 mobilescreen:py-4 f6">
                  <Field name="proposing_idea">
                    {({ field }: { field: any }) => (
                      <Toggle
                        label={t("COMMON.PROPOSING_IDEA")}
                        checked={field.value}
                        onChange={() => {
                          setFieldValue("proposing_idea", !field.value);
                          if (!field.value) {
                            // setFieldValue("is_funding_required", true); // Re-check if unchecking to check
                          } else {
                            setFieldValue("is_funding_required", false); // Uncheck funding when unchecking proposing_idea
                          }
                        }}
                        disabled={false}
                      />
                    )}
                  </Field>
                </div>
                <div className="f6">
                  <Field name="is_funding_required">
                    {({ field }: { field: any }) => (
                      <Toggle
                        label={t("COMMON.NEED_FUNDING")}
                        checked={field.value}
                        onChange={() =>
                          setFieldValue("is_funding_required", !field.value)
                        }
                        disabled={!values.proposing_idea}
                      />
                    )}
                  </Field>
                </div>
              </>
            )}
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default CreatePostModal;