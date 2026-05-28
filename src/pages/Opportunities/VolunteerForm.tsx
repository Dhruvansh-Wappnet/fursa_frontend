import React, { useEffect, useState } from "react";
import {
  Formik,
  Form,
  Field,
  FieldProps,
  FieldArray,
  FormikHelpers,
  FormikValues,
} from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import Input from "../../components/Inputs/Input";
import Title from "../../components/Title";
import { Button } from "../../components/Inputs/Button";
import DatePickerInput from "../../components/Inputs/DateField";
import TimepickerInput from "../../components/Inputs/TimePicker";
import UploadDocument from "../../components/Inputs/UploadDocument";
import { Modal } from "../../components/Modal";
import VolunteerRoleModal from "./VolunteerEvent/Modal/VolunteerRoleModal";
import UpdateOpportunityConfirmModal from "./Modal/UpdateOpportunityConfirmModal";
import RichTextEditor from "../../components/Inputs/RichTextEditor";
import { useLanguage } from "../../context/LanguageContext";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../store/store";
import CheckBox from "../../components/Inputs/CheckBox";
import { FaMinus, FaPlus } from "react-icons/fa";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import {
  useCreateVolunteerOppurtunityMutation,
  useGetAllOrganizationsQuery,
  useGetDropdownChoicesQuery,
  useGetOpportunityByIdQuery,
  useUpdateVolunteerOpportunityMutation,
  useCheckLicenseRequirementQuery,
} from "../../services/authService";
import SelectInput from "../../components/Inputs/SelectInput";
import {
  YupNumberOnly,
  YupRequiredString,
  YupStringMaxLength,
  YupWhatsAppLink,
} from "../../helpers/Schema";
import i18n from "../../utils/i18n";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import { toast } from "sonner";
import { TagsCheckbox } from "../../components/Inputs/TagsCheckbox";
import { useLocation, useNavigate } from "react-router-dom";
import Loader from "../../components/UI/Loader";
import {
  calculateHoursDifference,
  formatDateToYYYYMMDD,
  fetchAddress,
} from "../../helpers/HelperFunctions";
import AgeRange from "../../components/Inputs/AgeRange";
import { opportunityPrivacyOptions } from "../../data/Constants";
import {
  closeRoleModal,
  openRoleModal,
  setVolunteerOpportunityId,
} from "../../store/roleModalSlice";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";

// Define the form values interface
interface VolunteerFormValues {
  license_image_removed: boolean;
  title: string;
  dueDate: string;
  startDate: string;
  endDate: string;
  participantsNeeded: string;
  age: [number | null, number | null];
  startTime: string;
  endTime: string;
  volunteerHoursPerDay: string;
  gender: string;
  location: string;
  link: string;
  isRelief?: boolean;
  isKuwaitis?: boolean;
  isUrgent?: boolean;
  isSupportsDisabled?: boolean;
  isPrivate?: string;
  description: string;
  _interests: string[];
  opportunity_images: File[];
  license_image?: File | string;
  latitude: string;
  longitude: string;
  sponsors: { sponsorId: string; position: number }[];
  nationality: string;
}

interface VolunteerFormProps {
  autoSetTimeOnClick?: boolean; // Optional prop to auto-set time fields to 12:00
}

