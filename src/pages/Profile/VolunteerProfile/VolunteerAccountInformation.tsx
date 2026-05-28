import { useEffect, useState, useCallback, useRef } from "react";
import { Formik, Form, FormikHelpers, FieldArray, Field } from "formik";
import Input from "../../../components/Inputs/Input";
import SelectInput from "../../../components/Inputs/SelectInput";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/Inputs/Button";
import * as Yup from "yup";
import { toast } from "sonner";
import Cropper from "react-easy-crop";
import { Modal } from "../../../components/Modal";
import {
  useUpdateAccountInfoMutation,
  useGetAccountInfoQuery,
  useGetVolunteerProfileQuery,
  useUpdateVolunteerProfileMutation,
  useGetDropdownChoicesQuery,
  useLazyCheckuserQuery,
} from "../../../services/authService";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../../store/store";
import { updateProfilePic, updateUser } from "../../../store/authSlice";
import Loader from "../../../components/UI/Loader";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import editicn from "../../../assets/profile/uploadicon1.svg";
import Toggle from "../../../components/Inputs/Toggle";
import { FaPlus } from "react-icons/fa";
import {
  socialMediaOptions,
  nationalityOptions,
  healthConcernOptions,
  occupationOptions,
} from "../../../data/Constants";
import { useLanguage } from "../../../context/LanguageContext";
import {
  IndividualAccountFormSocialInfoValues,
  VolunteerProfile,
} from "../../../lib/Types/authTypes";
import { ChoiceItem } from "../../../lib/Types/commonTypes";
import { TagsCheckbox } from "../../../components/Inputs/TagsCheckbox";
import { YupPhoneNumber, YupCivilId, YupStringMaxLength, YupRequiredString } from "../../../helpers/Schema";
import {
  formatDateToYYYYMMDD,
  getDefaultProfileImage,
} from "../../../helpers/HelperFunctions";
import BirthDateField from "../../../components/Inputs/BirthDateField";
import CountryCodeSelect from "../../../components/Inputs/CountryCodeSelect";
import GroupedSelectInput from "../../../components/Inputs/GroupedSelectInput";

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

interface CombinedFormValues extends IndividualAccountFormSocialInfoValues {
  email: string;
  phone_number: string;
  country_code: string;
  password: string;
  manual_id: string;
  first_name: string;
  last_name: string;
  documents: File[];
  gender: string;
  nationality: string;
  dob: string;
  civil_id: string;
}

