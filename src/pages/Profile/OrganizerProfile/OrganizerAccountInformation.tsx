import { useEffect, useState, useCallback, useRef } from "react";
import { Formik, Form, FormikHelpers, FieldArray } from "formik";
import Input from "../../../components/Inputs/Input";
import SelectInput from "../../../components/Inputs/SelectInput";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
import { Modal } from "../../../components/Modal";
import * as Yup from "yup";
import { toast } from "sonner";
import {
  useUpdateAccountInfoMutation,
  useGetAccountInfoQuery,
  useGetOrganizerProfileQuery,
  useUpdateOrganizerProfileMutation,
  useUpdateOrganizerDocumentsMutation,
  useGetDropdownChoicesQuery,
  useLazyCheckuserQuery,
} from "../../../services/authService";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../store/store";
import { updateProfilePic } from "../../../store/authSlice";
import Loader from "../../../components/UI/Loader";
import dummyimg2 from "../../../assets/profile/org_profile.svg";

import editicn from "../../../assets/profile/uploadicon1.svg";
import { FaPlus } from "react-icons/fa";
import { socialMediaOptions } from "../../../data/Constants";
import { useLanguage } from "../../../context/LanguageContext";
import {
  OrganizerProfile,
  OrganizerAccountFormSocialInfoValues,
} from "../../../lib/Types/authTypes";
import { useNavigate } from "react-router-dom";
import { ChoiceItem } from "../../../lib/Types/commonTypes";
import { TagsCheckbox } from "../../../components/Inputs/TagsCheckbox";
import UploadInput from "../../../components/Inputs/UploadInput";
import { YupPhoneNumber } from "../../../helpers/Schema";
import CountryCodeSelect from "../../../components/Inputs/CountryCodeSelect";
import Cropper from "react-easy-crop";

// Function to create a cropped image
const createCroppedImage = async (
  imageSrc: string,
  pixelCrop: any,
  fileName: string
): Promise<File> => {
  const image = new Image();
  image.src = imageSrc;

  return new Promise((resolve) => {
    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) return;

      // Ensure we have the exact dimensions for the cropped area
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      // Clear the canvas to ensure transparency is handled correctly
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw the cropped portion with high quality
      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );

      // Convert to blob with higher quality (0.9) to preserve details
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const file = new File([blob], fileName, { type: "image/jpeg" });
            resolve(file);
          }
        },
        "image/jpeg",
        0.9
      );
    };
  });
};

interface CropModalProps {
  imageSrc: string;
  onCropComplete: (croppedImage: File) => void;
  onCancel: () => void;
}

const CropModal: React.FC<CropModalProps> = ({
  imageSrc,
  onCropComplete,
  onCancel,
}) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  // const [activeTab, setActiveTab] = useState<"desktop" | "mobile">("desktop");
  const { t } = useTranslation();

  // Generate live preview whenever crop changes
  const generatePreview = useCallback(async () => {
    if (croppedAreaPixels && imageSrc) {
      try {
        const croppedImage = await createCroppedImage(
          imageSrc,
          croppedAreaPixels,
          "preview.jpg"
        );

        // Create a temporary URL for the preview
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl);
        }
        const newPreviewUrl = URL.createObjectURL(croppedImage);
        setPreviewUrl(newPreviewUrl);
      } catch (error) {
        console.error("Failed to generate preview:", error);
      }
    }
  }, [croppedAreaPixels, imageSrc, previewUrl]);

  const onCropCompleteCallback = useCallback(
    (_: any, croppedAreaPixels: any) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  // Update preview when crop changes
  useEffect(() => {
    if (croppedAreaPixels) {
      generatePreview();
    }

    // Cleanup function to revoke any object URLs
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [croppedAreaPixels, generatePreview]);

  const handleCropSave = async () => {
    if (croppedAreaPixels && imageSrc) {
      const croppedImage = await createCroppedImage(
        imageSrc,
        croppedAreaPixels,
        "cropped-profile.jpg"
      );
      onCropComplete(croppedImage);

      // Cleanup
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    }
  };

  return (
    <Modal
      open={true}
      onClose={onCancel}
      title={t("COMMON.CROP_IMAGE")}
      size="small"
      position="default"
      closeOnOutsideClick={false}
      showCloseButton={true}
    >
      {/* Cropper */}
      <div className="relative w-full h-96 bg-gray-100 rounded-lg overflow-hidden">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          cropShape="round"
          onCropChange={setCrop}
          onCropComplete={onCropCompleteCallback}
          onZoomChange={setZoom}
          showGrid={true}
          objectFit="contain"
          style={{
            containerStyle: {
              width: "100%",
              height: "100%",
              backgroundColor: "#f3f4f6",
              position: "relative",
            },
            cropAreaStyle: {
              border: "2px solid #fff",
              boxShadow: "0 0 0 9999em rgba(0, 0, 0, 0.7)",
              color: "rgba(255, 255, 255, 0.7)",
            },
            mediaStyle: {
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
            },
          }}
        />
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t("COMMON.ZOOM")}
          </label>
          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => {
              const newZoom = Number(e.target.value);
              setZoom(newZoom);
              // When zoom changes, update to trigger preview regeneration
              if (croppedAreaPixels) {
                generatePreview();
              }
            }}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer no-custom-background"
          />
        </div>

        {/* Helpful tip message */}
        <div className="text-center text-sm bg-blue-50 p-3 rounded-lg space-y-2">
          <div
            className="flex items-center justify-center gap-2 text-blue-600"
            style={{ direction: "ltr" }}
          >
            {/* <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19l-7-7 7-7"></path>
                <path d="M19 12H5"></path>
              </svg> */}
            {t("COMMON.DRAG_TO_MOVE")}
            {/* <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14"></path>
                <path d="M12 5l7 7-7 7"></path>
              </svg> */}
          </div>
          <p className="text-xs text-blue-700 font-medium">
            {t("COMMON.CROP_FRAME_EXACT_MATCH")}
          </p>
          <p className="text-xs text-blue-700">
            {t("COMMON.PROFILE_CROP_TIP")}
          </p>
        </div>
      </div>

      {/* Preview Section - Styled like UploadDocument component */}


      <div className="flex justify-end gap-3 mt-6">
        <Button
          type="button"
          variant="secondary"
          size="medium"
          onClick={onCancel}
        >
          {t("COMMON.CANCEL")}
        </Button>
        <Button
          type="button"
          variant="primary"
          size="medium"
          onClick={handleCropSave}
        >
          {t("COMMON.SAVE")}
        </Button>
      </div>
    </Modal>
  );
};