const VolunteerForm = ({ autoSetTimeOnClick = true }: VolunteerFormProps) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const formOpportunityId = useSelector(
    (state: RootState) => state.roleModal.opportunityId
  );
  const roleModalState = useSelector(
    (state: RootState) => state.roleModal.roleModalState
  );
  const isVolunteer = user?.user_type === "volunteer";
  const authToken = user?.auth_token;

  // Check if license is required for the logged-in user
  const { data: licenseRequirementData } = useCheckLicenseRequirementQuery(
    undefined,
    {
      skip: !authToken,
    }
  );
  const isLicenseRequired = licenseRequirementData?.data?.license_required ?? true;

  const location = useLocation();
  const { id, isRepublish } = location.state || {};
  const [showMismatchModal, setShowMismatchModal] = useState(false);
  const [showUpdateConfirmModal, setShowUpdateConfirmModal] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);
  const [roleModalRef, setRoleModalRef] = useState<{
    checkParticipantsMismatch: () => boolean;
  } | null>(null);

  // Reset the form when language changes
  const [formKey, setFormKey] = useState(0);
  const [showOpportunitySection] = useState(!isVolunteer);

  // Increment formKey to force Formik to completely remount when language changes
  useEffect(() => {
    setFormKey((prevKey) => prevKey + 1);
  }, [selectedLanguage]);

  // Get opportunity data from API
  const {
    data: apiResponse,
    isLoading,
    refetch,
  } = useGetOpportunityByIdQuery(
    { id },
    {
      skip: !id,
    }
  );

  const opportunityData = apiResponse?.data;

  // Also trigger a formKey update when id changes or opportunity data is fetched
  useEffect(() => {
    if (opportunityData) {
      // Increment formKey to refresh the form with new data
      setFormKey((prevKey) => prevKey + 1);
    }
  }, [id, opportunityData]);

  // Force refetch when component mounts with an id
  useEffect(() => {
    if (id) {
      refetch();
    }
  }, [id, refetch]);

  const [selectedCheckBoxes, setSelectedCheckBoxes] = useState<string[]>([]);
  const [sponsorList, setSponsorList] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [preLoadedSponsors, setPreLoadedSponsors] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [sponsorIdsToFetch, setSponsorIdsToFetch] = useState<number[]>([]);
  const [open, setOpen] = useState(roleModalState);
  const [currentPage, setCurrentPage] = useState(1);
  const [passInfo, { isLoading: submitLoading }] =
    useCreateVolunteerOppurtunityMutation();
  const [updateOpportunity, { isLoading: updateLoading }] =
    useUpdateVolunteerOpportunityMutation();
  const [opportunityId, setOpportunityId] = useState<string | null>(
    formOpportunityId
  );
  const [modifiedOpportunityImages, setModifiedOpportunityImages] = useState<
    Array<{ id: number; image: string }>
  >([]);
  const [modifiedLicenseImage, setModifiedLicenseImage] = useState<
    Array<{ id: number; image: string }>
  >([]);
  const [existingImageIds, setExistingImageIds] = useState<number[]>([]);

  useEffect(() => {
    if (formOpportunityId != null) {
      setOpportunityId(formOpportunityId);
    }
  }, [formOpportunityId]);

  useEffect(() => {
    setOpen(roleModalState);
  }, [roleModalState]);

  // Update modifiedOpportunityImages and modifiedLicenseImage when opportunityData changes
  useEffect(() => {
    if (opportunityData) {
      const oppImages =
        opportunityData.opportunity_images
          ?.filter((img: any) => img.is_after_completed === false) // Filter images where is_after_completed is false
          .map((img: any) => ({
            id: img.id,
            image: img.image,
          })) || [];

      setModifiedOpportunityImages(oppImages);

      setModifiedLicenseImage(
        opportunityData.license_image
          ? [{ id: 0, image: opportunityData.license_image }]
          : []
      );

      // Set checkbox states based on opportunity data
      setSelectedCheckBoxes([
        ...(opportunityData.is_relief ? ["relief"] : []),
        ...(opportunityData.is_kuwaitis ? ["interview"] : []),
        ...(opportunityData.is_urgent ? ["urgent"] : []),
        ...(opportunityData.is_supports_disabled ? ["disabled"] : []),
      ]);

      // Set existing image IDs
      setExistingImageIds(
        opportunityData.opportunity_images
          .filter((img: any) => img.is_after_completed === false)
          .map((img: any) => img.id)
      );

      // Handle pre-selected sponsors from opportunity detail API
      if (opportunityData.opportunity_sponsor_images?.length > 0) {
        const sponsorData = opportunityData.opportunity_sponsor_images.map(
          (item: any) => item.organization
        );

        // Check if backend returns nested objects (Solution 1) or just IDs (Solution 2)
        const hasNestedObjects = 
          sponsorData.length > 0 && 
          typeof sponsorData[0] === 'object' && 
          sponsorData[0] !== null &&
          'full_name' in sponsorData[0];

        if (hasNestedObjects) {
          // Solution 1: Backend returns full organization objects
          const sponsors = sponsorData.map((org: any) => ({
            id: String(org.id),
            full_name: org.full_name || org.company_name || '',
          }));
          setPreLoadedSponsors(sponsors);
          // Also immediately add to sponsorList to ensure they're available for SelectInput
          setSponsorList((prev) => {
            const newSponsors = sponsors.filter(
              (sponsor: { id: string; full_name: string }) => 
                !prev.some((existing) => existing.id === sponsor.id)
            );
            return [...newSponsors, ...prev];
          });
        } else {
          // Solution 2: Backend returns only IDs - we need to fetch them
          const ids = sponsorData.filter((id: any) => id != null);
          setSponsorIdsToFetch(ids);
        }
      }
    }
  }, [opportunityData]);

  const { data: tagsData, isLoading: tagsLoading } = useGetDropdownChoicesQuery(
    "volunteer_opportunity_interest",
    {
      skip: !selectedLanguage,
    }
  );

  const tagOptions =
    tagsData?.data?.map((item: ChoiceItem) => ({
      id: item.id,
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
    })) || [];

  const handleCheckboxChange = (value: string, checked: boolean) => {
    setSelectedCheckBoxes((prev) =>
      checked ? [...prev, value] : prev.filter((item) => item !== value)
    );
  };

  const handleMenuScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !sponsorsLoading &&
      sponsorsData?.meta?.pagination?.page <
      sponsorsData?.meta?.pagination?.total_pages
    ) {
      setCurrentPage((prev) => prev + 1); // Fetch next page only if there are more pages
    }
  };

  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("opportunity_gender", {
      skip: !selectedLanguage,
    });

  /**
   * SPONSOR DROPDOWN IMPLEMENTATION
   * 
   * This implementation supports TWO backend approaches:
   * 
   * SOLUTION 1 (Recommended): Nested Organization Objects
   * The detail API returns full organization details:
   *   "opportunity_sponsor_images": [
   *     { 
   *       "id": 172, 
   *       "organization": { "id": 3, "full_name": "Organization Name" },
   *       "position": 1 
   *     }
   *   ]
   * Benefits: Single API call, best performance, REST best practice
   * 
   * SOLUTION 2: ID-based Filtering
   * Add `ids` parameter to list-organizations API:
   *   GET /api/list-organizations/?ids=3,5,7
   * Benefits: Works with existing structure, flexible querying
   * 
   * The code automatically detects which approach the backend uses and adapts.
   */
  const { data: sponsorsData, isLoading: sponsorsLoading, isFetching: sponsorsFetching } =
    useGetAllOrganizationsQuery(
      {
        name: "",
        page: currentPage,
        limit: 10, // Increased from 5 to show more options initially
      },
      {
        skip: !authToken,
      }
    );

  // Fetch pre-selected sponsors by IDs (only if backend hasn't provided full objects)
  // This query will be skipped if Solution 1 is implemented
  const { data: sponsorsByIdsData } = useGetAllOrganizationsQuery(
    {
      ids: sponsorIdsToFetch.join(','),
      page: 1,
      limit: 100,
    },
    {
      skip: !authToken || sponsorIdsToFetch.length === 0,
    }
  );

  // Initialize sponsorList with pre-loaded sponsors (Solution 1: from nested objects)
  useEffect(() => {
    if (preLoadedSponsors.length > 0) {
      setSponsorList((prev) => {
        const newSponsors = preLoadedSponsors.filter(
          (preLoaded) => !prev.some((existing) => existing.id === preLoaded.id)
        );
        return [...newSponsors, ...prev];
      });
    }
  }, [preLoadedSponsors]);

  // Load sponsors fetched by IDs (Solution 2: separate API call)
  useEffect(() => {
    if (sponsorsByIdsData?.data) {
      setSponsorList((prev) => {
        const fetchedSponsors = sponsorsByIdsData.data.map(
          (s: { id: number; full_name: string }) => ({
            id: String(s.id),
            full_name: s.full_name,
          })
        );
        const newSponsors = fetchedSponsors.filter(
          (fetched: { id: string }) =>
            !prev.some((existing) => existing.id === fetched.id)
        );
        return [...newSponsors, ...prev];
      });
    }
  }, [sponsorsByIdsData]);

  // Load paginated sponsors from search/scroll
  // Accumulates sponsors into sponsorList, avoiding duplicates
  useEffect(() => {
    if (sponsorsData?.data) {
      setSponsorList((prev) => {
        const newSponsors = sponsorsData.data.filter(
          (newSponsor: { id: number; full_name: string }) =>
            !prev.some((existing) => existing.id === String(newSponsor.id))
        );
        return [
          ...prev,
          ...newSponsors.map((s: { id: number; full_name: string }) => ({
            id: String(s.id),
            full_name: s.full_name,
          })),
        ];
      });
    }
  }, [sponsorsData]);



  // Combine pre-loaded sponsors with paginated sponsors for dropdown options
  // This ensures selected sponsors are always visible in edit/repost mode
  const sponsorOptions = React.useMemo(() => {
    // Create a Map to avoid duplicates, prioritizing existing entries
    const sponsorMap = new Map<string, { label: string; value: string }>();
    
    // First add pre-loaded sponsors (from edit/repost mode)
    preLoadedSponsors.forEach(sponsor => {
      sponsorMap.set(sponsor.id, {
        label: sponsor.full_name,
        value: sponsor.id,
      });
    });
    
    // Then add sponsors from the paginated list
    sponsorList.forEach(sponsor => {
      if (!sponsorMap.has(sponsor.id)) {
        sponsorMap.set(sponsor.id, {
          label: sponsor.full_name,
          value: sponsor.id,
        });
      }
    });
    
    return Array.from(sponsorMap.values());
  }, [preLoadedSponsors, sponsorList]);

  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const initialValues: VolunteerFormValues = {
    title: opportunityData?.[`title_${selectedLanguage}`] || "",
    dueDate: opportunityData?.due_date || "",
    startDate: opportunityData?.start_date || "",
    endDate: opportunityData?.end_date || "",
    participantsNeeded: opportunityData?.participants_needed?.toString() || "",
    age: [
      opportunityData?.from_age ? Number(opportunityData.from_age) : null,
      opportunityData?.to_age ? Number(opportunityData.to_age) : null,
    ],
    startTime:
      opportunityData?.start_time?.split(":")?.slice(0, 2).join(":") || "",
    endTime: opportunityData?.end_time?.split(":")?.slice(0, 2).join(":") || "",
    volunteerHoursPerDay:
      opportunityData?.volunteer_hours_per_day?.toString() || "",
    gender: opportunityData?.gender_display?.id || "",
    location:
      opportunityData?.[
      selectedLanguage === "ar" ? "location_ar" : "location_en"
      ] || "",
    link: opportunityData?.link || "",
    description: opportunityData?.[`description_${selectedLanguage}`] || "",
    _interests:
      opportunityData?.interest_display?.map(
        (interest: { id: string }) => interest.id
      ) || [],

    opportunity_images: [],
    license_image: "",
    isPrivate: id
      ? opportunityData?.is_public === false
        ? "private"
        : "public"
      : "",
    latitude: opportunityData?.latitude?.toString() || "",
    longitude: opportunityData?.longitude?.toString() || "",
    sponsors: opportunityData?.opportunity_sponsor_images.length
      ? opportunityData?.opportunity_sponsor_images.map(
        (sponsor: any, index: number) => ({
          sponsorId: typeof sponsor.organization === 'object' && sponsor.organization !== null
            ? String(sponsor.organization.id)
            : String(sponsor.organization ?? ""),
          position: index + 1,
        })
      )
      : [{ sponsorId: "", position: 1 }],
    license_image_removed: false,
    nationality:
      opportunityData?.opportunity_nationality == "kuwaitis"
        ? "kuwaitis"
        : "all",
  };

  const validationSchema = Yup.object({
    title: YupStringMaxLength(100).concat(YupRequiredString),
    dueDate: Yup.string()
      .concat(YupRequiredString)
      .test(
        "due-date-in-future",
        i18n.t("COMMON.DATE_MUST_BE_FUTURE"),
        function (value) {
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Set to beginning of today
          return !value || new Date(value) >= today;
        }
      )
      .test(
        "due-date-before-start-date",
        i18n.t("COMMON.DUE_DATE_BEFORE_START"),
        function (value) {
          const startDate = this.parent.startDate;
          return !value || !startDate || new Date(value) < new Date(startDate);
        }
      ),
    startDate: Yup.string()
      .concat(YupRequiredString)
      .test(
        "start-date-in-future",
        i18n.t("COMMON.DATE_MUST_BE_FUTURE"),
        function (value) {
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Set to beginning of today
          return !value || new Date(value) >= today;
        }
      ),
    endDate: Yup.string()
      .concat(YupRequiredString)
      .test(
        "end-date-in-future",
        i18n.t("COMMON.DATE_MUST_BE_FUTURE"),
        function (value) {
          const today = new Date();
          today.setHours(0, 0, 0, 0); // Set to beginning of today
          return !value || new Date(value) >= today;
        }
      )
      .test(
        "end-date-after-start-date",
        i18n.t("COMMON.END_DATE_AFTER_START"),
        function (value) {
          const startDate = this.parent.startDate;
          if (!startDate || !value) return true;

          // Normalize dates by creating new Date objects with only year, month, day
          // This removes any time component differences
          const normalizeDate = (dateStr: string) => {
            const date = new Date(dateStr);
            return new Date(
              date.getFullYear(),
              date.getMonth(),
              date.getDate()
            );
          };

          const normalizedStartDate = normalizeDate(startDate);
          const normalizedEndDate = normalizeDate(value);

          // Allow equal dates (same day) or end date after start date
          return normalizedEndDate >= normalizedStartDate;
        }
      ),
    participantsNeeded: YupNumberOnly,
    age: Yup.array()
      .of(Yup.number().nullable())
      .test(
        "start-age-required",
        i18n.t("COMMON.REQUIRED.FIELD"),
        function (value) {
          return Array.isArray(value) && value.length > 0 && value[0] !== null;
        }
      )
      .test(
        "valid-age-range",
        "End age must be greater than or equal to start age",
        function (value) {
          // Skip validation if not an array or not enough elements
          if (!Array.isArray(value) || value.length < 2) return true;

          // Use number | null type casting to avoid TypeScript errors
          const ageArray = value as Array<number | null>;
          const start = ageArray[0];
          const end = ageArray[1];

          // If end is null, that's valid
          if (end === null) return true;

          // If both are numbers, start must be <= end
          if (start !== null && end !== null) {
            return start <= end;
          }

          return true;
        }
      ),
    startTime: Yup.string().concat(YupRequiredString),
    endTime: Yup.string()
      .concat(YupRequiredString)
      .test(
        "end-time-after-start-time",
        i18n.t("COMMON.END_TIME_AFTER_START"),
        function (value) {
          const startTime = this.parent.startTime;
          if (!startTime || !value) return true;

          const [startHour, startMinute] = startTime.split(":").map(Number);
          const [endHour, endMinute] = value.split(":").map(Number);

          const start = startHour * 60 + startMinute;
          const end = endHour * 60 + endMinute;

          return end > start;
        }
      ),
    gender: Yup.string().concat(YupRequiredString),
    location: YupRequiredString.test(
      "has-coordinates",
      t("COMMON.INVALID_ADDRESS"),
      function (value) {
        const { latitude, longitude } = this.parent;
        return (!!value && latitude !== undefined) || longitude !== undefined;
      }
    ),
    link: YupWhatsAppLink.concat(YupRequiredString),
    description: Yup.string()
      .concat(YupRequiredString)
      .test(
        "is-not-empty-html",
        i18n.t("COMMON.REQUIRED.FIELD"),
        function (value) {
          // Check if value is null, undefined, or empty string
          if (!value) return false;

          // Remove all HTML tags and check if any content remains
          const textContent = value
            .replace(/<[^>]*>/g, "") // Remove all HTML tags
            .replace(/&nbsp;/g, " ") // Replace &nbsp; with a space
            .trim();

          // Return true only if there's actual text content
          return textContent.length > 0;
        }
      ),
    _interests: Yup.array()
      .of(Yup.string())
      .min(1, i18n.t("COMMON.REQUIRED.FIELD")),
    opportunity_images: Yup.mixed().test(
      "has-files",
      i18n.t("COMMON.REQUIRED.FIELD"),
      function (value) {
        return (
          (Array.isArray(value) && value.length > 0) ||
          modifiedOpportunityImages.length > 0
        );
      }
    ),
    license_image: Yup.mixed().test(
      "license-image-required",
      i18n.t("COMMON.REQUIRED.FIELD"),
      function (value) {
        // If license is not required, skip validation
        if (!isLicenseRequired) {
          return true;
        }

        // In edit mode, check if there's an existing license image
        if (id && this.parent.license_image_removed == false) {
          if (modifiedLicenseImage.length > 0) {
            return true;
          } else {
            return value instanceof File && value.size > 0;
          }
        } else if (id && this.parent.license_image_removed == true) {
          return value instanceof File && value.size > 0;
        }

        // Otherwise, require a file
        return value instanceof File && value.size > 0;
      }
    ),
  });

  const handleSubmit = async (
    values: VolunteerFormValues,
    { resetForm }: FormikHelpers<VolunteerFormValues>
  ) => {
    try {
      const checkboxValues = {
        is_relief: selectedCheckBoxes.includes("relief"),
        is_kuwaitis: selectedCheckBoxes.includes("interview"),
        is_urgent: selectedCheckBoxes.includes("urgent"),
        is_supports_disabled: selectedCheckBoxes.includes("disabled"),
      };

      const formData = new FormData();

      // Basic fields
      formData.append(`title_${selectedLanguage}`, values.title);
      formData.append(`description_${selectedLanguage}`, values.description);
      formData.append("due_date", values.dueDate);
      formData.append("start_date", formatDateToYYYYMMDD(values.startDate));
      formData.append("end_date", formatDateToYYYYMMDD(values.endDate));
      formData.append("participants_needed", values.participantsNeeded);
      formData.append(
        "from_age",
        values.age[0] !== null ? values.age[0].toString() : ""
      );
      formData.append(
        "to_age",
        values.age[1] !== null ? values.age[1].toString() : ""
      );
      formData.append("start_time", values.startTime);
      formData.append("end_time", values.endTime);
      formData.append("latitude", values.latitude);
      formData.append("longitude", values.longitude);
      formData.append("link", values.link);
      formData.append("primary_language", selectedLanguage);
      formData.append("volunteer_hours_per_day", values.volunteerHoursPerDay);
      formData.append("gender", values.gender);
      if (showOpportunitySection) {
        formData.append("is_public", String(values.isPrivate === "public"));
      } else {
        formData.append("is_public", "true");
      }
      formData.append(
        "opportunity_nationality",
        values.nationality === "all" ? "all" : "kuwaitis"
      );
      formData.append("location", values.location);

      // Add checkbox values
      Object.entries(checkboxValues).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      // Add interests
      values._interests.forEach((interest) => {
        formData.append("_interests", interest);
      });

      if (isRepublish && !(values.license_image instanceof File)) {
        formData.append("opportunity_id", id);
      }

      if (id) {
        // Only send existing_image_ids for images with is_after_completed === false
        if (existingImageIds.length > 0) {
          existingImageIds.forEach((id) => {
            formData.append("existing_image_ids", id.toString());
          });
        }
      }

      // Add new images
      values.opportunity_images.forEach((file, index) => {
        if (file instanceof File) {
          formData.append(`new_opportunity_images_${index}`, file);
          formData.append(
            `new_opportunity_images_is_after_completed_${index}`,
            "false"
          );
        }
      });

      // Handle license image
      if (
        values.license_image instanceof File &&
        values.license_image.size > 0
      ) {
        // Case 1: User has added a new license image
        formData.append("license_image", values.license_image);
      } else if (id && !isRepublish) {
        // For update cases only
        if (values.license_image_removed) {
          // Case 2: User has removed the existing license image
          formData.append("license_image_removed", "true"); // Send signal to remove the image
        }
        // Case 3: No changes to license image - don't send anything
      }

      // Handle sponsors
      values.sponsors.forEach((sponsor, index) => {
        const idKey = index + 1;
        if (sponsor.sponsorId) {
          formData.append(
            `opportunity_sponsor_images_organization_${idKey}`,
            sponsor.sponsorId
          );
          formData.append(
            `opportunity_sponsor_images_position_${idKey}`,
            String(idKey)
          );
        }
      });
      if (id && !isRepublish) {
        // Show confirmation modal for update
        setPendingFormData(formData);
        setShowUpdateConfirmModal(true);
      } else {
        // Create new opportunity
        const response = await passInfo(formData).unwrap();
        const responseOpportunityId = response?.data?.id;
        if (responseOpportunityId !== null) {
          await dispatch(setVolunteerOpportunityId(responseOpportunityId));
        }
        if (responseOpportunityId) {
          toast.success(t("COMMON.TOAST.CREATE_OPPORTUNITY_SUCCESS"));
          dispatch(openRoleModal());
        }
      }

      resetForm();
      setSelectedCheckBoxes([]);
    } catch (err: any) {
      if (err?.data?.errors) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED");
          toast.error(errorMessage);
        });
      } else {
        toast.error(t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED"));
      }
    }
  };

  const handleUpdateConfirm = async () => {
    if (!pendingFormData || !id) return;

    try {
      await updateOpportunity({ id, formData: pendingFormData }).unwrap();
      toast.success(t("COMMON.TOAST.UPDATE_OPPORTUNITY_SUCCESS"));
      navigate(`/volunteer-event-detail/${id}`);
      setPendingFormData(null);
      return Promise.resolve();
    } catch (err: any) {
      if (err?.data?.errors) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.UPDATE_OPPORTUNITY_FAILED");
          toast.error(errorMessage);
        });
      } else {
        toast.error(t("COMMON.TOAST.UPDATE_OPPORTUNITY_FAILED"));
      }
      return Promise.reject(err);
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
      if (fieldName === "opportunity_images") {
        // Get the ID of the image being removed
        const removedImageId = modifiedOpportunityImages[index].id;

        // Remove the existing file from modifiedOpportunityImages
        setModifiedOpportunityImages((prev) =>
          prev.filter((_, i) => i !== index)
        );

        // Also update existingImageIds to remove this ID
        setExistingImageIds((prev) =>
          prev.filter((id) => id !== removedImageId)
        );

        // Keep only the newly uploaded files in the Formik field value (no URLs)
        const currentFiles = Array.isArray(values[fieldName])
          ? values[fieldName]
          : [];
        setFieldValue(
          fieldName,
          currentFiles.filter((file: any) => file instanceof File)
        );
      } else if (fieldName === "license_image") {
        // Clear the license image state
        setModifiedLicenseImage([]);
        // Set form value to null
        setFieldValue("license_image", "");
        // Set the removed flag to true to tell backend to remove it
        setFieldValue("license_image_removed", true);
      }
    } else {
      // Handle removing newly uploaded file
      if (fieldName === "license_image") {
        setFieldValue("license_image", "");
      } else if (fieldName === "opportunity_images") {
        const currentFiles = Array.isArray(values[fieldName])
          ? [...values[fieldName]]
          : [];
        currentFiles.splice(index, 1);
        setFieldValue(fieldName, currentFiles);
      }
    }
  };

  if (isLoading) {
    return <Loader />;
  }

  // Function to scroll to the first error field
  const scrollToError = (errors: any) => {
    if (!errors) return;

    // Get names of error fields
    const errorFields = Object.keys(errors);
    if (errorFields.length === 0) return;

    // Special field selectors for fields that might not follow standard name attributes
    const specialFieldSelectors: { [key: string]: string } = {
      description: ".descritpionitm", // For rich text editor
      _interests: ".TagsCheckbox", // For tags checkboxes
      opportunity_images: ".uploaddocfiles", // For file uploads
      license_image: "input[type=file]", // For file uploads
    };

    // Try to find the first error element in the DOM
    for (const fieldName of errorFields) {
      // Try with name attribute first
      let element = document.querySelector(`[name="${fieldName}"]`);

      // If not found with name, try with special selector
      if (!element && specialFieldSelectors[fieldName]) {
        element = document.querySelector(specialFieldSelectors[fieldName]);
      }

      // If still not found, try with id
      if (!element) {
        element = document.getElementById(fieldName);
      }

      if (element) {
        // Only scroll to the element without trying to focus it
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
    }

    // If no specific element found, scroll to top of form
    const form = document.querySelector("form");
    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleRoleModalClose = () => {
    if (roleModalRef?.checkParticipantsMismatch()) {
      setShowMismatchModal(true);
      return;
    }
    dispatch(closeRoleModal());
    navigate(`/posting-thankyou`);
  };

  return (
    <GoogleMapsProvider>
      <>
        <Modal
          open={open}
          onClose={handleRoleModalClose}
          title={t("COMMON.ROLE")}
          size="md"
        >
          <VolunteerRoleModal
            opportunityId={opportunityId ?? "0"}
            setMismatchChecker={(ref) => setRoleModalRef(ref)}
            showMismatchModal={showMismatchModal}
            setShowMismatchModal={setShowMismatchModal}
            onclose={() => {
              dispatch(closeRoleModal());
              navigate(`/posting-thankyou`);
            }}
          />
        </Modal>

      <Modal
        open={showUpdateConfirmModal}
        onClose={() => setShowUpdateConfirmModal(false)}
        title={t("COMMON.UPDATE_OPPORTUNITY")}
        size="sm"
      >
        <UpdateOpportunityConfirmModal
          setOpenModal={() => setShowUpdateConfirmModal(false)}
          onConfirm={handleUpdateConfirm}
          opportunityTitle={
            opportunityData && {
              title_en: opportunityData.title_en,
              title_ar: opportunityData.title_ar,
            }
          }
        />
      </Modal>

      <div className="border-t border-[#000]">
        <div className="2xl:w-[1025px] lg:w-[900px] md:w-[96%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] mx-auto">
          <h2 className="">
            <Title text={t("COMMON.VOLUNTEER_FORM")} variant="default" />
          </h2>
          <Formik
            key={formKey}
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            enableReinitialize
            validateOnMount={false}
            validateOnBlur={true}
            validateOnChange={true}
          >
            {({
              setFieldValue,
              values,
              setFieldTouched,
              errors,
              touched,
              isSubmitting,
              submitForm,
              validateForm,
              setTouched,
            }) => {
              // Update location based on selected language whenever language changes
              useEffect(() => {
                if (opportunityData && id) {
                  const locationValue =
                    opportunityData[
                    selectedLanguage === "ar" ? "location_ar" : "location_en"
                    ];
                  if (locationValue) {
                    setFieldValue("location", locationValue);
                    // Preserve the latitude and longitude from opportunityData
                    if (opportunityData.latitude) {
                      setFieldValue("latitude", opportunityData.latitude.toString());
                    }
                    if (opportunityData.longitude) {
                      setFieldValue("longitude", opportunityData.longitude.toString());
                    }
                  }
                }
              }, [opportunityData, selectedLanguage, setFieldValue, id]); // Function to handle submission and trigger validation
              // When editing, if we only have coordinates (no stored location text),
              // reverse-geocode them into a human-readable address so the field is not empty.
              useEffect(() => {
                const getAddress = async () => {
                  if (
                    opportunityData?.latitude &&
                    opportunityData?.longitude &&
                    !opportunityData?.location_en &&
                    !opportunityData?.location_ar
                  ) {
                    const result = await fetchAddress(
                      Number(opportunityData.latitude),
                      Number(opportunityData.longitude),
                      selectedLanguage
                    );
                    // Only set the value if the form does not already have a location,
                    // to avoid overwriting anything the user has typed.
                    if (!values.location) {
                      setFieldValue("location", result);
                    }
                  }
                };

                if (id) {
                  void getAddress();
                }
              }, [id, opportunityData?.latitude, opportunityData?.longitude, selectedLanguage, setFieldValue]);
              const handleFormSubmit = async () => {
                // Get all field names from the form values
                const fieldNames = Object.keys(values);

                // Create a touched state object with all fields marked as touched
                const touchedFields = fieldNames.reduce((acc, field) => {
                  acc[field] = true;
                  return acc;
                }, {} as Record<string, boolean>);

                // Mark all fields as touched to trigger validation
                setTouched(touchedFields);

                // Force validation immediately
                await validateForm().then((errors) => {
                  // If there are validation errors, scroll to the first one
                  if (Object.keys(errors).length > 0) {
                    scrollToError(errors);
                    return;
                  }

                  // If no errors, submit the form
                  submitForm();
                });
              };

              // Create an effect that runs when values change to clear validation errors
              useEffect(() => {
                // For each field that has been touched and has a value, clear its validation error
                const touchedFields = Object.keys(touched).filter(
                  (fieldName) =>
                    touched[fieldName as keyof typeof touched] &&
                    !!values[fieldName as keyof typeof values]
                );

                if (touchedFields.length > 0) {
                  validateForm();
                }
              }, [values, touched, validateForm]);

              // Calculate hours based on time values
              useEffect(() => {
                const hours = calculateHoursDifference(
                  values.startTime,
                  values.endTime
                );
                setFieldValue("volunteerHoursPerDay", hours);
              }, [values.startTime, values.endTime, setFieldValue]);
              return (
                <Form className="selectfiled">
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                    <Input
                      name="title"
                      label={t("COMMON.ENTER_TITLE")}
                      type="text"
                      onFocus={() => setFieldTouched("title", true)}
                    />

                    <div className="flex w-full xss:flex-col gap-6 xss:gap-0">
                      {/* <Input
                        name="organizationName"
                        label={t("COMMON.VOLUNTEER_OPPORTUNITY")}
                        type="text"
                        disabled
                        value={" "}
                      /> */}
                      {showOpportunitySection && (
                        <SelectInput
                          name="isPrivate"
                          label={t("COMMON.OPPORTUNITY.SHOULD.BE")}
                          options={opportunityPrivacyOptions.map((option) => ({
                            value: option.value,
                            label:
                              selectedLanguage === "ar"
                                ? option.name_ar
                                : option.name_en,
                          }))}
                          placeholder={t("COMMON.SELECT")}
                        />
                      )}
                      <DatePickerInput
                        name="dueDate"
                        label={t("COMMON.DUE_DATE")}
                        rmdpClassname="placeholder-primary-5"
                        minDate={new Date()}
                        showDueDate={true}
                      />
                    </div>
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col xss:pt-0 miniscreen:flex-col miniscreen:gap-0">
                    <DatePickerInput
                      name="startDate"
                      label={t("COMMON.START_DATE")}
                      rmdpClassname="placeholder-primary-5"
                      minDate={new Date()}
                    />
                    <DatePickerInput
                      name="endDate"
                      label={t("COMMON.END_DATE")}
                      rmdpClassname="placeholder-primary-5"
                      minDate={new Date()}
                    />
                    <Field name="startTime">
                      {({ field }: FieldProps<string, VolunteerFormValues>) => (
                        <TimepickerInput
                          label={t("COMMON.START_TIME")}
                          className="w-full"
                          autoSetTime={autoSetTimeOnClick}
                          {...field}
                        />
                      )}
                    </Field>
                    <Field name="endTime">
                      {({ field }: FieldProps<string, VolunteerFormValues>) => (
                        <TimepickerInput
                          label={t("COMMON.END_TIME")}
                          className="w-full"
                          autoSetTime={autoSetTimeOnClick}
                          {...field}
                        />
                      )}
                    </Field>
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col">
                    <AgeRange name="age" label={t("COMMON.AGE")} />

                    <Input
                      name="participantsNeeded"
                      label={t("COMMON.PARTICIPANTS_NEEDED")}
                      type="text"
                      onFocus={() =>
                        setFieldTouched("participantsNeeded", true)
                      }
                    />

                    {/* <Input
                      name="volunteerHoursPerDay"
                      label={t("COMMON.HOURS_PER_DAY")}
                      disabled
                      type="text"
                    /> */}
                    <SelectInput
                      name="gender"
                      label={t("COMMON.GENDER")}
                      options={genderOptions}
                      onChange={(selectedOption) =>
                        setFieldValue("gender", selectedOption?.value || "")
                      }
                      disabled={genderLoading}
                    />
                    <Input
                      name="link"
                      label={t("COMMON.WHATSAPP_LINK")}
                      className="w-full"
                      onFocus={() => setFieldTouched("link", true)}
                    />
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col">
                    <div className="w-full md:w-1/2">
                      <AutocompleteInput
                        name="location"
                        label={t("COMMON.LOCATION")}
                        value={values.location}
                        onChange={(val) => {
                          setFieldTouched("location", true);
                          setFieldValue("location", val);
                        }}
                        onLatChange={(lat) => setFieldValue("latitude", lat)}
                        onLngChange={(lng) => setFieldValue("longitude", lng)}
                        className="w-full"
                      />
                    </div>
                    <div className="w-full md:w-1/2"></div>
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col"></div>

                  {/* Show Checkboxes in a separate section with a class when flag is true */}
                  <div
                    className={`flex 2xl:gap-[143px] laptopitm:gap-[100px] lg:gap-[100px]  miniscreen:gap-[85px] miniscreen7:gap-[95px] miniscreen6:gap-[120px] msscreen1:gap-[140px] justify-center mobilescreen:gap-1 mobilescreen:flex-col mb-4 mobilescreen:mb-4 checkbox-container`} // Added class here
                  >
                    <CheckBox
                      id="interview"
                      label={t("COMMON.KUWAITIS.ONLY")}
                      checked={selectedCheckBoxes.includes("interview")}
                      onChange={(checked) =>
                        handleCheckboxChange("interview", checked)
                      }
                      className=""
                    />
                    <CheckBox
                      id="disabled"
                      label={t("COMMON.SUPPORTS_DISABLED")}
                      checked={selectedCheckBoxes.includes("disabled")}
                      onChange={(checked) =>
                        handleCheckboxChange("disabled", checked)
                      }
                      className=" "
                    />
                    <CheckBox
                      id="relief"
                      label={t("COMMON.RELIEF")}
                      checked={selectedCheckBoxes.includes("relief")}
                      onChange={(checked) =>
                        handleCheckboxChange("relief", checked)
                      }
                      className=""
                    />
                    <CheckBox
                      id="urgent"
                      label={t("COMMON.URGENT")}
                      checked={selectedCheckBoxes.includes("urgent")}
                      onChange={(checked) =>
                        handleCheckboxChange("urgent", checked)
                      }
                      className=""
                    />
                  </div>

                  <div className="descritpionitm">
                    <Field
                      name="description"
                      label={t("COMMON.DESCRIPTION")}
                      placeholder={t("COMMON.DESCRIPTION")}
                      component={RichTextEditor}
                    />
                  </div>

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
                  <FieldArray name="sponsors">
                    {({ push, remove }) => (
                      <div className="mb-4">
                        {values.sponsors.map((sponsor, index) => (
                          <div
                            key={index}
                            className="flex mobilescreen:flex-col gap-6 uploaddocfiles mb-4 items-center"
                          >
                            <SelectInput
                              key={sponsor.sponsorId}
                              className="w-full mb-0"
                              name={`sponsors[${index}].sponsorId`}
                              label={t("COMMON.SELECT_SPONSOR")}
                              options={sponsorOptions.filter(
                                (option) =>
                                  !values.sponsors.some(
                                    (s, i) =>
                                      i !== index &&
                                      s.sponsorId === option.value
                                  )
                              )}
                              onMenuScrollToBottom={handleMenuScroll}
                              disabled={sponsorsLoading}
                              isLoading={sponsorsLoading || sponsorsFetching}
                              isSearchable={false}
                              onChange={(selectedOption) =>
                                setFieldValue(
                                  `sponsors[${index}].sponsorId`,
                                  selectedOption?.value || ""
                                )
                              }
                            />
                            <div className="flex items-center gap-2">
                              {index === values.sponsors.length - 1 && (
                                <FaPlus
                                  size={20}
                                  onClick={() =>
                                    push({ sponsorId: "", sponsorImage: null })
                                  }
                                  className="text-primary-5 hover:text-primary-6 hover:cursor-pointer"
                                />
                              )}
                              {index > 0 && (
                                <FaMinus
                                  onClick={() => remove(index)}
                                  className="text-primary-5 hover:text-primary-6 hover:cursor-pointer"
                                  size={20}
                                />
                              )}
                            </div>
                          </div>
                        ))}
                        {touched.sponsors &&
                          typeof errors.sponsors === "string" && (
                            <div className="text-red-500 text-sm mt-2">
                              {errors.sponsors}
                            </div>
                          )}
                      </div>
                    )}
                  </FieldArray>

                  <div className="pb-4">
                    <UploadDocument
                      name="opportunity_images"
                      label={t("COMMON.UPLOAD_IMAGE")}
                      accept="image/jpeg, image/png"
                      // instructions={[t("COMMON.MAX_FILE_SIZE")]}
                      multiple={true}
                      singleFileArray={true}
                      setFieldValue={setFieldValue}
                      existingFiles={modifiedOpportunityImages.map((file) => ({
                        id: file.id,
                        image: file.image,
                      }))}
                      onRemove={(index, isExisting) =>
                        handleRemoveExistingFile(
                          index,
                          isExisting,
                          "opportunity_images",
                          setFieldValue,
                          values
                        )
                      }
                      // ENHANCED CROPPING PROPS
                      enableCropping={true}
                      cropAspectRatio={16 / 9} // Matching the banner image display ratio
                      cropShape="rect"
                      cropDisplayMode="opportunity"
                      // Fixed width based on common device widths - keeping this at 600px for usability
                      cropWidth={600}
                      // Height calculated exactly to match 16:9 aspect ratio
                      cropHeight={337.5} // Precisely 600 ÷ (16/9)
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>
                      ) => {
                        // Note: When cropping is enabled, this onChange won't be called
                        // The cropping flow handles the file processing instead
                        event.preventDefault();
                        const newFiles = event.target.files
                          ? Array.from(event.target.files)
                          : [];
                        const fileToAdd = newFiles.slice(0, 1);
                        setFieldValue("opportunity_images", fileToAdd);
                      }}
                    />
                  </div>
                  <div>
                    <UploadDocument
                      name="license_image"
                      label={
                        t("COMMON.UPLOAD_LICENSE_IMAGE")
                        // +
                        // " (" +
                        // t("COMMON.OPTIONAL") +
                        // ")"
                      }
                      multiple={false}
                      accept="image/jpeg, image/png"
                      setFieldValue={setFieldValue}
                      existingFiles={modifiedLicenseImage.map((file) => ({
                        id: file.id,
                        image: file.image,
                      }))}
                      onRemove={(index, isExisting) =>
                        handleRemoveExistingFile(
                          index,
                          isExisting,
                          "license_image",
                          setFieldValue,
                          values
                        )
                      }
                      // License image is uploaded without cropping
                      enableCropping={false} // Disable cropping for license images
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>
                      ) => {
                        event.preventDefault();
                        const file = event.target.files
                          ? event.target.files[0]
                          : null;
                        setFieldValue("license_image", file);
                        // If a new file is selected, reset the removed flag
                        if (file) {
                          setFieldValue("license_image_removed", false);
                        }
                      }}
                    />
                  </div>
                  <div className="flex justify-center 2xl:pt-[70px] laptopmain:2xl:pt-[40px] laptop:pt-[40px] pt-[40px]">
                    <Button
                      type="button"
                      variant="primary"
                      size="medium"
                      disabled={submitLoading || updateLoading || isSubmitting}
                      onClick={handleFormSubmit}
                    >
                      {/* if updating, reposting or publish then need to change the text */}
                      {id && !isRepublish
                        ? t("COMMON.SAVE")
                        : isRepublish
                          ? t("COMMON.REPOST")
                          : t("COMMON.PUBLISH")}
                    </Button>
                  </div>
                </Form>
              );
            }}
          </Formik>
        </div>
      </div>
      </>
    </GoogleMapsProvider>
  );
};

export default VolunteerForm;
