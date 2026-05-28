import React, { useEffect, useMemo, useState } from "react";
import { Formik, Form, Field, FieldArray, FormikHelpers } from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import Input from "../../components/Inputs/Input";
import Title from "../../components/Title";
import { Button } from "../../components/Inputs/Button";
import DatePickerInput from "../../components/Inputs/DateField";
import UploadDocument from "../../components/Inputs/UploadDocument";
import { Modal } from "../../components/Modal";
import CreateTiming from "./LearnServeEvent/Modal/CreateTiming";
import TimepickerInput from "../../components/Inputs/TimePicker";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import RichTextEditor from "../../components/Inputs/RichTextEditor";
import SelectInput from "../../components/Inputs/SelectInput";
import { FaMinus, FaPlus } from "react-icons/fa";
import Loader from "../../components/UI/Loader";
import UpdateLearnServeConfirmModal from "./Modal/UpdateLearnServeConfirmModal";
import {
  useCreateLearnServeOpportunityMutation,
  useUpdateLearnServeOpportunityMutation,
  useGetLearnServeOpportunityByIdQuery,
  useGetAllOrganizationsQuery,
  useGetDropdownChoicesQuery,
  useGetTimeSlotsQuery,
  useDeleteAllTimeSlotMutation,
  useCheckLicenseRequirementQuery,
} from "../../services/authService";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import { useLanguage } from "../../context/LanguageContext";
import {
  YupNumberOnly,
  YupRequiredString,
  YupFlexibleUrl,
} from "../../helpers/Schema";
import { formatDateToYYYYMMDD, fetchAddress } from "../../helpers/HelperFunctions";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import i18n from "../../utils/i18n";
import { RootState } from "../../store/store";
import { useDispatch, useSelector } from "react-redux";
import { TagsCheckbox } from "../../components/Inputs/TagsCheckbox";
import AgeRange from "../../components/Inputs/AgeRange";
import CheckBox from "../../components/Inputs/CheckBox";
import DisabledButtonWithTooltip from "../../components/Inputs/DisabledButtonWithTooltip";
import EventTimeSlotModal, {
  TimeSlot,
} from "../Events/Modal/EventTimeSlotModal";
import EventCreateTimingModal from "../Events/Modal/EventCreateTimingModal";
import { clearTimeSlots, setTimeSlots } from "../../store/timeSlotsSlice";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";
// import ForsaCertificate from "../../assets/opportunities/Forsa_certificate.svg";

// Keys for localStorage
const OPPORTUNITY_ID_KEY = "learnServe_opportunityId";
const OPPORTUNITY_DETAILS_KEY = "learnServe_opportunityDetails";

// Define the form values interface
interface LearnServeFormValues {
  license_image_removed: boolean;
  title: string;
  description: string;
  dueDate: string | Date;
  startDate: string;
  endDate: string;
  participantsNeeded: string;
  age: [number | null, number | null];
  startTime: string;
  endTime: string;
  learningType: string;
  learnServeFormat: string;
  certificateType: string;
  location: string;
  latitude: string;
  longitude: string;
  meetingLink: string;
  documents: File[];
  opportunity_images: File[];
  _interests: string[];
  opportunity_sponsor_images: File[];
  sponsors: { sponsorId: string; position: number }[];
  primary_language: string;
  license_image?: File | string;
  // nationality: string;
  gender: string;
  is_kuwaitis?: boolean;
}

interface LearnShareFormProps {
  autoSetTimeOnClick?: boolean; // Optional prop to auto-set time fields to 12:00
}