interface CombinedOrganizerFormValues
  extends OrganizerAccountFormSocialInfoValues {
  email: string;
  phone_number: string;
  country_code: string;
  password: string;
  manual_id: string;
  documents: File[];
  company_name: string;
  nickname: string;
  license_number: string;
  sector: string;
  organizer_type: string;
  _interests: string[];
  socialMedia: Array<{ platform: string; link: string }>;
}

const OrganizerAccountInformation = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const { selectedLanguage } = useLanguage();
  const [componentKey, setComponentKey] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [isProfilePicUpdating, setIsProfilePicUpdating] = useState(false);
  const [isOnlyProfilePicChanged, setIsOnlyProfilePicChanged] = useState(false);

  // Username availability check states
  const [nicknameAvailability, setNicknameAvailability] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: "",
  });
  const nicknameCheckTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Kept existing document IDs (for the documents PUT endpoint)
  const [keptDocIds, setKeptDocIds] = useState<number[]>([]);

  // States for image cropping
  const [showCropModal, setShowCropModal] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [updateAccountInfo, { isLoading: isUpdatingAccount }] =
    useUpdateAccountInfoMutation();
  const [updateOrganizerProfile, { isLoading: isUpdatingProfile }] =
    useUpdateOrganizerProfileMutation();
  const [updateOrganizerDocuments, { isLoading: isUpdatingDocuments }] =
    useUpdateOrganizerDocumentsMutation();
  const [checkuser] = useLazyCheckuserQuery();

  const {
    data: accountData,
    isLoading: isAccountLoading,
    error: accountError,
    refetch: refetchAccountData,
  } = useGetAccountInfoQuery(undefined, {
    skip: !authToken,
  });

  const {
    data: organizerProfile,
    isLoading: isProfileLoading,
    error: profileError,
    refetch: refetchOrganizerProfile,
  } = useGetOrganizerProfileQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true,
  });

  // Fetch org type options
  const { data: orgTypeData, isLoading: orgTypeLoading } =
    useGetDropdownChoicesQuery("org_type", {
      skip: !selectedLanguage,
    });

  // Fetch sector options
  const { data: sectorData, isLoading: sectorLoading } =
    useGetDropdownChoicesQuery("sector", {
      skip: !selectedLanguage,
    });

  const { data: tagsData, isLoading: tagsLoading } = useGetDropdownChoicesQuery(
    "user_interest",
    {
      skip: !selectedLanguage,
    }
  );

  const orgTypeOptions =
    orgTypeData?.data?.map((item: any) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id.toString(),
      rawValue: item.value_en,
    })) || [];

  const sectorOptions =
    sectorData?.data?.map((item: any) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id.toString(),
    })) || [];

  const tagOptions =
    tagsData?.data?.map((item: ChoiceItem) => ({
      id: item.id,
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
    })) || [];

  useEffect(() => {
    window.scrollTo(0, 0);
    refetchAccountData();
    refetchOrganizerProfile();
  }, [componentKey, refetchAccountData, refetchOrganizerProfile]);

  useEffect(() => {
    if (accountData?.data?.profile_pic) {
      setProfilePic(accountData.data.profile_pic);
    }
  }, [accountData]);

  // Sync keptDocIds when organizer profile loads/reloads
  useEffect(() => {
    if (organizerProfile?.data?.documents) {
      setKeptDocIds(
        organizerProfile.data.documents.map((d: { id: number }) => d.id)
      );
    }
  }, [organizerProfile]);

  const initialValues: CombinedOrganizerFormValues = {
    email: accountData?.data?.email || "",
    phone_number: accountData?.data?.phone_number || "",
    country_code: accountData?.data?.country_code || "",
    password: accountData?.data?.password || " ",
    manual_id: accountData?.data?.manual_id || user?.id || "",
    documents: [] as File[],
    company_name: organizerProfile?.data?.company_name || "",
    nickname: organizerProfile?.data?.nickname || "",
    license_number: organizerProfile?.data?.license_number || "",
    sector: organizerProfile?.data?.sector_display?.id?.toString() || "",
    organizer_type: organizerProfile?.data?.organizer_type_display?.id?.toString() || "",
    _interests:
      organizerProfile?.data?.interest_display?.map(
        (interest: { id: string }) => interest.id
      ) || [],
    socialMedia:
      organizerProfile?.data?.socialMedia?.length > 0
        ? organizerProfile.data.socialMedia
        : [{ platform: "", link: "" }],
  };

  const validationSchema = Yup.object({
    phone_number: YupPhoneNumber,
    organizer_type: Yup.string().required(t("COMMON.REQUIRED.FIELD")),
    documents: Yup.array().test(
      "fileSizeAndRequired",
      t("COMMON.FILE.TOO.LARGE"),
      function (files) {
        const organizer_type = this.parent?.organizer_type;
        const selected = orgTypeOptions.find(
          (o: any) => String(o.value) === String(organizer_type)
        );
        const isPublic = selected?.rawValue === "Public";

        // When files are provided, always validate size
        if (files && files.length > 0) {
          return files.every(
            (file: any) => file instanceof File && file.size <= 2 * 1024 * 1024
          );
        }

        // No new files provided
        if (isPublic) return true; // never required for Public

        // Non-Public: valid only if the user is still keeping at least one existing doc
        if (keptDocIds.length > 0) return true;

        return this.createError({ message: t("COMMON.REQUIRED.FIELD") });
      }
    ),
    nickname: Yup.string()
      .required(t("COMMON.REQUIRED.FIELD"))
      .max(50, t("COMMON.MUST.BE.ATMOST") + 50 + t("COMMON.CHARACTERS"))
      .matches(/^[A-Za-z0-9._]+$/, t("COMMON.ENGLISH_ONLY"))
      .test(
        "nickname-availability",
        t("COMMON.USERNAME_TAKEN"),
        function () {
          if (!this.parent.nickname || this.parent.nickname === initialValues.nickname) return true;
          return nicknameAvailability.available !== false;
        }
      ),
    // Optional license_number field (max 100 chars)
    license_number: Yup.string().max(
      100,
      t("COMMON.MUST.BE.ATMOST") + 100 + t("COMMON.CHARACTERS")
    ),
    socialMedia: Yup.array().of(
      Yup.object()
        .shape({
          platform: Yup.string(),
          link: Yup.string().test(
            "url-format",
            t("COMMON.INVALID.URL"),
            function (value) {
              if (!value) return true;
              return Yup.string().url().isValidSync(value);
            }
          ),
        })
        .test(
          "platform-link-dependency",
          "Platform and link must both be filled or both be empty",
          function (value) {
            const { platform, link } = value;
            if (!platform && !link) return true;
            if (!platform && link) {
              return this.createError({
                path: `${this.path}.platform`,
                message: t("COMMON.SOCIAL_MEDIA.PLATFORM_REQUIRED"),
              });
            }
            if (platform && !link) {
              return this.createError({
                path: `${this.path}.link`,
                message: t("COMMON.REQUIRED.FIELD"),
              });
            }
            const url = link && link.toLowerCase();
            switch (platform) {
              case "facebook":
                if (url && !url.includes("facebook.com")) {
                  return this.createError({
                    path: `${this.path}.link`,
                    message: t("COMMON.INVALID.URL_FORMAT"),
                  });
                }
                break;
              case "twitter":
                if (
                  url &&
                  !url.includes("twitter.com") &&
                  !url.includes("x.com")
                ) {
                  return this.createError({
                    path: `${this.path}.link`,
                    message: t("COMMON.INVALID.URL_FORMAT"),
                  });
                }
                break;
              case "whatsapp":
                if (url && !url.includes("whatsapp.com")) {
                  return this.createError({
                    path: `${this.path}.link`,
                    message: t("COMMON.INVALID.URL_FORMAT"),
                  });
                }
                break;
              case "linkedin":
                if (url && !url.includes("linkedin.com")) {
                  return this.createError({
                    path: `${this.path}.link`,
                    message: t("COMMON.INVALID.URL_FORMAT"),
                  });
                }
                break;
              case "instagram":
                if (url && !url.includes("instagram.com")) {
                  return this.createError({
                    path: `${this.path}.link`,
                    message: t("COMMON.INVALID.URL_FORMAT"),
                  });
                }
                break;
              default:
                return true;
            }
            return true;
          }
        )
    ),
  });

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      fileInputRef.current &&
      event.target.files &&
      event.target.files.length > 0
    ) {
      const file = event.target.files[0];

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target && typeof e.target.result === "string") {
            setImageToCrop(e.target.result);
            setShowCropModal(true);
          }
        };
        reader.readAsDataURL(file);
      }

      // Reset the file input
      fileInputRef.current.value = "";
    }
  };

  const handleCropComplete = async (croppedImage: File) => {
    try {
      setIsProfilePicUpdating(true);
      setIsOnlyProfilePicChanged(true);
      const formData = new FormData();
      formData.append("profile_pic", croppedImage);

      const response = await updateAccountInfo(formData).unwrap();
      setUploadError(null);
      setComponentKey((prev) => prev + 1);

      const imageUrl = URL.createObjectURL(croppedImage);
      setProfilePic(imageUrl);

      if (response?.data?.profile_pic) {
        dispatch(updateProfilePic(response.data.profile_pic));
      } else {
        dispatch(updateProfilePic(imageUrl));
      }

      // Close the crop modal
      setShowCropModal(false);
      setImageToCrop("");

      // Show success message
      toast.success(t("COMMON.TOAST.PROFILE_PIC_UPDATE_SUCCESSFULLY"));

      // Redirect to organizer profile page
      navigate("/entities-profile");
    } catch (err) {
      setUploadError(t("COMMON.TOAST.PROFILE_PIC_UPDATE_FAILED"));
    } finally {
      setIsProfilePicUpdating(false);
    }
  };

  const handleCropCancel = () => {
    // Close the modal and reset image
    setShowCropModal(false);
    setImageToCrop("");

    // Ensure no image is saved when cancel is clicked
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Debounced nickname availability check
  const checkNicknameAvailability = useCallback(
    async (nickname: string, currentNickname: string) => {
      if (nicknameCheckTimeoutRef.current) {
        clearTimeout(nicknameCheckTimeoutRef.current);
      }

      if (!nickname || nickname.trim() === "" || nickname === currentNickname) {
        setNicknameAvailability({
          checking: false,
          available: null,
          message: "",
        });
        return;
      }

      const nicknameRegex = /^[A-Za-z0-9._]+$/;
      if (!nicknameRegex.test(nickname)) {
        setNicknameAvailability({
          checking: false,
          available: null,
          message: "",
        });
        return;
      }

      setNicknameAvailability({
        checking: true,
        available: null,
        message: "",
      });

      nicknameCheckTimeoutRef.current = setTimeout(async () => {
        try {
          const response = await checkuser({
            nickname: nickname.trim(),
          }).unwrap();

          const isAvailable = response?.data?.nickname?.is_new_user;

          setNicknameAvailability({
            checking: false,
            available: isAvailable,
            message: isAvailable
              ? t("COMMON.USERNAME_AVAILABLE")
              : t("COMMON.USERNAME_TAKEN"),
          });
        } catch (error) {
          console.error("Error checking nickname:", error);
          setNicknameAvailability({
            checking: false,
            available: null,
            message: "",
          });
        }
      }, 500);
    },
    [checkuser, t]
  );

  useEffect(() => {
    return () => {
      if (nicknameCheckTimeoutRef.current) {
        clearTimeout(nicknameCheckTimeoutRef.current);
      }
    };
  }, []);

  const handleSubmit = async (
    values: CombinedOrganizerFormValues,
    { resetForm }: FormikHelpers<CombinedOrganizerFormValues>
  ) => {
    try {
      let hasAccountChanges = false;
      const accountFormData = new FormData();

      // Account info changes
      if (values.phone_number !== accountData?.data?.phone_number) {
        accountFormData.append("phone_number", values.phone_number);
        hasAccountChanges = true;
      }

      if (values.country_code !== accountData?.data?.country_code) {
        accountFormData.append("country_code", values.country_code);
        hasAccountChanges = true;
      }

      // Organizer profile changes
      const socialMediaMap = new Map<string, string>();
      values.socialMedia?.forEach((sm) => {
        if (sm.platform && (sm.link || sm.link === "")) {
          socialMediaMap.set(sm.platform, sm.link);
        }
      });

      const socialMediaFields: Partial<OrganizerProfile> = {};
      socialMediaOptions.forEach((option) => {
        const link = socialMediaMap.get(option.value) ?? "";
        switch (option.value) {
          case "facebook":
            socialMediaFields.facebook_link = link;
            break;
          case "twitter":
            socialMediaFields.twitter_link = link;
            break;
          case "whatsapp":
            socialMediaFields.whatsapp_link = link;
            break;
          case "linkedin":
            socialMediaFields.linkedin_link = link;
            break;
          case "instagram":
            socialMediaFields.instagram_link = link;
            break;
          default:
            break;
        }
      });

      const profileData: Partial<OrganizerProfile> = {
        company_name: values.company_name,
        nickname: values.nickname,
        sector: values.sector,
        organizer_type: values.organizer_type,
        _interests: values._interests,
        license_number: values.license_number,
        ...socialMediaFields,
      };

      const hasProfileChanges = Object.keys(profileData).some((key) => {
        if (key === "organizer_type") {
          return (
            String(profileData.organizer_type ?? "") !==
            String(organizerProfile?.data?.organizer_type_display?.id ?? "")
          );
        }
        return (
          JSON.stringify(profileData[key as keyof OrganizerProfile]) !==
          JSON.stringify(
            organizerProfile?.data?.[key as keyof OrganizerProfile] ?? ""
          )
        );
      });

      const hasNewDocuments =
        values.documents && values.documents.length > 0;

      const originalDocIds: number[] =
        organizerProfile?.data?.documents?.map((d: { id: number }) => d.id) ?? [];
      const hasExistingDocRemoved = keptDocIds.length < originalDocIds.length;

      // Submit changes
      if (hasAccountChanges) {
        await updateAccountInfo(accountFormData).unwrap();
      }

      if (hasProfileChanges) {
        await updateOrganizerProfile(profileData).unwrap();
      }

      if (hasNewDocuments || hasExistingDocRemoved) {
        const docsFormData = new FormData();
        keptDocIds.forEach((id) =>
          docsFormData.append("existing_ids", String(id))
        );
        for (const doc of values.documents) {
          docsFormData.append("new_documents", doc);
        }
        await updateOrganizerDocuments(docsFormData).unwrap();
      }

      if (hasAccountChanges || hasProfileChanges || hasNewDocuments || hasExistingDocRemoved) {
        toast.success(t("COMMON.TOAST.PROFILE_UPDATED_SUCCESSFULLY"));
        setComponentKey((prev) => prev + 1);
        resetForm();
        setIsOnlyProfilePicChanged(false);
        navigate("/entities-profile");
      } else {
        toast.info(t("COMMON.TOAST.NO_CHANGES"));
      }
    } catch (err) {
      console.error("Update failed:", err);
      toast.error(t("COMMON.TOAST.PROFILE_UPDATE_FAILED"));
    }
  };

  const handleCopyId = (manualId: string) => {
    navigator.clipboard
      .writeText(manualId)
      .then(() => toast.success(t("COMMON.TOAST.ID_COPIED_SUCCESSFULLY")))
      .catch((err) => {
        console.error("Failed to copy ID:", err);
        toast.error(t("COMMON.TOAST.ID_COPY_FAILED"));
      });
  };

  // const generateAsterisks = (length: number | undefined) => {
  //   if (!length || length <= 0) return "********";
  //   return "*".repeat(length);
  // };

  if (!authToken) return <div>{t("COMMON.PLEASE_LOGIN")}</div>;
  if (isAccountLoading || isProfileLoading || sectorLoading || orgTypeLoading) return <Loader />;
  if (accountError || profileError)
    return (
      <div>
        {t("COMMON.ERROR")}: {JSON.stringify(accountError || profileError)}
      </div>
    );

  return (
    <>
      {/* Render crop modal outside of the main component flow */}
      {showCropModal && imageToCrop && (
        <CropModal
          imageSrc={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}

      <div className="border-t border-[#000]">
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] mx-auto 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]">
          <h2 className="font-bold 2xl:text-[50px] lg:text-[32px] text-[24px] text-primary-5">
            {t("COMMON.ACCOUNT_INFORMATION")}
          </h2>
          {/* <p className="text-primary-5 2xl:text-[30px] lg:text-[20px] text-[18px]">
          {t("COMMON.ACCOUNT_INFORMATION.DESCRIPTION")}
        </p> */}

          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            enableReinitialize
            validateOnBlur
            validateOnChange
            validateOnMount={false}
          >
            {({
              values,
              setFieldValue,
              setFieldTouched,
              errors,
              isValid,
              touched,
              dirty,
              resetForm,
            }) => {
              const isSocialMediaTouched =
                Array.isArray(touched.socialMedia) &&
                touched.socialMedia.some(
                  (field) => field?.platform || field?.link
                );

              return (
                <div className="flex justify-center">
                  <div className="w-[90%] 2xl:w-[1200px] lg:w-[1000px] md:w-[90%] 2xl:pt-12 lg:pt-5 pt-5 relative">
                    <Form className="relative">
                      {(isUpdatingAccount || isUpdatingProfile || isUpdatingDocuments) &&
                        !isProfilePicUpdating && (
                          <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-75 z-10">
                            <Loader />
                          </div>
                        )}

                      {/* Account Information Section */}
                      <div>
                        <div className="relative w-[168px] h-[168px] mx-auto">
                          <img
                            src={profilePic || dummyimg2}
                            alt="Profile"
                            className="w-full h-full rounded-full border-[5px] border-[#29246D] object-cover"
                          />
                          <div className="absolute bottom-2 right-2">
                            <input
                              type="file"
                              id="fileUpload"
                              name="documents"
                              className="hidden"
                              accept="image/png"
                              ref={fileInputRef}
                              onChange={handleFileSelection}
                            />
                            <label
                              htmlFor="fileUpload"
                              className="cursor-pointer"
                            >
                              <img
                                src={editicn}
                                alt="Upload"
                                className="w-[30px] h-[30px]"
                              />
                            </label>
                            {uploadError && (
                              <p className="text-red-500 text-sm mt-2">
                                {uploadError}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="text-center pt-5 2xl:pb-[50px] lg:pb-[10px] pb-[20px]">
                          <Input
                            name="company_name"
                            type="text"
                            className="text-center text-primary-5 font-bold text-[25px] border-none focus:ring-0 bg-transparent p-0"
                            placeholder={t("COMMON.ENTER.FULL.NAME")}
                          />
                        </div>

                        <div className="flex mobilescreen:gap-2 mobilescreen:flex-col gap-4">
                          <div className="relative flex-1">
                            <Input
                              name="email"
                              type="text"
                              label={t("COMMON.EMAIL")}
                              value={accountData?.data?.email || ""}
                              disabled
                              className="pr-10"
                            />
                          </div>
                          <div className="relative flex-1">
                            <div className="flex gap-2">
                              <div>
                                <CountryCodeSelect
                                  name="country_code"
                                  className="w-full"
                                  initialValue={
                                    accountData?.data?.country_code || ""
                                  }
                                  onChange={(value: string) => {
                                    setFieldValue("country_code", value);
                                  }}
                                />
                              </div>
                              <div className="w-full">
                                <Input
                                  name="phone_number"
                                  type="tel"
                                  label={t("COMMON.PHONE_NUMBER")}
                                  className="pr-10"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex mobilescreen:gap-0 mobilescreen:flex-col gap-4">
                          {/* <div className="relative flex-1">
                            <Input
                              name="password"
                              type="text"
                              label={t("COMMON.PASSWORD")}
                              value={generateAsterisks(
                                accountData?.data?.password_length
                              )}
                              disabled
                              className="pr-10"
                            />
                          </div> */}
                          <div className="relative flex-1">
                            <Input
                              name="license_number"
                              type="text"
                              label={t("COMMON.ENTER_LICENSE_NUMBER")}
                            />
                          </div>
                          {/* <div className="flex mobilescreen:gap-0 mobilescreen:flex-col gap-4"> */}
                          <div className="relative flex-1">
                            <Input
                              name="manual_id"
                              type="text"
                              label={t("COMMON.ID")}
                              value={
                                accountData?.data?.manual_id || user?.id || ""
                              }
                              disabled
                              className="ltr:pr-16 rtl:pl-16"
                            />
                            <span
                              onClick={() =>
                                handleCopyId(
                                  accountData?.data?.manual_id || user?.id || ""
                                )
                              }
                              className="absolute ltr:right-0 rtl:left-0 top-[37%] transform -translate-y-1/2 text-primary-5 border-b border-primary-5/15 ltr:mr-5 rtl:ml-5 cursor-pointer"
                            >
                              {t("COMMON.COPY")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Organizer Personal Details Section */}

                      <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                        <div className="w-full relative">
                          <Input
                            name="nickname"
                            type="text"
                            label={t("COMMON.NICKNAME")}
                            onChange={(e) => {
                              setFieldValue("nickname", e.target.value);
                              checkNicknameAvailability(e.target.value, initialValues.nickname || "");
                            }}
                          />
                          {values.nickname && values.nickname !== initialValues.nickname && !errors.nickname && (
                            <div className="text-sm -mt-3 mb-4">
                              {nicknameAvailability.checking && (
                                <span className="text-gray-500">
                                  {t("COMMON.CHECKING_AVAILABILITY")}...
                                </span>
                              )}
                              {!nicknameAvailability.checking &&
                                nicknameAvailability.available === true && (
                                  <span className="text-green-600">
                                    ✓ {nicknameAvailability.message}
                                  </span>
                                )}
                              {!nicknameAvailability.checking &&
                                nicknameAvailability.available === false && (
                                  <span className="text-red-600">
                                    ✗ {nicknameAvailability.message}
                                  </span>
                                )}
                            </div>
                          )}
                        </div>
                        <div className="w-full selectfiled">
                          <SelectInput
                            name="sector"
                            label={t("COMMON.SECTOR")}
                            options={sectorOptions}
                            onChange={(selectedOption) => {
                              setFieldValue(
                                "sector",
                                selectedOption?.value || ""
                              );
                            }}
                          />
                        </div>
                      </div>

                      {/* Entity Type */}
                      <div className="selectfiled">
                        <SelectInput
                          name="organizer_type"
                          label={t("COMMON.ORGANIZER.TYPE")}
                          options={orgTypeOptions}
                          onChange={(selectedOption) => {
                            setFieldValue(
                              "organizer_type",
                              String(selectedOption?.value ?? "")
                            );
                          }}
                          disabled={orgTypeLoading}
                        />
                      </div>

                      {/* Upload License */}
                      <div className="mb-4">
                        <UploadInput
                          name="documents"
                          label={t("COMMON.UPLOAD_CERTIFICATE")}
                          existingFiles={(organizerProfile?.data?.documents ?? [])
                            .filter((doc: { id: number }) =>
                              keptDocIds.includes(doc.id)
                            )
                            .map((doc: { id: number; document: string }, index: number) => ({
                              id: doc.id,
                              name: `Certificate ${index + 1}`,
                              url: doc.document,
                            }))}
                          onRemoveExisting={(id) =>
                            setKeptDocIds((prev) =>
                              prev.filter((kid) => kid !== id)
                            )
                          }
                          onChange={(event) => {
                            const files = event.currentTarget.files
                              ? Array.from(event.currentTarget.files)
                              : [];
                            setFieldValue("documents", files);
                          }}
                        />
                      </div>

                      <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                        <TagsCheckbox
                          name="_interests"
                          label={t("COMMON.ENTER_TAGS")}
                          setFieldValue={setFieldValue}
                          setFieldTouched={setFieldTouched}
                          values={values._interests}
                          errors={errors._interests}
                          touched={touched._interests}
                          options={tagOptions}
                          disabled={tagsLoading}
                        />
                      </div>

                      {/* Social Media Fields */}
                      <FieldArray name="socialMedia">
                        {({ push, remove }) => (
                          <>
                            {values.socialMedia &&
                              values.socialMedia.map((_, index) => (
                                <div
                                  key={`social-media-${index}`}
                                  className={`flex mobilescreen:flex-col gap-4 mobilescreen:gap-[0px] selectfiled items-center ${errors.socialMedia &&
                                    typeof errors.socialMedia !== "string" &&
                                    ((errors.socialMedia as any)[index]
                                      ?.platform ||
                                      (errors.socialMedia as any)[index]?.link)
                                    ? "mb-1"
                                    : ""
                                    }`}
                                >
                                  <div className="w-full relative">
                                    <SelectInput
                                      name={`socialMedia[${index}].platform`}
                                      label={t("COMMON.SOCIAL.MEDIA")}
                                      isClearable={true}
                                      options={socialMediaOptions
                                        .filter(
                                          (option) =>
                                            !(values.socialMedia ?? []).some(
                                              (sm, i) =>
                                                i !== index &&
                                                sm.platform === option.value
                                            )
                                        )
                                        .map((option) => ({
                                          label:
                                            selectedLanguage === "ar"
                                              ? option.name_ar
                                              : option.name_en,
                                          value: option.value,
                                        }))}
                                      onChange={(selectedOption) => {
                                        const newPlatform =
                                          selectedOption?.value || "";
                                        setFieldValue(
                                          `socialMedia[${index}].platform`,
                                          newPlatform
                                        );
                                        setFieldTouched(
                                          `socialMedia[${index}].platform`,
                                          true
                                        );

                                        if (!newPlatform) {
                                          if (
                                            values.socialMedia &&
                                            values.socialMedia.length > 1
                                          ) {
                                            remove(index);
                                          } else {
                                            setFieldValue(
                                              `socialMedia[${index}]`,
                                              { platform: "", link: "" }
                                            );
                                          }
                                        }
                                      }}
                                    />
                                    {touched.socialMedia &&
                                      typeof touched.socialMedia !==
                                      "boolean" &&
                                      (touched.socialMedia as any)[index]
                                        ?.platform &&
                                      errors.socialMedia &&
                                      typeof errors.socialMedia !== "string" &&
                                      (errors.socialMedia as any)[index]
                                        ?.platform && (
                                        <div className="text-red-500 text-sm absolute -bottom-5 left-0">
                                          {
                                            (errors.socialMedia as any)[index]
                                              ?.platform
                                          }
                                        </div>
                                      )}
                                  </div>

                                  <div className="w-full relative">
                                    <Input
                                      name={`socialMedia[${index}].link`}
                                      type="text"
                                      label={t("COMMON.ENTER.LINK")}
                                      hideError={true}
                                      onChange={(e) => {
                                        const newLink = e.target.value;
                                        setFieldValue(
                                          `socialMedia[${index}].link`,
                                          newLink
                                        );
                                        setFieldTouched(
                                          `socialMedia[${index}].link`,
                                          true
                                        );
                                      }}
                                      onBlur={() => {
                                        setFieldTouched(
                                          `socialMedia[${index}].link`,
                                          true
                                        );
                                      }}
                                      className="h-[48px]"
                                    />
                                    {touched.socialMedia &&
                                      typeof touched.socialMedia !==
                                      "boolean" &&
                                      (touched.socialMedia as any)[index]
                                        ?.link &&
                                      errors.socialMedia &&
                                      typeof errors.socialMedia !== "string" &&
                                      (errors.socialMedia as any)[index]
                                        ?.link && (
                                        <div className="text-red-500 text-sm absolute -bottom-1 left-1">
                                          {
                                            (errors.socialMedia as any)[index]
                                              ?.link
                                          }
                                        </div>
                                      )}
                                  </div>

                                  {index === values.socialMedia.length - 1 &&
                                    values.socialMedia.length <
                                    socialMediaOptions.length ? (
                                    <div className="flex justify-center items-center h-[48px] mt-0 mobilescreen:mt-0 w-[40px] pb-[13px]">
                                      <FaPlus
                                        size={20}
                                        onClick={() =>
                                          push({ platform: "", link: "" })
                                        }
                                        className="text-[#29246d] hover:cursor-pointer"
                                      />
                                    </div>
                                  ) : (
                                    <div className="w-[40px]"></div>
                                  )}
                                </div>
                              ))}
                            {isSocialMediaTouched &&
                              typeof errors.socialMedia === "string" && (
                                <div className="text-red-500 text-sm mt-2">
                                  {errors.socialMedia}
                                </div>
                              )}
                          </>
                        )}
                      </FieldArray>

                      {/* Submit and Cancel Buttons */}
                      <div className="flex justify-center gap-[28px] 2xl:pt-8 lg:pt-3 pt-3 mt-8">
                        <Button
                          variant="primary"
                          size="medium"
                          type="submit"
                          disabled={
                            isUpdatingAccount ||
                            isUpdatingProfile ||
                            isUpdatingDocuments ||
                            !isValid ||
                            (!dirty && keptDocIds.length === (organizerProfile?.data?.documents?.length ?? 0)) ||
                            isOnlyProfilePicChanged
                          }
                        >
                          {t("COMMON.SAVE")}
                        </Button>
                        <Button
                          variant="secondary"
                          size="medium"
                          onClick={(e) => {
                            e.preventDefault();
                            resetForm();
                            setIsOnlyProfilePicChanged(false);
                            setKeptDocIds(
                              organizerProfile?.data?.documents?.map(
                                (d: { id: number }) => d.id
                              ) ?? []
                            );
                          }}
                          disabled={!dirty && !isOnlyProfilePicChanged && keptDocIds.length === (organizerProfile?.data?.documents?.length ?? 0)}
                        >
                          {t("COMMON.CANCEL")}
                        </Button>
                      </div>
                    </Form>
                  </div>
                </div>
              );
            }}
          </Formik>
        </div>
      </div>
    </>
  );
};

export default OrganizerAccountInformation;