const VolunteerAccountInformation = () => {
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

  // States for image cropping
  const [showCropModal, setShowCropModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const [updateAccountInfo, { isLoading: isUpdatingAccount }] =
    useUpdateAccountInfoMutation();
  const [updateVolunteerProfile, { isLoading: isUpdatingProfile }] =
    useUpdateVolunteerProfileMutation();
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
    data: volunteerProfile,
    isLoading: isProfileLoading,
    error: profileError,
    refetch: refetchVolunteerProfile,
  } = useGetVolunteerProfileQuery(undefined, {
    skip: !authToken,
    refetchOnMountOrArgChange: true,
  });

  const { data: tagsData, isLoading: tagsLoading } = useGetDropdownChoicesQuery(
    "user_interest",
    {
      skip: !selectedLanguage,
    }
  );

  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("gender", {
      skip: !selectedLanguage,
    });

  const { data: relationshipData, isLoading: relationshipLoading } =
    useGetDropdownChoicesQuery("emergency_contact_relationship", {
      skip: !selectedLanguage,
    });

  const tagOptions =
    tagsData?.data?.map((item: ChoiceItem) => ({
      id: item.id,
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
    })) || [];

  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const relationshipOptions =
    relationshipData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const calculateAge = (dob: string) => {
    if (!dob) return null;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const nationalityOpts = nationalityOptions.map((item) => ({
    label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
    value: item.value,
  }));

  const healthConcernOpts = healthConcernOptions.map((item) => ({
    label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
    value: item.value,
  }));

  // const occupationOpts = occupationOptions
  //   .filter((item) => !item.isHeading) // Exclude items where isHeading is true
  //   .map((item) => ({
  //     label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
  //     value: item.value,
  //   }));

  const occupationOpts = [
    // Non-employee options
    ...occupationOptions
      .filter(
        (item) =>
          !item.isHeading &&
          ![
            "government_employee",
            "accountant",
            "teacher",
            "doctor",
            "nurse",
            "pharmacist",
            "lab_technician",
            "physiotherapist",
            "nutritionist",
            "sports_coach",
            "bank_employee",
            "financial_manager",
            "financial_analyst",
            "graphic_designer",
            "craftsman",
            "writer",
            "journalist",
            "digital_marketer",
            "photographer",
            "content_editor",
            "media_professional",
            "sales_rep",
            "secretary",
            "mechanical_engineer",
            "electrical_engineer",
            "software_engineer",
            "web_developer",
            "network_engineer",
            "project_manager",
            "marketing_manager",
            "hr_manager",
            "architect",
            "civil_engineer",
            "interior_designer",
            "data_engineer",
            "ai_engineer",
            "qa_engineer",
            "lawyer",
            "executive_manager",
          ].includes(item.value)
      )
      .map((item) => ({
        label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
        value: item.value,
      })),
    // Employee group
    {
      label: selectedLanguage === "ar" ? "موظف" : "Employee",
      options: occupationOptions
        .filter(
          (item) =>
            !item.isHeading &&
            [
              "government_employee",
              "accountant",
              "teacher",
              "doctor",
              "nurse",
              "pharmacist",
              "lab_technician",
              "physiotherapist",
              "nutritionist",
              "sports_coach",
              "bank_employee",
              "financial_manager",
              "financial_analyst",
              "graphic_designer",
              "craftsman",
              "writer",
              "journalist",
              "digital_marketer",
              "photographer",
              "content_editor",
              "media_professional",
              "sales_rep",
              "secretary",
              "mechanical_engineer",
              "electrical_engineer",
              "software_engineer",
              "web_developer",
              "network_engineer",
              "project_manager",
              "marketing_manager",
              "hr_manager",
              "architect",
              "civil_engineer",
              "interior_designer",
              "data_engineer",
              "ai_engineer",
              "qa_engineer",
              "lawyer",
              "executive_manager",
            ].includes(item.value)
        )
        .map((item) => ({
          label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
          value: item.value,
        })),
    },
    // Other option
    ...occupationOptions
      .filter((item) => item.value === "other")
      .map((item) => ({
        label: selectedLanguage === "ar" ? item.name_ar : item.name_en,
        value: item.value,
      })),
  ];

  // Use the centralized helper function for default profile image
  const getDefaultImage = () => {
    return getDefaultProfileImage(
      user?.gender_display?.value_en,
      dummyimg4, // male image
      dummyimg, // female image
      dummyimg2 // default image
    );
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    refetchAccountData();
    refetchVolunteerProfile();
  }, [componentKey, refetchAccountData, refetchVolunteerProfile]);

  useEffect(() => {
    if (accountData?.data?.profile_pic) {
      setProfilePic(accountData.data.profile_pic);
    }
  }, [accountData]);

  const initialValues: CombinedFormValues = {
    email: accountData?.data?.email || "",
    phone_number: accountData?.data?.phone_number || "",
    country_code: accountData?.data?.country_code || "",
    password: accountData?.data?.password || " ",
    manual_id: accountData?.data?.manual_id || user?.id || "",
    first_name: accountData?.data?.first_name || "",
    last_name: accountData?.data?.last_name || "",
    documents: [] as File[],
    nickname: volunteerProfile?.data?.nickname ?? "",
    occupation: volunteerProfile?.data?.occupation ?? "",
    experience_field: volunteerProfile?.data?.experience ?? "",
    _interests:
      volunteerProfile?.data?.interest_display?.map(
        (interest: { id: string }) => interest.id
      ) ?? [],
    health_concerns:
      volunteerProfile?.data?.health_concerns === ""
        ? ""
        : volunteerProfile?.data?.health_concerns === "yes"
          ? "yes"
          : "no",
    is_public: volunteerProfile?.data?.is_public ?? true,
    gender: volunteerProfile?.data?.gender_display?.id ?? "",
    nationality: volunteerProfile?.data?.nationality ?? "",
    dob: volunteerProfile?.data?.dob ?? "",
    civil_id: volunteerProfile?.data?.civil_id ?? "",
    emergency_contact_name: accountData?.data?.emergency_contact_name ?? "",
    emergency_contact_phone: accountData?.data?.emergency_contact_phone ?? "",
    emergency_contact_country_code: accountData?.data?.emergency_contact_country_code ?? "",
    emergency_contact_civil_id: accountData?.data?.emergency_contact_civil_id ?? "",
    emergency_contact_relationship: accountData?.data?.emergency_contact_relationship_display?.id ?? "",
    socialMedia:
      volunteerProfile?.data?.socialMedia.length > 0
        ? volunteerProfile?.data?.socialMedia
        : [{ platform: "", link: "" }],
  };

  const validationSchema = Yup.object({
    phone_number: YupPhoneNumber,
    first_name: Yup.string()
      .required(t("COMMON.REQUIRED.FIELD"))
      .min(2, t("COMMON.FIRST_NAME_MIN_LENGTH"))
      .max(100, t("COMMON.FIRST_NAME_MAX_LENGTH"))
      .matches(/^[A-Za-z\s]+$/, t("COMMON.ENGLISH_ONLY")),
    last_name: Yup.string()
      .required(t("COMMON.REQUIRED.FIELD"))
      .min(2, t("COMMON.LAST_NAME_MIN_LENGTH"))
      .max(100, t("COMMON.LAST_NAME_MAX_LENGTH"))
      .matches(/^[A-Za-z\s]+$/, t("COMMON.ENGLISH_ONLY")),
    nickname: Yup.string()
      .required(t("COMMON.REQUIRED.FIELD"))
      .matches(/^[A-Za-z0-9._]+$/, t("COMMON.ENGLISH_ONLY"))
      .test(
        "nickname-availability",
        t("COMMON.USERNAME_TAKEN"),
        function () {
          if (!this.parent.nickname || this.parent.nickname === initialValues.nickname) return true;
          return nicknameAvailability.available !== false;
        }
      ),
    dob: Yup.date().nullable(),
    civil_id: YupCivilId,
    emergency_contact_name: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupStringMaxLength(100).concat(YupRequiredString),
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_country_code: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_phone: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupPhoneNumber,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_civil_id: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupCivilId,
      otherwise: () => Yup.string().notRequired(),
    }),
    emergency_contact_relationship: Yup.string().when("dob", {
      is: (dob: string) => {
        const age = calculateAge(dob);
        return age !== null && age < 18;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string().notRequired(),
    }),
    socialMedia: Yup.array()
      .of(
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
      )
      .test(
        "all-social-media-valid",
        t("COMMON.SOCIAL_MEDIA.ATLEAST_ONE"),
        function (value) {
          if (!value || value.length === 0) return true;
          const validFields = value.filter(
            (sm) =>
              (!sm.platform && !sm.link) ||
              (sm.platform &&
                sm.link &&
                Yup.string().url().isValidSync(sm.link) &&
                isValidUrlForPlatform(sm.platform, sm.link))
          );
          return validFields.length === value.length;
        }
      ),
  });

  const isValidUrlForPlatform = (platform: string, link: string) => {
    if (!platform || !link) return false;
    const url = link.toLowerCase();
    switch (platform) {
      case "facebook":
        return url.includes("facebook.com");
      case "twitter":
        return url.includes("twitter.com") || url.includes("x.com");
      case "whatsapp":
        return url.includes("whatsapp.com");
      case "linkedin":
        return url.includes("linkedin.com");
      case "instagram":
        return url.includes("instagram.com");
      default:
        return false;
    }
  };

  // Handle file selection for cropping
  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>,
    _setFieldValue: (field: string, value: any) => void
  ) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      // Create a URL for the image to be used in the cropper
      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);
      setShowCropModal(true);
    }
  };

  // Handle crop completion
  const handleCropComplete = async (croppedFile: File) => {
    try {
      setIsProfilePicUpdating(true);
      setIsOnlyProfilePicChanged(true);

      const formData = new FormData();
      formData.append("profile_pic", croppedFile);

      const response = await updateAccountInfo(formData).unwrap();
      setUploadError(null);
      setComponentKey((prev) => prev + 1);
      toast.success(t("COMMON.TOAST.PROFILE_PIC_UPDATE_SUCCESSFULLY"));

      const imageUrl = URL.createObjectURL(croppedFile);
      setProfilePic(imageUrl);

      if (response?.data?.profile_pic) {
        dispatch(updateProfilePic(response.data.profile_pic));
      } else {
        dispatch(updateProfilePic(imageUrl));
      }

      // Close crop modal
      setShowCropModal(false);
      setSelectedImage(null);

      // Redirect to volunteer profile page
      navigate("/volunteer-profile");
    } catch (err) {
      setUploadError(t("COMMON.TOAST.PROFILE_PIC_UPDATE_FAILED"));
    } finally {
      setIsProfilePicUpdating(false);
    }
  };

  // Legacy function - maintained for compatibility but redirected to use cropping flow
  // const handleProfilePicSubmit = async (
  //   values: { documents: File[] },
  //   setFieldValue: (field: string, value: any) => void
  // ) => {
  //   try {
  //     if (values.documents.length === 0) return;

  //     // This path should no longer be reached as we're using the crop flow instead
  //     setIsProfilePicUpdating(true);
  //     setIsOnlyProfilePicChanged(true);
  //     const formData = new FormData();
  //     formData.append("profile_pic", values.documents[0]);

  //     const response = await updateAccountInfo(formData).unwrap();
  //     setUploadError(null);
  //     setComponentKey((prev) => prev + 1);

  //     const imageUrl = URL.createObjectURL(values.documents[0]);
  //     setProfilePic(imageUrl);

  //     if (response?.data?.profile_pic) {
  //       dispatch(updateProfilePic(response.data.profile_pic));
  //     } else {
  //       dispatch(updateProfilePic(imageUrl));
  //     }

  //     setFieldValue("documents", []);
  //   } catch (err) {
  //     setUploadError(t("COMMON.TOAST.PROFILE_PIC_UPDATE_FAILED"));
  //   } finally {
  //     setIsProfilePicUpdating(false);
  //   }
  // };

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
    values: CombinedFormValues,
    { resetForm, setFieldError }: FormikHelpers<CombinedFormValues>
  ) => {
    try {
      let hasAccountChanges = false;
      const accountFormData = new FormData();

      if (values.phone_number !== accountData?.data?.phone_number) {
        accountFormData.append("phone_number", values.phone_number);
        hasAccountChanges = true;
      }

      if (values.country_code !== accountData?.data?.country_code) {
        accountFormData.append("country_code", values.country_code);
        hasAccountChanges = true;
      }

      if (values.first_name !== accountData?.data?.first_name) {
        accountFormData.append("first_name", values.first_name.trim());
        hasAccountChanges = true;
      }

      if (values.last_name !== accountData?.data?.last_name) {
        accountFormData.append("last_name", values.last_name.trim());
        hasAccountChanges = true;
      }

      const isUnder18 = values.dob
        ? (calculateAge(values.dob) !== null && calculateAge(values.dob)! < 18)
        : false;

      const emergencyFields = [
        "emergency_contact_name",
        "emergency_contact_phone",
        "emergency_contact_country_code",
        "emergency_contact_civil_id",
        "emergency_contact_relationship",
      ] as const;

      emergencyFields.forEach((field) => {
        const newValue = isUnder18 ? (values[field] ?? "") : "";
        const currentValue =
          field === "emergency_contact_relationship"
            ? accountData?.data?.emergency_contact_relationship_display?.id ?? ""
            : accountData?.data?.[field] ?? "";
        if (String(newValue) !== String(currentValue)) {
          accountFormData.append(field, String(newValue));
          hasAccountChanges = true;
        }
      });

      const socialMediaMap = new Map<string, string>();
      values.socialMedia?.forEach((sm) => {
        if (sm.platform && (sm.link || sm.link === "")) {
          socialMediaMap.set(sm.platform, sm.link);
        }
      });

      const socialMediaFields: Partial<VolunteerProfile> = {};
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

      const profileData: Partial<VolunteerProfile> = {
        nickname: values.nickname,
        occupation: values.occupation,
        experience: values.experience_field,
        health_concerns: values.health_concerns || "no",
        _interests: values._interests,
        is_public: values.is_public,
        gender: values.gender,
        nationality: values.nationality,
        civil_id: values.civil_id,
        ...socialMediaFields,
      };

      // Only add dob to payload if a value is provided
      if (values.dob) {
        profileData.dob = formatDateToYYYYMMDD(values.dob);
      } else {
        profileData.dob = null;
      }

      const hasProfileChanges = Object.keys(profileData).some(
        (key) =>
          JSON.stringify(profileData[key as keyof VolunteerProfile]) !==
          JSON.stringify(
            volunteerProfile?.data?.[key as keyof VolunteerProfile] ?? ""
          )
      );

      if (hasAccountChanges) {
        const accountResponse = await updateAccountInfo(
          accountFormData
        ).unwrap();
        if (
          accountResponse?.data?.profile_pic &&
          accountResponse?.data?.profile_pic !== user?.profile_pic
        ) {
          dispatch(updateProfilePic(accountResponse.data.profile_pic));
        }

        // Update the user object in Redux store with the new name
        if (
          values.first_name !== accountData?.data?.first_name ||
          values.last_name !== accountData?.data?.last_name
        ) {
          const updatedUser = {
            ...user,
            first_name: values.first_name,
            last_name: values.last_name,
          };
          dispatch(updateUser(updatedUser));
        }
      }

      if (hasProfileChanges) {
        let profileResponse;
        try {
          profileResponse = await updateVolunteerProfile(profileData).unwrap();
        } catch (profileErr: any) {
          const apiErrors = profileErr?.data?.errors;
          if (apiErrors && typeof apiErrors === "object") {
            Object.entries(apiErrors).forEach(([field, messages]: [string, any]) => {
              const errorMessage =
                selectedLanguage === "ar"
                  ? messages?.ar || messages?.en || t("COMMON.TOAST.PROFILE_UPDATE_FAILED")
                  : messages?.en || t("COMMON.TOAST.PROFILE_UPDATE_FAILED");
              setFieldError(field, errorMessage);
            });
          } else {
            toast.error(t("COMMON.TOAST.PROFILE_UPDATE_FAILED"));
          }
          return;
        }

        // Check if gender was updated and update the Redux store
        if (
          profileResponse?.data?.gender_display &&
          values.gender !== volunteerProfile?.data?.gender_display?.id
        ) {
          // Update the user object in Redux store with the new gender
          const updatedUser = {
            ...user,
            gender_display: {
              id: parseInt(values.gender),
              choice_type: "gender",
              value_en:
                genderOptions.find(
                  (option: any) => option.value === parseInt(values.gender)
                )?.label || "",
              value_ar:
                genderData?.data?.find(
                  (item: any) => item.id === parseInt(values.gender)
                )?.value_ar || "",
            },
          };

          dispatch(updateUser(updatedUser));
        }
      }

      if (hasAccountChanges || hasProfileChanges) {
        toast.success(t("COMMON.TOAST.PROFILE_UPDATED_SUCCESSFULLY"));
        setComponentKey((prev) => prev + 1);
        resetForm();
        setIsOnlyProfilePicChanged(false);
        navigate("/volunteer-profile");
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
      .then(() => {
        toast.success(t("COMMON.TOAST.ID_COPIED_SUCCESSFULLY"));
      })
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
  if (isAccountLoading || isProfileLoading) return <Loader />;
  if (accountError || profileError)
    return (
      <div>
        {t("COMMON.ERROR")}: {JSON.stringify(accountError || profileError)}
      </div>
    );

  return (
    <div className="border-t border-[#000]">
      {/* Render Crop Modal when image is selected */}
      {showCropModal && selectedImage && (
        <CropModal
          imageSrc={selectedImage}
          onCropComplete={handleCropComplete}
          onCancel={() => {
            // Close the modal and reset image state
            setShowCropModal(false);
            setSelectedImage(null);

            // Clear any event target reference to prevent unintended save
            const inputs = document.querySelectorAll('input[type="file"]');
            inputs.forEach((input) => {
              (input as HTMLInputElement).value = "";
            });
          }}
        />
      )}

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
            isValid,
            errors,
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
                    {(isUpdatingAccount || isUpdatingProfile) &&
                      !isProfilePicUpdating && (
                        <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-75 z-10">
                          <Loader />
                        </div>
                      )}

                    {/* Account Information Section */}
                    <div>
                      <div className="relative w-[168px] h-[168px] mx-auto">
                        <img
                          src={profilePic || getDefaultImage()}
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
                            onChange={(event) =>
                              handleFileChange(event, setFieldValue)
                            }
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
                        <div className="text-primary-5 font-bold text-[25px] mb-2">
                          {values.first_name} {values.last_name}
                        </div>
                      </div>

                      <div className="flex mobilescreen:gap-2 mobilescreen:flex-col gap-4">
                        <div className="relative flex-1">
                          <Input
                            name="first_name"
                            type="text"
                            label={t("COMMON.FIRSTNAMEPLACEHOLDER")}
                            className="pr-10"
                          />
                        </div>
                        <div className="relative flex-1">
                          <Input
                            name="last_name"
                            type="text"
                            label={t("COMMON.LASTNAMEPLACEHOLDER")}
                            className="pr-10"
                          />
                        </div>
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
                            name="civil_id"
                            type="text"
                            label={t("COMMON.CIVIL_ID")}
                            maxLength={12}
                          />
                        </div>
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

                    {/* Personal Details Section */}

                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <div className="w-full relative">
                        <Input
                          name="nickname"
                          type="text"
                          label={t("COMMON.NICKNAMEPLACEHOLDER")}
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
                      {/* <Input
                        name="occupation"
                        type="text"
                        label={t("COMMON.ENTER.OCCIPATION")}
                      /> */}
                      {/* <SelectInput
                        name="occupation"
                        label={t("COMMON.ENTER.OCCIPATION")}
                        options={occupationOpts}
                        onChange={(selectedOption) =>
                          setFieldValue("occupation", selectedOption?.value || "")
                        }
                      /> */}
                      <GroupedSelectInput
                        name="occupation"
                        label={t("COMMON.ENTER.OCCIPATION")}
                        options={occupationOpts}
                        onChange={(selectedOption) =>
                          setFieldValue(
                            "occupation",
                            selectedOption?.value || ""
                          )
                        }
                      />
                    </div>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0 selectfiled">
                      <SelectInput
                        name="gender"
                        label={t("COMMON.GENDERPLACEHOLDER")}
                        options={genderOptions}
                        onChange={(selectedOption) =>
                          setFieldValue("gender", selectedOption?.value || "")
                        }
                        disabled={genderLoading}
                      />
                      <SelectInput
                        name="nationality"
                        label={t("COMMON.SELECT.NATIONALITY")}
                        options={nationalityOpts}
                        onChange={(selectedOption) =>
                          setFieldValue(
                            "nationality",
                            selectedOption?.value || ""
                          )
                        }
                      />
                    </div>
                    <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0 selectfiled">
                      <BirthDateField
                        name="dob"
                        label={t("COMMON.DATE_OF_BIRTH")}
                        maxDate={new Date()}
                      />
                      <SelectInput
                        name="health_concerns"
                        label={t("COMMON.HEALTH.CONCERNS")}
                        options={healthConcernOpts}
                        onChange={(selectedOption) =>
                          setFieldValue(
                            "health_concerns",
                            selectedOption?.value || ""
                          )
                        }
                      />
                    </div>
                    {/* <div className="flex mobilescreen:flex-col gap-4 mobilescreen:gap-0">
                      <Input
                        name="experience_field"
                        type="text"
                        label={t("COMMON.EXPERIENCE.FIELD")}
                      />
                    </div> */}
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
                                    typeof touched.socialMedia !== "boolean" &&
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
                                    typeof touched.socialMedia !== "boolean" &&
                                    (touched.socialMedia as any)[index]?.link &&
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

                                {index ===
                                  (values.socialMedia?.length ?? 0) - 1 &&
                                  (values.socialMedia?.length ?? 0) <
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
                      
                      {/* Emergency Contact Fields - Only shown if user is under 18 */}
                    {values.dob && calculateAge(values.dob) !== null && calculateAge(values.dob)! < 18 && (
                      <>
                        <div className="mt-2 mb-4">
                          <h3 className="text-lg font-semibold text-primary-5">
                            {t("COMMON.EMERGENCY_CONTACT_DETAILS")}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {t("COMMON.EMERGENCY_CONTACT_REQUIRED_UNDER_18")}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 mobilescreen:grid-cols-1 mobilescreen:gap-0 gap-6 selectfiled">
                          <Input
                            name="emergency_contact_name"
                            type="text"
                            label={t("COMMON.EMERGENCY_CONTACT_NAME")}
                          />
                          <SelectInput
                            name="emergency_contact_relationship"
                            label={t("COMMON.EMERGENCY_CONTACT_RELATIONSHIP")}
                            options={relationshipOptions}
                            onChange={(selectedOption) =>
                              setFieldValue("emergency_contact_relationship", selectedOption?.value ?? "")
                            }
                            disabled={relationshipLoading}
                          />
                        </div>

                        <div className="grid grid-cols-2 mobilescreen:grid-cols-1 mobilescreen:gap-0 gap-6">
                          <div className="flex gap-2">
                            <div>
                              <CountryCodeSelect
                                name="emergency_contact_country_code"
                                className="w-full"
                                onChange={(value: string) =>
                                  setFieldValue("emergency_contact_country_code", value)
                                }
                              />
                            </div>
                            <div className="w-full">
                              <Input
                                name="emergency_contact_phone"
                                type="number"
                                label={t("COMMON.EMERGENCY_CONTACT_PHONE")}
                                className="w-full"
                              />
                            </div>
                          </div>
                          <Input
                            name="emergency_contact_civil_id"
                            type="text"
                            label={t("COMMON.EMERGENCY_CONTACT_CIVIL_ID")}
                            maxLength={12}
                          />
                        </div>
                      </>
                    )}

                    <div className="w-[100%] pt-4">
                      <Field name="is_public">
                        {({ field }: { field: any }) => (
                          <Toggle
                            label={t("COMMON.ACCOUNT.PRIVATE")}
                            checked={!field.value}
                            onChange={() =>
                              setFieldValue("is_public", !field.value)
                            }
                          />
                        )}
                      </Field>
                    </div>

                    {/* Submit and Cancel Buttons */}
                    <div className="flex justify-center gap-[28px] 2xl:pt-8 lg:pt-3 pt-3">
                      <Button
                        className=""
                        variant="primary"
                        size="medium"
                        type="submit"
                        disabled={
                          isUpdatingAccount ||
                          isUpdatingProfile ||
                          !isValid ||
                          !dirty ||
                          isOnlyProfilePicChanged
                        }
                      >
                        {t("COMMON.SAVE")}
                      </Button>
                      <Button
                        className=""
                        variant="secondary"
                        size="medium"
                        onClick={(e) => {
                          e.preventDefault();
                          resetForm();
                          setIsOnlyProfilePicChanged(false);
                        }}
                        disabled={!dirty && !isOnlyProfilePicChanged}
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
  );
};

export default VolunteerAccountInformation;