const LearnServeForm = ({ autoSetTimeOnClick = true }: LearnShareFormProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;

  // Check if license is required for the logged-in user
  const { data: licenseRequirementData } = useCheckLicenseRequirementQuery(
    undefined,
    {
      skip: !authToken,
    }
  );
  const isLicenseRequired = licenseRequirementData?.data?.license_required ?? true;

  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [opentime, setOpentime] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [disableSaveButton, setDisableSaveButon] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [initialTimeSlots, setInitialTimeSlots] = useState<TimeSlot[]>([]);
  const [showUpdateConfirmModal, setShowUpdateConfirmModal] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<{
    values: LearnServeFormValues;
    helpers: FormikHelpers<LearnServeFormValues>;
  } | null>(null);
  const [sponsorList, setSponsorList] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [preLoadedSponsors, setPreLoadedSponsors] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [sponsorIdsToFetch, setSponsorIdsToFetch] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    id,
    data: opportunityDataFromState,
    isRepublish,
  } = location.state || {};
  const timeSlots = useSelector(
    (state: RootState) => state.timeSlots.timeSlots
  );

  const areTimeSlotsUnchanged = useMemo(() => {
    if (initialTimeSlots.length !== timeSlots.length) return false;

    return initialTimeSlots.every((initialSlot, index) => {
      const currentSlot = timeSlots[index];
      return (
        initialSlot.id === currentSlot.id &&
        initialSlot.date === currentSlot.date &&
        initialSlot.start_time === currentSlot.start_time &&
        initialSlot.end_time === currentSlot.end_time &&
        initialSlot.participants_needed === currentSlot.participants_needed &&
        initialSlot.isSaved === currentSlot.isSaved
      );
    });
  }, [initialTimeSlots, timeSlots]);

  const [modifiedLicenseImage, setModifiedLicenseImage] = useState<
    Array<{ id: number; image: string }>
  >([]);

  // Track modified images state for edit mode
  const [modifiedOpportunityImages, setModifiedOpportunityImages] = useState<
    Array<{ id: number; image: string }>
  >([]);

  // Add state to track existing image IDs
  const [existingImageIds, setExistingImageIds] = useState<number[]>([]);

  // Fetch existing opportunity data if in edit mode and not passed through state
  const { data: apiResponse, isLoading: isLoadingOpportunity } =
    useGetLearnServeOpportunityByIdQuery(
      { id, passToken: true },
      { skip: !id || !!opportunityDataFromState }
    );

  // Use data from state if available, otherwise from API
  const opportunityData = opportunityDataFromState || apiResponse?.data;

  const [updateLearnServeOpportunity, { isLoading: updateLoading }] =
    useUpdateLearnServeOpportunityMutation();

  const { data: tagsData, isLoading: tagsLoading } = useGetDropdownChoicesQuery(
    "learnserve_opportunity_interest",
    {
      skip: !selectedLanguage,
    }
  );

  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("opportunity_gender", {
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

  // Initialize modified images when opportunity data is loaded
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

      // Also initialize existingImageIds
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

        // Check if backend returns nested objects or just IDs
        const hasNestedObjects = 
          sponsorData.length > 0 && 
          typeof sponsorData[0] === 'object' && 
          sponsorData[0] !== null &&
          'full_name' in sponsorData[0];

        if (hasNestedObjects) {
          // Backend returns full organization objects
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
          // Backend returns only IDs - we need to fetch them
          const ids = sponsorData.filter((id: any) => id != null);
          setSponsorIdsToFetch(ids);
        }
      }
    } else {
      // Clear images when republishing
      setModifiedOpportunityImages([]);
      setExistingImageIds([]);
    }
  }, [opportunityData]);

  // Initialize opportunityId from localStorage if available, or from id param if in edit mode
  const [opportunityId, setOpportunityId] = useState<number | null>(() => {
    // If we're in edit mode (id exists) but not republishing, use that as the opportunityId
    if (id && !isRepublish) {
      return Number(id);
    }
    // Otherwise use localStorage for new opportunity creation
    const savedId = localStorage.getItem(OPPORTUNITY_ID_KEY);
    return savedId ? Number(savedId) : null;
  });

  // Store opportunity details that are needed for the time slot creation
  const [opportunityDetails, setOpportunityDetails] = useState<{
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
  }>(() => {
    // If in edit mode and opportunityData is available, use that data
    if (id && opportunityData && !isRepublish) {
      return {
        startDate: opportunityData.start_date || "",
        endDate: opportunityData.end_date || "",
        startTime: opportunityData.start_time?.slice(0, 5) || "",
        endTime: opportunityData.end_time?.slice(0, 5) || "",
      };
    }
    // Otherwise use localStorage for new opportunity creation
    const savedDetails = localStorage.getItem(OPPORTUNITY_DETAILS_KEY);
    return savedDetails
      ? JSON.parse(savedDetails)
      : {
        startDate: "",
        endDate: "",
        startTime: "",
        endTime: "",
      };
  });

  // Save opportunityId to localStorage when it changes
  useEffect(() => {
    if (opportunityId) {
      localStorage.setItem(OPPORTUNITY_ID_KEY, opportunityId.toString());
    }
  }, [opportunityId]);

  // Update opportunity details when opportunity data changes in edit mode
  useEffect(() => {
    if (id && opportunityData && !isRepublish) {
      setOpportunityDetails({
        startDate: opportunityData.start_date || "",
        endDate: opportunityData.end_date || "",
        startTime: opportunityData.start_time?.slice(0, 5) || "",
        endTime: opportunityData.end_time?.slice(0, 5) || "",
      });
    }
  }, [id, opportunityData, isRepublish]);

  // Save opportunity details to localStorage when they change
  useEffect(() => {
    // Only save to localStorage when not in edit mode
    if (!id) {
      localStorage.setItem(
        OPPORTUNITY_DETAILS_KEY,
        JSON.stringify(opportunityDetails)
      );
    }
  }, [opportunityDetails, id]);

  // Clean up opportunityId when navigating away after creation
  useEffect(() => {
    // Check if we've completed the submission flow
    return () => {
      // This will run when the component unmounts
      if (window.location.pathname === "/posting-thankyou") {
        setOpportunityId(null);
        localStorage.removeItem(OPPORTUNITY_ID_KEY);
      }
    };
  }, []);

  // Reset the form when language changes
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    setFormKey((prevKey) => prevKey + 1);
    if (selectedLanguage) {
      initialValues.primary_language = selectedLanguage;
    }
  }, [selectedLanguage]);

  const [createLearnServeOpportunity, { isLoading: submitLoading }] =
    useCreateLearnServeOpportunityMutation();

  const [deleteTimeSlots] = useDeleteAllTimeSlotMutation();

  // Fetch dropdown options for "learning_type" and "learn_serve_format"
  const { data: learningTypeData, isLoading: learningTypeLoading } =
    useGetDropdownChoicesQuery("learning_type");
  const { data: learnServeFormatData, isLoading: learnServeFormatLoading } =
    useGetDropdownChoicesQuery("learn_serve_format");
  const { data: certificateTypeData, isLoading: certificateTypeLoading } =
    useGetDropdownChoicesQuery("learn_serve_certificate_type");

  // Fetch time slots for the current opportunity
  const { refetch: refetchTimeSlots } = useGetTimeSlotsQuery(
    { opportunity_id: opportunityId || 0 },
    { skip: !opportunityId }
  );

  const handleMenuScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !sponsorsLoading
    ) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const { data: sponsorsData, isLoading: sponsorsLoading, isFetching: sponsorsFetching } =
    useGetAllOrganizationsQuery(
      {
        name: "",
        page: currentPage,
        limit: 10,
      },
      {
        skip: !authToken,
      }
    );

  // Fetch pre-selected sponsors by IDs (only if backend hasn't provided full objects)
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

  // Initialize sponsorList with pre-loaded sponsors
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

  // Load sponsors fetched by IDs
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

  // Load paginated sponsors from scroll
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
  const sponsorOptions = React.useMemo(() => {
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
  const learningTypeOrder = [
    "Class/Workshop",
    "Course",
    "Consultation",
    "Internship"
  ];

  const learningTypeOptions =
    (learningTypeData?.data
      ?.filter((item: ChoiceItem) => {
        // Only show Internship option for organization users
        if (
          item.value_en === "Internship" &&
          user?.user_type !== "organization"
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a: ChoiceItem, b: ChoiceItem) =>
          learningTypeOrder.indexOf(a.value_en) - learningTypeOrder.indexOf(b.value_en)
      )
      .map((item: ChoiceItem) => ({
        label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
        value: item.id,
      })) || []);

  const learnServeFormatOptions =
    learnServeFormatData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const certificateTypeOptions =
    certificateTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: item.id,
    })) || [];

  const initialValues: LearnServeFormValues = {
    title: opportunityData?.[`title_${selectedLanguage}`] || "",
    description: opportunityData?.[`description_${selectedLanguage}`] || "",
    dueDate: opportunityData?.due_date || "",
    startDate: opportunityData?.start_date || "",
    endDate: opportunityData?.end_date || "",
    participantsNeeded: opportunityData?.participants_needed?.toString() || "",
    age: [
      opportunityData?.from_age ? Number(opportunityData.from_age) : null,
      opportunityData?.to_age ? Number(opportunityData.to_age) : null,
    ],
    startTime: opportunityData?.start_time?.slice(0, 5) || "",
    endTime: opportunityData?.end_time?.slice(0, 5) || "",
    learningType: opportunityData?.learning_type_display?.id || "",
    learnServeFormat: opportunityData?.format_display?.id || "",
    certificateType: opportunityData?.certificate_type_display?.id || "",
    location:
      opportunityData?.[
      selectedLanguage === "ar" ? "location_ar" : "location_en"
      ] || "",
    latitude: opportunityData?.latitude?.toString() || "",
    longitude: opportunityData?.longitude?.toString() || "",
    meetingLink: opportunityData?.link || "",
    gender: opportunityData?.gender_display?.id || "",
    is_kuwaitis: opportunityData?.is_kuwaitis === true ? true : false,
    documents: [],
    opportunity_images: [],
    license_image: '',
    opportunity_sponsor_images: opportunityData?.opportunity_sponsor_images
      ?.length
      ? opportunityData.opportunity_sponsor_images.map((sponsor: any) => ({
        sponsorId: sponsor.organization?.toString() || "",
        sponsorImage: [],
      }))
      : [{ sponsorId: "", sponsorImage: null }],
    _interests:
      opportunityData?.interest_display?.map(
        (interest: { id: string }) => interest.id
      ) || [],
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
    primary_language: selectedLanguage || "en",
  };

  const validationSchema = useMemo(() => Yup.object({
    title: YupRequiredString,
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
    startTime: Yup.string()
      .required("This field is required")
      .test(
        "start-time-valid",
        "Invalid time format",
        (value) => !!value && /^[0-2][0-9]:[0-5][0-9]$/.test(value)
      ),
    endTime: Yup.string()
      .required("This field is required")
      .test(
        "end-time-after-start-time",
        "End time must be after start time",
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
    learningType: YupRequiredString,
    learnServeFormat: YupRequiredString,
    certificateType: Yup.string().when("learningType", {
      is: (val: string) => {
        const internshipId = learningTypeOptions?.find(
          (opt: any) =>
            opt.label ===
            (selectedLanguage === "ar" ? "تدريب عملي" : "Internship")
        )?.value;
        return val === internshipId;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string(),
    }),
    location: Yup.string().when("learnServeFormat", ([learnServeFormat], schema) => {
      const inPersonId = learnServeFormatData?.data?.find(
        (item: ChoiceItem) => item.value_en === "IN PERSON"
      )?.id;
      if (learnServeFormat && inPersonId && String(learnServeFormat) === String(inPersonId)) {
        return schema.concat(YupRequiredString);
      }
      return schema;
    }),
    meetingLink: Yup.string().when("learnServeFormat", ([learnServeFormat], schema) => {
      const onlineId = learnServeFormatData?.data?.find(
        (item: ChoiceItem) => item.value_en === "ONLINE"
      )?.id;
      if (learnServeFormat && onlineId && String(learnServeFormat) === String(onlineId)) {
        return schema.concat(YupFlexibleUrl);
      }
      return schema;
    }),
    participantsNeeded: YupNumberOnly,
    gender: Yup.string().concat(YupRequiredString),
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
    _interests: Yup.array()
      .of(Yup.string())
      .min(1, "At least one tag is required"),
    license_image: Yup.mixed()
      .test(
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
              return true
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
  }), [learnServeFormatData, learningTypeOptions, selectedLanguage, isLicenseRequired, id, modifiedLicenseImage]);

  const proceedWithSubmission = async (
    values: LearnServeFormValues,
    helpers: FormikHelpers<LearnServeFormValues>,
    isUpdate: boolean
  ) => {
    try {
      const formData = new FormData();

      // Format dates properly
      const formatDate = (date: string | Date): string => {
        if (!date) return "";
        if (typeof date === "string") return date;
        return date.toISOString().split("T")[0];
      };

      const formattedStartDate = formatDateToYYYYMMDD(values.startDate);
      const formattedEndDate = formatDateToYYYYMMDD(values.endDate);
      const formattedStartTime = values.startTime + ":00";
      const formattedEndTime = values.endTime + ":00";

      formData.append(`title_${selectedLanguage}`, values.title);
      formData.append(`description_${selectedLanguage}`, values.description);
      formData.append("start_date", formattedStartDate);
      formData.append("end_date", formattedEndDate);
      formData.append("format", values.learnServeFormat);
      formData.append("participants_needed", values.participantsNeeded);
      formData.append(
        "from_age",
        values.age[0] !== null ? values.age[0].toString() : ""
      );
      formData.append(
        "to_age",
        values.age[1] !== null ? values.age[1].toString() : ""
      );
      formData.append("primary_language", values.primary_language);
      formData.append("start_time", formattedStartTime);
      formData.append("end_time", formattedEndTime);
      formData.append("is_kuwaitis", String(values.is_kuwaitis));
      formData.append("gender", values.gender);

      if (values.dueDate) {
        formData.append("due_date", formatDate(values.dueDate));
      }

      values._interests.forEach((interest) => {
        formData.append("_interests", interest);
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

      if (isRepublish && !(values.license_image instanceof File)) {
        formData.append("opportunity_id", id);
      }

      if (id) {
        if (existingImageIds.length > 0) {
          existingImageIds.forEach((id) => {
            formData.append("existing_image_ids", id.toString());
          });
        }
      }

      if (isUpdate) {
        // Handle existing images for update case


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
      } else {
        // For create case, just add all images
        values.opportunity_images.forEach((file, index) => {
          if (file instanceof File) {
            formData.append(`opportunity_images_${index}`, file);
            formData.append(
              `opportunity_images_is_after_completed_${index}`,
              "false"
            );
          }
        });
      }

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

      const onlineFormatId = learnServeFormatOptions.find(
        (opt: any) =>
          opt.label === (selectedLanguage === "ar" ? "عن بعد" : "ONLINE")
      )?.value;

      if (values.learnServeFormat === onlineFormatId) {
        formData.append("link", values.meetingLink || "");
      } else {
        formData.append("location", values.location || "");
        if (values.latitude) formData.append("latitude", values.latitude);
        if (values.longitude) formData.append("longitude", values.longitude);
      }

      if (values.certificateType) {
        formData.append("certificate_type", values.certificateType);
      }

      if (values.learningType) {
        formData.append("learning_type", values.learningType);
      }
      if (isUpdate && id && !isRepublish) {
        await updateLearnServeOpportunity({ id, formData }).unwrap();
        toast.success(t("COMMON.TOAST.UPDATE_OPPORTUNITY_SUCCESS"));
        navigate(`/learn-share-event-detail/${id}`);
      } else {
        const response = await createLearnServeOpportunity(formData).unwrap();
        if (response?.data?.id) {
          const newOpportunityId = response.data.id;
          setOpportunityId(newOpportunityId);
          toast.success(t("COMMON.TOAST.CREATE_OPPURTUNITY_SUCCESS"));

          const opportunityDetailsToSave = {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
            startTime: formattedStartTime,
            endTime: formattedEndTime,
          };
          setOpportunityDetails(opportunityDetailsToSave);

          helpers.resetForm();
          navigate(`/posting-thankyou`, {
            replace: true,
            state: { fromOpportunityCreation: true },
          });
        }
      }
    } catch (error: any) {
      if (error?.data?.errors && Object.keys(error.data.errors).length > 0) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED");
          toast.error(errorMessage);
        });
      } else if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error?.data?.[`message_${selectedLanguage}`] ||
          t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED")
        );
      } else {
        toast.error(
          isUpdate && !isRepublish
            ? t("COMMON.TOAST.UPDATE_OPPORTUNITY_FAILED")
            : t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED")
        );
      }
      throw error; // Re-throw to handle in caller
    }
  };

  const handleSubmit = async (
    values: LearnServeFormValues,
    helpers: FormikHelpers<LearnServeFormValues>
  ) => {
    try {
      // Proceed with submission for create, update, or republish
      // When isRepublish is true, we want to create a new opportunity regardless of id
      await proceedWithSubmission(values, helpers, !!id && !isRepublish);
    } catch (error) {
      // Errors are handled in proceedWithSubmission
    }
  };

  // Handle confirmation modal confirm action
  const handleConfirmDeleteTimeSlots = async () => {
    if (!pendingFormData || !id) return;

    try {
      // Delete time slots
      await deleteTimeSlots({ opportunity_id: id }).unwrap();
      toast.success(t("COMMON.TOAST.DELETE_TIMESLOTS_SUCCESS"));

      // Proceed with updating the opportunity
      const { values, helpers } = pendingFormData;
      await proceedWithSubmission(values, helpers, true);

      // Close the modal and clear pending data only on success
      setConfirmModalOpen(false);
      setPendingFormData(null);
    } catch (error: any) {
      console.error("Error in handleConfirmDeleteTimeSlots:", error);
      toast.error(
        error?.data?.[`message_${selectedLanguage}`] ||
        t("COMMON.TOAST.DELETE_TIMESLOTS_FAILED")
      );
      // Keep modal open to allow retry or cancel
    }
  };

  // Handle confirmation modal cancel or close
  const handleCancelDeleteTimeSlots = () => {
    setConfirmModalOpen(false);
    setPendingFormData(null);
  };

  // Handle update confirmation from the UpdateLearnServeConfirmModal
  const handleUpdateConfirm = async () => {
    if (!pendingFormData) return;

    try {
      const { values, helpers } = pendingFormData;
      await proceedWithSubmission(values, helpers, true);

      // Close the modal and reset state only on success
      setShowUpdateConfirmModal(false);
      setPendingFormData(null);
    } catch (error) {
      console.error("Error in handleUpdateConfirm:", error);
      // Error is handled in proceedWithSubmission
      // Keep modal open to allow retry or cancel
    }
  };

  const handleRemoveExistingFile = (
    index: number,
    isExisting: boolean,
    fieldName: string,
    setFieldValue: (field: string, value: any) => void,
    values: any
  ) => {
    if (isExisting) {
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
        setFieldValue("license_image", '');
        // Set the removed flag to true to tell backend to remove it
        setFieldValue("license_image_removed", true);
      }
    } else {
      if (fieldName === "license_image") {
        setFieldValue("license_image", '');
      }
      else if (fieldName === "opportunity_images") {
        const currentFiles = Array.isArray(values[fieldName])
          ? [...values[fieldName]]
          : [];
        currentFiles.splice(index, 1);
        setFieldValue(fieldName, currentFiles);
      }
    }
  };

  if (isLoadingOpportunity) {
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
      opportunity_images: "[name='opportunity_images']", // For file uploads
      age: "[name='age[0]']", // Age range field
      sponsors: ".sponsors", // Sponsors field array
      learnServeFormat: "[name='learnServeFormat']",
      learningType: "[name='learningType']",
      gender: "[name='gender']",
      license_image: "input[type=file]",
    };

    // Try to find the first error element in the DOM
    for (const fieldName of errorFields) {

      // First try with exact name attribute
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
        // Scroll the element into view with some padding
        const yOffset = -100; // Add some padding above the element
        const y =
          element.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
        return;
      } else {
      }
    }

    // If no specific element found, scroll to top of form
    const form = document.querySelector("form");
    if (form) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleCloseTimeModal = () => {
    setOpentime(false);
    if (opportunityId) {
      refetchTimeSlots();
    }
  };

  // Function to open time slot modal directly from the Date & Time button
  // const handleOpenTimeSlotModal = () => {
  //   if (opportunityId) {
  //     // If we already have an opportunity ID, open the modal directly
  //     setOpentime(true);
  //   } else {
  //     // If no opportunity ID yet, show a message
  //     toast.error(t("COMMON.NO_OPPORTUNITY_CREATED"));
  //   }
  // };

  const refetchTimeslots = () => {
    if (opportunityId) {
      refetchTimeSlots();
    }
  };

  // const handleTimeModalClose = () => {
  //   setOpen(false);
  //   if (id) {
  //     navigate(`/learn-share-event-detail/${id}`);
  //   } else {
  //     navigate("/posting-thankyou");
  //     // Clear opportunityId here as well to ensure cleanup
  //     setOpportunityId(null);
  //     localStorage.removeItem(OPPORTUNITY_ID_KEY);
  //   }
  // };

  const handleConfirmAction = async () => {
    const savedTimeSlots = timeSlots.filter((slot) => slot.isSaved === true);
    const combinedTimeSlots = [...savedTimeSlots];
    if (opportunityData?.timeslots_display) {
      opportunityData.timeslots_display.forEach((displaySlot: TimeSlot) => {
        // Only add displaySlot if no savedTimeSlot has the same id
        if (
          !savedTimeSlots.some((savedSlot) => savedSlot.id === displaySlot.id)
        ) {
          combinedTimeSlots.push({ ...displaySlot, isSaved: false });
        }
      });
    }
    // Combine savedTimeSlots with eventData?.timeslots_display, avoiding duplicates by id
    try {
      dispatch(clearTimeSlots());
      dispatch(setTimeSlots(combinedTimeSlots));
      toast.success(t("COMMON.TOAST.DELETE_TIME_SLOT_SUCCESS"));
    } catch (error) {
      console.error("Error performing action:", error);
      toast.error(t("COMMON.TOAST.DELETE_TIME_SLOT_FAILED"));
    } finally {
      setShowConfirmModal(false);
      setOpen(false);
    }
  };



  const handleTimeSlotModalClose = () => {
    if (areTimeSlotsUnchanged) {
      setOpen(false);
    } else {
      setShowConfirmModal(true);
    }
  };

  return (
    <GoogleMapsProvider>
      <>
        {/* <Modal
          open={open}
          onClose={handleTimeModalClose}
          title={t("COMMON.TIMING")}
          size="md"
          footer={
            <div className="flex xss:flex-col justify-center w-full gap-5">
              <Button
                variant="primary"
                size="medium"
                className="xss:!w-full"
                onClick={() => opportunityId && setOpentime(true)}
                disabled={!opportunityId}
              >
              {t("COMMON.SET_TIMINGS")}
            </Button>
          </div>
        }
      >
        {opportunityId ? (
          <LearnServeFormModal opportunityId={opportunityId} />
        ) : (
          <div className="p-4 text-center">
            {t("COMMON.NO_OPPORTUNITY_CREATED")}
          </div>
        )}
      </Modal> */}

      <Modal
        open={opentime}
        onClose={handleCloseTimeModal}
        title={t("COMMON.CREATE_TIMING")}
        size="md"
      >
        {opportunityId ? (
          <CreateTiming
            opportunityId={opportunityId}
            setOpenForm={handleCloseTimeModal}
            refetch={refetchTimeslots}
            startDate={opportunityDetails.startDate}
            endDate={opportunityDetails.endDate}
            startTime={opportunityDetails.startTime}
            endTime={opportunityDetails.endTime}
          />
        ) : (
          <div className="p-4 text-center">
            {t("COMMON.NO_OPPORTUNITY_CREATED")}
          </div>
        )}
      </Modal>

      {/* Confirmation Modal for Deleting Time Slots */}
      <Modal
        open={confirmModalOpen}
        onClose={handleCancelDeleteTimeSlots}
        title={t("COMMON.CONFIRM_DELETE_TIMESLOTS")}
        size="sm"
        footer={
          <div className="flex justify-center w-full gap-5">
            <Button
              variant="secondary"
              size="medium"
              onClick={handleCancelDeleteTimeSlots}
            >
              {t("COMMON.CANCEL")}
            </Button>
            <Button
              variant="primary"
              size="medium"
              onClick={handleConfirmDeleteTimeSlots}
            >
              {t("COMMON.CONFIRM")}
            </Button>
          </div>
        }
      >
        <div className="p-4 text-center">
          {t("COMMON.CONFIRM_DELETE_TIMESLOTS_MESSAGE")}
        </div>
      </Modal>

      {/* Update Confirmation Modal */}
      <Modal
        open={showUpdateConfirmModal}
        onClose={() => {
          setShowUpdateConfirmModal(false);
          setPendingFormData(null);
        }}
        title={t("COMMON.UPDATE_OPPORTUNITY")}
        size="sm"
      >
        {pendingFormData && (
          <UpdateLearnServeConfirmModal
            setOpenModal={() => {
              setShowUpdateConfirmModal(false);
              setPendingFormData(null);
            }}
            onConfirm={handleUpdateConfirm}
            opportunityTitle={
              opportunityData
                ? {
                  title_en: opportunityData.title_en || "",
                  title_ar: opportunityData.title_ar || "",
                }
                : undefined
            }
          />
        )}
      </Modal>

      <div className="border-t border-[#000] filterpage">
        <div className="2xl:w-[1025px] lg:w-[1000px] md:w-[96%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] mx-auto">
          <h2>
            <Title text={t("COMMON.LEARN.SERVE.FORM")} variant="default" />
          </h2>
          <Formik
            key={formKey}
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
            validateOnMount={false}
            validateOnBlur={true}
            validateOnChange={true}
          >
            {({
              setFieldValue,
              values,
              setFieldTouched,
              touched,
              isSubmitting,
              errors,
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
              }, [opportunityData, selectedLanguage, setFieldValue, id]);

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
                    if (!values.location) {
                      setFieldValue("location", result);
                    }
                  }
                };

                if (id) {
                  void getAddress();
                }
              }, [id, opportunityData?.latitude, opportunityData?.longitude, selectedLanguage, setFieldValue, values.location]);

              // Effect for is_kuwaitis removed as the CheckBox component now handles this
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
                  } // If we're updating (not creating or republishing), show the confirmation modal
                  if (id && !isRepublish) {
                    // Store the form data for when the user confirms
                    const formikHelpers: FormikHelpers<LearnServeFormValues> = {
                      resetForm: () => { },
                      setErrors: () => { },
                      setFieldError: () => { },
                      setFieldTouched: () => Promise.resolve(),
                      setFieldValue: () => Promise.resolve(),
                      setFormikState: () => { },
                      setStatus: () => { },
                      setSubmitting: () => { },
                      setTouched: () => Promise.resolve(),
                      setValues: () => Promise.resolve(),
                      submitForm: () => Promise.resolve(),
                      validateField: () => Promise.resolve(),
                      validateForm: () => Promise.resolve({}),
                    };
                    setPendingFormData({ values, helpers: formikHelpers });
                    setShowUpdateConfirmModal(true);
                    return;
                  }

                  // Otherwise, submit the form directly (for create or republish)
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

              useEffect(() => {
                if (opportunityData?.timeslots_display.length > 0) {
                  dispatch(setTimeSlots(opportunityData?.timeslots_display));
                }
                if (opportunityData?.timeslots_display.length == 0) {
                  dispatch(clearTimeSlots());
                }
              }, [opportunityData?.timeslots_display]);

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

              useEffect(() => {
                if (open) {
                  setInitialTimeSlots([...timeSlots]);
                }
              }, [open]);

              useEffect(() => {
                if (open) {
                  if (areTimeSlotsUnchanged) {
                    setDisableSaveButon(true);
                  } else {
                    setDisableSaveButon(false);
                  }
                }
              }, [initialTimeSlots, timeSlots, open]);

              return (
                <>
                  <Modal
                    open={open}
                    onClose={handleTimeSlotModalClose}
                    title={t("COMMON.TIMINGS")}
                    size="md"
                  >
                    <EventTimeSlotModal
                      startDate={values.startDate}
                      disableSaveButton={disableSaveButton}
                      endDate={values.endDate}
                      startTime={values.startTime}
                      endTime={values.endTime}
                      participantsNeeded={Number(values.participantsNeeded)}
                      setOpen={setOpen}
                    />
                  </Modal>
                  <Modal
                    open={opentime}
                    onClose={() => setOpentime(false)}
                    title={t("COMMON.CREATE_TIMING")}
                    size="md"
                  >
                    <EventCreateTimingModal
                      setOpenForm={() => setOpentime(false)}
                      startDate={values.startDate}
                      endDate={values.endDate}
                      startTime={values.startTime}
                      endTime={values.endTime}
                      participantsNeeded={Number(values.participantsNeeded)}
                    />
                  </Modal>
                  <Modal
                    open={showConfirmModal}
                    onClose={() => {
                      setShowConfirmModal(false);
                    }}
                    title={t("COMMON.PROCEED_WITHOUT_SAVING_TITLE")}
                    size="sm"
                    footer={
                      <div className="flex xss:flex-col justify-center w-full gap-5">
                        <Button
                          variant="primary"
                          size="medium"
                          className="xss:!w-full"
                          onClick={handleConfirmAction}
                        >
                          {t("COMMON.CONFIRM")}
                        </Button>
                        <Button
                          variant="secondary"
                          size="medium"
                          className="xss:!w-full"
                          onClick={() => {
                            setShowConfirmModal(false);
                          }}
                        >
                          {t("COMMON.CANCEL")}
                        </Button>
                      </div>
                    }
                  >
                    <h2 className="text-center pb-10 text-lg">
                      {t("COMMON.PROCEED_WITHOUT_SAVING")}
                    </h2>
                  </Modal>
                  <Form className="selectfiled">
                    <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                      <Input
                        name="title"
                        label={t("COMMON.ENTER_TITLE")}
                        type="text"
                      />
                      <div className="flex w-full xss:flex-col gap-6 xss:gap-0">
                        <SelectInput
                          name="learningType"
                          label={t("COMMON.TYPE")}
                          options={learningTypeOptions}
                          onChange={(selectedOption) =>
                            setFieldValue(
                              "learningType",
                              selectedOption?.value || ""
                            )
                          }
                          disabled={learningTypeLoading || isRepublish} // Disable if republishing
                        />
                        <DatePickerInput
                          name="dueDate"
                          label={t("COMMON.DUE_DATE")}
                          rmdpClassname="placeholder-primary-5"
                          minDate={new Date()}
                          showDueDate={true}
                        />
                      </div>
                    </div>
                    <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0 xss:pt-0">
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
                      <TimepickerInput
                        name="startTime"
                        label={t("COMMON.START_TIME")}
                        className="w-full"
                        autoSetTime={autoSetTimeOnClick}
                      />
                      <TimepickerInput
                        name="endTime"
                        label={t("COMMON.END_TIME")}
                        className="w-full"
                        autoSetTime={autoSetTimeOnClick}
                      />
                    </div>
                    <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                      <AgeRange name="age" label={t("COMMON.AGE")} />
                      <Input
                        name="participantsNeeded"
                        label={t("COMMON.PARTICIPANTS_NEEDED")}
                        type="text"
                      />
                      <SelectInput
                        name="gender"
                        label={t("COMMON.GENDER")}
                        options={genderOptions}
                        onChange={(selectedOption) =>
                          setFieldValue("gender", selectedOption?.value || "")
                        }
                        disabled={genderLoading}
                      />
                      <SelectInput
                        name="learnServeFormat"
                        label={t("COMMON.FORMAT")}
                        options={learnServeFormatOptions}
                        onChange={(selectedOption: any) => {
                          const selectedId = selectedOption?.value || "";
                          const selectedLabel =
                            learnServeFormatOptions.find(
                              (option: any) => option.value === selectedId
                            )?.label || "";
                          setFieldValue("learnServeFormat", selectedId);
                          if (
                            selectedLabel ===
                            (selectedLanguage === "ar" ? "حضوري" : "IN PERSON")
                          ) {
                            setFieldValue("meetingLink", "");
                            setFieldTouched("meetingLink", false);
                          } else if (
                            selectedLabel ===
                            (selectedLanguage === "ar"
                              ? "عن بعد"
                              : "ONLINE")
                          ) {
                            setFieldValue("location", "");
                            setFieldTouched("location", false);
                          }
                        }}
                        disabled={learnServeFormatLoading}
                      />
                    </div>
                    <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                      <div className="w-full">
                        {values.learnServeFormat !==
                          learnServeFormatOptions.find(
                            (opt: any) =>
                              opt.label ===
                              (selectedLanguage === "ar"
                                ? "عن بعد"
                                : "ONLINE")
                          )?.value ? (
                          <AutocompleteInput
                            name="location"
                            label={t("COMMON.LOCATION")}
                            value={values.location}
                            onChange={(val) => setFieldValue("location", val)}
                            onLatChange={(lat) =>
                              setFieldValue("latitude", lat)
                            }
                            onLngChange={(lng) =>
                              setFieldValue("longitude", lng)
                            }
                            className="w-full"
                          />
                        ) : (
                          <Input
                            name="location"
                            label={t("COMMON.LOCATION")}
                            type="text"
                            disabled={true}
                          />
                        )}
                      </div>
                      <div className="w-full">
                        <div className="flex w-full xss:flex-col gap-6 xss:gap-0">
                          <Input
                            name="meetingLink"
                            label={t("COMMON.MEETING.LINK")}
                            type="text"
                            disabled={
                              values.learnServeFormat ===
                              learnServeFormatOptions.find(
                                (opt: any) =>
                                  opt.label ===
                                  (selectedLanguage === "ar"
                                    ? "حضوري"
                                    : "IN PERSON")
                              )?.value
                            }
                          />
                        </div>
                      </div>
                    </div>{" "}
                    {/* Only show certificate type and is_kuwaitis fields when learning type is Internship */}
                    {(values.learningType ===
                      learningTypeOptions?.find(
                        (opt: any) =>
                          opt.label ===
                          (selectedLanguage === "ar"
                            ? "تدريب عملي"
                            : "Internship")
                      )?.value ||
                      values.learningType ===
                      learningTypeOptions?.find(
                        (opt: any) =>
                          opt.label ===
                          (selectedLanguage === "ar" ? "دورة" : "Course")
                      )?.value) && (
                        <>
                          <div className="flex gap-6 w-1/2 mobilescreen:w-full miniscreen:w-full xss:w-full xss:flex-col xss:gap-0">
                            <div className="w-full">
                              <SelectInput
                                name="certificateType"
                                className=""
                                label={t("COMMON.CERTIFICATE")}
                                options={certificateTypeOptions}
                                onChange={(selectedOption) =>
                                  setFieldValue(
                                    "certificateType",
                                    selectedOption?.value || ""
                                  )
                                }
                                disabled={certificateTypeLoading}
                              />
                              {values.certificateType ===
                                certificateTypeOptions.find(
                                  (opt: any) =>
                                    opt.label === "Forsa Certificate" ||
                                    opt.label === "شهادة فرصة"
                                )?.value && (
                                  <div className="flex items-center mb-4">
                                    <p className="text-primary-5 xss:pl-2">
                                      <a
                                        href="/certificate"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border-b border-primary-5 font-bold text-lg cursor-pointer"
                                      >
                                        {t("COMMON.PREVIEW.CERTIFICATE")}
                                      </a>
                                    </p>
                                  </div>
                                )}
                            </div>
                            <div className="w-full flex justify-center pb-[15px] h-[62px] xss:h-[45px] xss:justify-start xss:pl-2 items-center">
                              <CheckBox
                                id="is_kuwaitis"
                                label={t("COMMON.KUWAITIS.ONLY")}
                                checked={values.is_kuwaitis}
                                onChange={(checked) => setFieldValue("is_kuwaitis", checked)}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    <div></div>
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
                                      push({
                                        sponsorId: "",
                                        sponsorImage: null,
                                      })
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
                        existingFiles={modifiedOpportunityImages.map(
                          (file) => ({
                            id: file.id,
                            image: file.image,
                          })
                        )}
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
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                          event.preventDefault();
                          const newFiles = event.target.files
                            ? Array.from(event.target.files)
                            : [];
                          // Only take the first file for single file array mode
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
                    <div className="flex justify-center gap-4 2xl:pt-[70px] laptopmain:2xl:pt-[40px] laptop:pt-[40px] pt-[40px]">
                      <DisabledButtonWithTooltip
                        type="button"
                        variant="primary"
                        size="medium"
                        tooltipText=""
                        disabled={
                          submitLoading ||
                          updateLoading ||
                          isSubmitting
                        }
                        showTooltip={false}
                        onClick={handleFormSubmit}
                        className="disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {id && !isRepublish ? t("COMMON.SAVE") : isRepublish ? t("COMMON.REPOST") : t("COMMON.PUBLISH")}
                      </DisabledButtonWithTooltip>
                    </div>
                  </Form >
                </>
              );
            }}
          </Formik>
        </div>
      </div >
      </>
    </GoogleMapsProvider>
  );
};

export default LearnServeForm;
