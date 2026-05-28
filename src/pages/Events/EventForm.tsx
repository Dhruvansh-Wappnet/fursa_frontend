import React, { useEffect, useState } from "react";
import {
  Formik,
  Form,
  FormikHelpers,
  FormikValues,
  Field,
  FieldProps,
  FieldArray,
} from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import Input from "../../components/Inputs/Input";
import Title from "../../components/Title";
import DatePickerInput from "../../components/Inputs/DateField";
import TimepickerInput from "../../components/Inputs/TimePicker";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import {
  useCreateEventMutation,
  useGetAllOrganizationsQuery,
  useGetDropdownChoicesQuery,
  useGetEventByIdQuery,
  useUpdateEventMutation,
} from "../../services/authService";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import {
  YupRequiredString,
  YupStringMaxLength,
  YupFlexibleUrl,
} from "../../helpers/Schema";
import i18n from "../../utils/i18n";
import { formatDateToYYYYMMDD } from "../../helpers/HelperFunctions";
import { toast } from "sonner";
import Loader from "../../components/UI/Loader";
import { fetchAddress } from "../../helpers/HelperFunctions";
import SelectInput from "../../components/Inputs/SelectInput";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import { FaMinus, FaPlus } from "react-icons/fa";
import RichTextEditor from "../../components/Inputs/RichTextEditor";
import { TagsCheckbox } from "../../components/Inputs/TagsCheckbox";
import AgeRange from "../../components/Inputs/AgeRange";
import { Modal } from "../../components/Modal";
import DisabledButtonWithTooltip from "../../components/Inputs/DisabledButtonWithTooltip";
import UpdateEventConfirmModal from "./Modal/UpdateEventConfirmModal";
import UploadDocument from "../../components/Inputs/UploadDocument";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";

// Define the form values interface
interface EventFormValues {
  title: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  event_type: string;
  participation_type: string;
  participation_type_value_en: string;
  age: [number | null, number | null];
  gender: string;
  description: string;
  location: string;
  registration_link: string;
  _interests: string[];
  event_images: File[];
  latitude: string;
  longitude: string;
  sponsors: { sponsorId: string; position: number }[];
}
interface EventFormProps {
  autoSetTimeOnClick?: boolean; // Optional prop to auto-set time fields to 12:00
}
const EventForm = ({ autoSetTimeOnClick = true }: EventFormProps) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  const [showUpdateConfirmModal, setShowUpdateConfirmModal] = useState(false);
  const [pendingFormData, setPendingFormData] = useState<FormData | null>(null);
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const location = useLocation();
  const { id, isRepublish } = location.state || {};
  const [formKey, setFormKey] = useState(0);
  const [sponsorList, setSponsorList] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [preLoadedSponsors, setPreLoadedSponsors] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [sponsorIdsToFetch, setSponsorIdsToFetch] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [existingImageIds, setExistingImageIds] = useState<number[]>([]);

  useEffect(() => {
    // Increment formKey to force Formik to completely remount when language changes
    setFormKey((prevKey) => prevKey + 1);
  }, [selectedLanguage]);
  const { data: apiResponse, isLoading } = useGetEventByIdQuery(
    { id },
    {
      skip: !id,
    }
  );
  const eventData = apiResponse?.data;
  const [passInfo] = useCreateEventMutation();
  const [updateEvent] = useUpdateEventMutation();
  const [modifiedEventImages, setModifiedEventImages] = useState<
    Array<{ id: number; image: string }>
  >(
    eventData?.event_images?.map((img: any) => ({
      id: img.id,
      image: img.image,
    })) || []
  );
  // Extract sponsors from eventData for edit/repost mode
  useEffect(() => {
    if (eventData?.event_sponsor_images?.length > 0) {
      const sponsorData = eventData.event_sponsor_images.map(
        (item: any) => item.organization
      );

      // Check if sponsors are nested objects or just IDs
      const hasNestedObjects =
        sponsorData.length > 0 &&
        typeof sponsorData[0] === "object" &&
        sponsorData[0] !== null &&
        "full_name" in sponsorData[0];

      if (hasNestedObjects) {
        // Backend returned nested organization objects
        const sponsors = sponsorData.map((org: any) => ({
          id: String(org.id),
          full_name: org.full_name || org.company_name || "",
        }));
        setPreLoadedSponsors(sponsors);

        // Add to sponsorList immediately
        setSponsorList((prev) => {
          const newSponsors = sponsors.filter(
            (sponsor: { id: string; full_name: string }) =>
              !prev.some((existing) => existing.id === sponsor.id)
          );
          return [...newSponsors, ...prev];
        });
      } else {
        // Backend returned only IDs, need to fetch details
        const ids = sponsorData
          .filter((id: any) => id !== null && id !== undefined)
          .map((id: any) => Number(id));
        setSponsorIdsToFetch(ids);
      }
    }
  }, [eventData]);

  useEffect(() => {
    if (eventData) {
      // Increment formKey to refresh the form with new data
      setFormKey((prevKey) => prevKey + 1);
      // Update modified states with eventData
      const eventImages =
        eventData.event_images.map((img: any) => ({
          id: img.id,
          image: img.image,
        })) || [];
      setModifiedEventImages(eventImages);
      setExistingImageIds(
        eventData.event_images.map((img: any) => img.id) || []
      );
    }
  }, [eventData]);
  const handleMenuScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !sponsorsLoading
    ) {
      setCurrentPage((prev) => prev + 1); // Fetch next page
    }
  };
  const { data: eventTypeData, isLoading: eventTypeLoading } =
    useGetDropdownChoicesQuery("event_type", {
      skip: !selectedLanguage,
    });
  const { data: participationTypeData, isLoading: participationTypeLoading } =
    useGetDropdownChoicesQuery("event_participation_type", {
      skip: !selectedLanguage,
    });
  const { data: genderData, isLoading: genderLoading } =
    useGetDropdownChoicesQuery("opportunity_gender", {
      skip: !selectedLanguage,
    });
  const { data: tagsData, isLoading: tagsLoading } = useGetDropdownChoicesQuery(
    "event_interest",
    {
      skip: !selectedLanguage,
    }
  );
  const tagOptions =
    tagsData?.data?.map((item: ChoiceItem) => ({
      id: String(item.id),
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
    })) || [];
  const genderOptions =
    genderData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
      value: String(item.id),
    })) || [];
  const {
    data: sponsorsData,
    isLoading: sponsorsLoading,
    isFetching: sponsorsFetching,
  } = useGetAllOrganizationsQuery(
    {
      page: currentPage,
      limit: 10,
    },
    {
      skip: !authToken,
    }
  );
  // Add paginated sponsors to the list
  useEffect(() => {
    if (sponsorsData?.data) {
      const newSponsors = sponsorsData.data
        .map((s: any) => ({
          id: String(s.id),
          full_name: s.full_name || s.company_name || "",
        }))
        .filter(
          (newSponsor: { id: string; full_name: string }) =>
            !sponsorList.some((existing) => existing.id === newSponsor.id)
        );
      setSponsorList((prev) => [...prev, ...newSponsors]);
    }
  }, [sponsorsData]);

  // Fetch sponsor details if we only have IDs
  const { data: sponsorsByIdsData } = useGetAllOrganizationsQuery(
    {
      ids: sponsorIdsToFetch.join(","),
      limit: 100,
    },
    {
      skip: sponsorIdsToFetch.length === 0 || !authToken,
    }
  );

  useEffect(() => {
    if (sponsorsByIdsData?.data) {
      const sponsors = sponsorsByIdsData.data.map((s: any) => ({
        id: String(s.id),
        full_name: s.full_name || s.company_name || "",
      }));
      setPreLoadedSponsors(sponsors);

      // Add to sponsorList
      setSponsorList((prev) => {
        const newSponsors = sponsors.filter(
          (sponsor: { id: string; full_name: string }) =>
            !prev.some((existing) => existing.id === sponsor.id)
        );
        return [...newSponsors, ...prev];
      });
    }
  }, [sponsorsByIdsData]);
  const sponsorOptions = React.useMemo(() => {
    const sponsorMap = new Map<string, { label: string; value: string }>();

    // Add pre-loaded sponsors first (these are from the event being edited)
    preLoadedSponsors.forEach((sponsor) => {
      sponsorMap.set(sponsor.id, {
        label: sponsor.full_name,
        value: sponsor.id,
      });
    });

    // Add paginated sponsors (avoid duplicates)
    sponsorList.forEach((sponsor) => {
      if (!sponsorMap.has(sponsor.id)) {
        sponsorMap.set(sponsor.id, {
          label: sponsor.full_name,
          value: sponsor.id,
        });
      }
    });

    return Array.from(sponsorMap.values());
  }, [preLoadedSponsors, sponsorList]);
  const eventTypeOptions = React.useMemo(() => {
    const data = eventTypeData?.data || [];
    const isHub = (item: ChoiceItem) => item.value_en === "Hub";
    const hubItems = data.filter(isHub);
    const otherItems = data.filter((i: ChoiceItem) => !isHub(i));
    const ordered = [...hubItems, ...otherItems];
    return ordered.map((item: ChoiceItem) => ({
        label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
        value: String(item.id),
      }));
  }, [eventTypeData, selectedLanguage]);
  const participationTypeOrder = [
    "Free Event",
    "Free Event (Registration Required)",
    "Paid Event"
  ];

  const participationTypeOptions =
    (participationTypeData?.data
      ?.map((item: ChoiceItem) => ({
        label: selectedLanguage === "ar" ? item.value_ar : item.value_en,
        value: String(item.id),
        value_en: item.value_en,
      }))
      .sort(
        (a: any, b: any) =>
          participationTypeOrder.indexOf(a.value_en) - participationTypeOrder.indexOf(b.value_en)
      ) || []);
  const initialValues: EventFormValues = {
    title: eventData?.[`title_${selectedLanguage}`] || "",
    description: eventData?.[`description_${selectedLanguage}`] || "",
    age: [
      eventData?.from_age ? Number(eventData.from_age) : null,
      eventData?.to_age ? Number(eventData.to_age) : null,
    ],
    gender: eventData?.gender_display?.id ? String(eventData.gender_display.id) : "",
    startDate: eventData?.start_date || "",
    endDate: eventData?.end_date || "",
    startTime: eventData?.start_time?.split(":")?.slice(0, 2).join(":") || "",
    endTime: eventData?.end_time?.split(":")?.slice(0, 2).join(":") || "",
    event_type: eventData?.event_type_display?.id ? String(eventData.event_type_display.id) : "",
    participation_type: eventData?.participation_type_display?.id ? String(eventData.participation_type_display.id) : "",
    participation_type_value_en: eventData?.participation_type_display?.value_en || "",
    location:
      eventData?.[selectedLanguage === "ar" ? "location_ar" : "location_en"] ||
      "",
    registration_link: eventData?.registration_link || "",
    _interests:
      eventData?.interest_display?.map(
        (interest: { id: any }) => String(interest.id)
      ) || [],
    event_images: [],
    latitude: eventData?.latitude?.toString() || "",
    longitude: eventData?.longitude?.toString() || "",
    sponsors: eventData?.event_sponsor_images?.length
      ? eventData.event_sponsor_images.map((sponsor: any, index: number) => ({
          sponsorId:
            typeof sponsor.organization === "object"
              ? String(sponsor.organization?.id || "")
              : String(sponsor.organization || ""),
          position: index + 1,
        }))
      : [{ sponsorId: "", position: 1 }],
  };
  const validationSchema = Yup.object({
    title: YupStringMaxLength(100).concat(YupRequiredString),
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
        "start-date-in-future",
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
    event_type: Yup.string().concat(YupRequiredString),
    participation_type: Yup.string().concat(YupRequiredString),
    registration_link: Yup.string().when("participation_type_value_en", {
      is: "Free Event",
      then: (schema) => schema.nullable(),
      otherwise: () => YupFlexibleUrl,
    }),
    location: YupRequiredString.test(
      "has-coordinates",
      t("COMMON.INVALID_ADDRESS"),
      function (value) {
        const { latitude, longitude } = this.parent;
        return (!!value && latitude !== undefined) || longitude !== undefined;
      }
    ),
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
    event_images: Yup.mixed().test(
      "has-files",
      i18n.t("COMMON.REQUIRED.FIELD"),
      function (value) {
        return (
          (Array.isArray(value) && value.length > 0) ||
          modifiedEventImages.length > 0
        );
      }
    ),
  });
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
      event_images: ".uploaddocfiles", // For file uploads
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
  const handleSubmit = async (
    values: EventFormValues,
    { resetForm }: FormikHelpers<EventFormValues>
  ) => {
    try {
      const formData = new FormData();
      // Basic fields
      formData.append(`title_${selectedLanguage}`, values.title);
      formData.append(`description_${selectedLanguage}`, values.description);
      formData.append("start_date", formatDateToYYYYMMDD(values.startDate));
      formData.append("end_date", formatDateToYYYYMMDD(values.endDate));
      formData.append("start_time", values.startTime);
      formData.append("end_time", values.endTime);
      formData.append("latitude", values.latitude);
      formData.append("longitude", values.longitude);
      formData.append("primary_language", selectedLanguage);
      formData.append("event_type", values.event_type);
      formData.append("participation_type", values.participation_type);
      // Only append registration_link if it's not "Free Event"
      if (values.registration_link && values.participation_type_value_en !== "Free Event") {
        formData.append("registration_link", values.registration_link);
      }
      formData.append(
        "from_age",
        values.age[0] !== null ? values.age[0].toString() : ""
      );
      formData.append(
        "to_age",
        values.age[1] !== null ? values.age[1].toString() : ""
      );
      formData.append("location", values.location);
      if (values.gender) formData.append("gender", values.gender);
      values._interests.forEach((interest) => {
        formData.append("_interests", interest);
      });
      if (isRepublish) {
        formData.append("event_id", id);
      }
      // Handle event images for update case (not republish)
      if (id) {
        // Check if there were any images to begin with (from the original data)
        const hadOriginalImages = eventData?.event_images?.length > 0;
        if (hadOriginalImages) {
          // If there were original images, we need to tell the backend what to do with them
          if (existingImageIds.length > 0) {
            // Keep only these specific images
            existingImageIds.forEach((id) => {
              formData.append("existing_image_ids", id.toString());
            });
          }
          // If all original images were removed, don't send existing_image_ids at all
        }
        // Add new images
        values.event_images.forEach((file, index) => {
          if (file instanceof File) {
            formData.append(`new_event_images_${index}`, file);
          }
        });
      } else {
        // For creation or republish: Send all event images as binary
        values.event_images.forEach((file, index) => {
          if (file instanceof File) {
            formData.append(`new_event_images_${index}`, file);
          }
        });
      }
      // Handle sponsors (organizations and positions only)
      values.sponsors.forEach((sponsor, index) => {
        const idKey = index + 1;
        if (sponsor.sponsorId) {
          formData.append(
            `event_sponsor_images_organization_${idKey}`,
            sponsor.sponsorId
          );
        }
        formData.append(
          `event_sponsor_images_position_${idKey}`,
          String(sponsor.position)
        );
      });
      if (id && !isRepublish) {
        // Update existing event
        setPendingFormData(formData);
        setShowUpdateConfirmModal(true);
      } else {
        // Create new event (either fresh or republish)
        const response = await passInfo(formData).unwrap();
        console.log(response);
        toast.success(t("COMMON.TOAST.CREATE_EVENT_SUCCESS"));
        navigate(`/event-post-thankyou`);
      }
      resetForm();
    } catch (err) {
      console.error("Operation failed:", err);
      if (id && !isRepublish) {
        toast.error(t("COMMON.TOAST.EVENT_FAILED"));
      } else {
        toast.error(t("COMMON.TOAST.CREATE_EVENT_FAILED"));
      }
    }
  };
  const handleUpdateConfirm = async () => {
    if (!pendingFormData || !id) return;
    try {
      await updateEvent({ id, formData: pendingFormData }).unwrap();
      toast.success(t("COMMON.TOAST.UPDATE_EVENT_SUCCESS"));
      navigate(`/event-details/${id}`);
      setPendingFormData(null);
      return Promise.resolve();
    } catch (err: any) {
      if (err?.data?.errors) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.UPDATE_EVENT_FAILED");
          toast.error(errorMessage);
        });
      } else {
        toast.error(t("COMMON.TOAST.UPDATE_EVENT_FAILED"));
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
      if (fieldName === "event_images") {
        // Get the ID of the image being removed
        const removedImageId = modifiedEventImages[index].id;
        // Remove the existing file from modifiedEventImages
        setModifiedEventImages((prev) => prev.filter((_, i) => i !== index));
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
      }
    } else {
      // Handle removing newly uploaded file
      if (fieldName === "event_images") {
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
  return (
    <GoogleMapsProvider>
      <>
        <Modal
          open={showUpdateConfirmModal}
          onClose={() => setShowUpdateConfirmModal(false)}
          title={t("COMMON.UPDATE_EVENT")}
          size="sm"
        >
          <UpdateEventConfirmModal
            setOpenModal={() => setShowUpdateConfirmModal(false)}
            onConfirm={handleUpdateConfirm}
            eventTitle={
              eventData && {
                title_en: eventData?.title_en,
              title_ar: eventData?.title_ar,
            }
          }
        />
      </Modal>
      <div className="border-t border-[#000]">
        <div className="2xl:w-[1025px] lg:w-[900px] md:w-[96%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] mx-auto">
          <h2>
            <Title text={t("COMMON.EVENT.FORM")} variant="default" />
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
              submitForm,
              validateForm,
              setTouched,
            }) => {
              // Function to handle submission and trigger validation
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
              useEffect(() => {
                const getAddress = async () => {
                  if (eventData?.latitude && eventData?.longitude) {
                    const result = await fetchAddress(
                      eventData.latitude,
                      eventData.longitude,
                      selectedLanguage
                    );
                    setFieldValue("location", result); // Sync with Formik state
                  }
                };
                getAddress();
              }, [
                eventData?.latitude,
                eventData?.longitude,
                selectedLanguage,
                setFieldValue,
              ]);
              // Sync modified states with eventData when it changes
              useEffect(() => {
                if (eventData) {
                  setModifiedEventImages(
                    eventData?.event_images?.map((img: any) => ({
                      id: img.id,
                      image: img.image,
                    })) || []
                  );
                  // Update existing image IDs
                  setExistingImageIds(
                    eventData?.event_images?.map((img: any) => img.id) || []
                  );
                }
              }, [eventData]);
              // Update location based on selected language whenever language changes
              useEffect(() => {
                if (eventData && id) {
                  const locationValue =
                    eventData[
                    selectedLanguage === "ar" ? "location_ar" : "location_en"
                    ];
                  if (locationValue) {
                    setFieldValue("location", locationValue);
                    // Preserve the latitude and longitude from eventData
                    if (eventData.latitude) {
                      setFieldValue("latitude", eventData.latitude.toString());
                    }
                    if (eventData.longitude) {
                      setFieldValue("longitude", eventData.longitude.toString());
                    }
                  }
                }
              }, [eventData, selectedLanguage, setFieldValue, id]);
              return (
                <>
                  <Form className="selectfiled">
                    <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                      <Input
                        name="title"
                        label={t("COMMON.ENTER_TITLE")}
                        type="text"
                      />
                      <div className="flex w-full xss:flex-col gap-6 xss:gap-0">
                        <SelectInput
                          name="event_type"
                          label={t("COMMON.EVENT.TYPE")}
                          options={eventTypeOptions}
                          onChange={(selectedOption) =>
                            setFieldValue(
                              "event_type",
                              selectedOption?.value || ""
                            )
                          }
                          disabled={eventTypeLoading || isRepublish}
                        />
                        <SelectInput
                          name="participation_type"
                          label={t("COMMON.PARTICIPATION_TYPE")}
                          options={participationTypeOptions}
                          onChange={(selectedOption) => {
                            setFieldValue(
                              "participation_type",
                              selectedOption?.value || ""
                            );
                            setFieldValue(
                              "participation_type_value_en",
                              selectedOption?.value_en || ""
                            );
                          }}
                          disabled={participationTypeLoading}
                        />
                      </div>
                    </div>
                    {/* DesktopDevice Div */}
                    <div className="lg:block md:hidden mobilescreen:hidden mediumscreen1:block ">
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
                        <Field name="startTime">
                          {({ field }: FieldProps<string, EventFormValues>) => (
                            <TimepickerInput
                              label={t("COMMON.START_TIME")}
                              className="w-full"
                              autoSetTime={autoSetTimeOnClick}
                              {...field}
                            />
                          )}
                        </Field>
                        <Field name="endTime">
                          {({ field }: FieldProps<string, EventFormValues>) => (
                            <TimepickerInput
                              label={t("COMMON.END_TIME")}
                              className="w-full"
                              autoSetTime={autoSetTimeOnClick}
                              {...field}
                            />
                          )}
                        </Field>
                      </div>
                      <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                        <AgeRange name="age" label={t("COMMON.AGE")} />
                        <SelectInput
                          name="gender"
                          label={t("COMMON.GENDERPLACEHOLDER")}
                          options={genderOptions}
                          onChange={(selectedOption) =>
                            setFieldValue("gender", selectedOption?.value || "")
                          }
                          disabled={genderLoading}
                        />
                      </div>
                      <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                        <div className="flex-1">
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
                        </div>
                      </div>
                    </div>
                    {/* Mobile Device Div */}
                    <div className="lg:hidden md:block mobilescreen:block mediumscreen1:hidden ">
                      <div className="flex gap-6 extrasmall:flex-col extrasmall:gap-0">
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
                      </div>
                      <div className="flex gap-6 extrasmall:flex-col extrasmall:gap-0">
                        <Field name="startTime">
                          {({ field }: FieldProps<string, EventFormValues>) => (
                            <TimepickerInput
                              label={t("COMMON.START_TIME")}
                              className="w-full"
                              autoSetTime={autoSetTimeOnClick}
                              {...field}
                            />
                          )}
                        </Field>
                        <Field name="endTime">
                          {({ field }: FieldProps<string, EventFormValues>) => (
                            <TimepickerInput
                              label={t("COMMON.END_TIME")}
                              className="w-full"
                              autoSetTime={autoSetTimeOnClick}
                              {...field}
                            />
                          )}
                        </Field>
                      </div>
                      <div className="flex gap-6 extrasmall:flex-col extrasmall:gap-0">
                        <AgeRange name="age" label={t("COMMON.AGE")} />
                        <SelectInput
                          name="gender"
                          label={t("COMMON.GENDERPLACEHOLDER")}
                          options={genderOptions}
                          onChange={(selectedOption) =>
                            setFieldValue("gender", selectedOption?.value || "")
                          }
                          disabled={genderLoading}
                        />
                      </div>
                      <div className="flex gap-6 extrasmall:flex-col extrasmall:gap-0">
                        <div className="flex-1">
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
                        </div>
                      </div>
                    </div>
                    {values.participation_type && values.participation_type_value_en !== "Free Event" && (
                      <div className="w-full">
                        <Input
                          name="registration_link"
                          label={t("COMMON.REGISTRATION_LINK")}
                          type="text"
                        />
                      </div>
                    )}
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
                        <div className="">
                          {values.sponsors.map((sponsor, index) => (
                            <div
                              key={index}
                              className="flex mobilescreen:flex-col mobilescreen:gap-4 gap-6 mb-4 mobilescreen:mb-0 items-center"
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
                                isLoading={sponsorsLoading || sponsorsFetching}
                                isSearchable={false}
                                onChange={(selectedOption) =>
                                  setFieldValue(
                                    `sponsors[${index}].sponsorId`,
                                    selectedOption?.value || ""
                                  )
                                }
                              />
                              <div className="flex items-center gap-2 mobilescreen:mb-4">
                                {index === values.sponsors.length - 1 && (
                                  <FaPlus
                                    size={20}
                                    onClick={() =>
                                      push({
                                        sponsorId: "",
                                        position: values.sponsors.length + 1,
                                      })
                                    }
                                    className="text-primary-5 hover:text-primary-6 hover:cursor-pointer "
                                  />
                                )}
                                {index > 0 && (
                                  <FaMinus
                                    onClick={() => remove(index)}
                                    className="text-primary-5 hover:text-primary-6 hover:cursor-pointer "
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
                        name="event_images"
                        label={t("COMMON.UPLOAD_IMAGE")}
                        accept="image/jpeg, image/png"
                        // instructions={[t("COMMON.MAX_FILE_SIZE")]}
                        multiple={true}
                        singleFileArray={true}
                        setFieldValue={setFieldValue}
                        existingFiles={modifiedEventImages.map((file) => ({
                          id: file.id,
                          image: file.image,
                        }))}
                        onRemove={(index, isExisting) =>
                          handleRemoveExistingFile(
                            index,
                            isExisting,
                            "event_images",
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
                          event.preventDefault();
                          const newFiles = event.target.files
                            ? Array.from(event.target.files)
                            : [];
                          // Only take the first file for single file array mode
                          const fileToAdd = newFiles.slice(0, 1);
                          setFieldValue("event_images", fileToAdd);
                        }}
                      />
                    </div>
                    <div className="flex justify-center 2xl:pt-[70px] laptopmain:2xl:pt-[40px] laptop:pt-[40px] pt-[40px]">
                      <div className="flex gap-6 extrasmall:flex-col">
                        <DisabledButtonWithTooltip
                          type="button"
                          variant="primary"
                          size="medium"
                          onClick={handleFormSubmit}
                          className="disabled:cursor-not-allowed disabled:opacity-50"
                          tooltipText=""
                        >
                          {id && !isRepublish
                            ? t("COMMON.SAVE")
                            : isRepublish
                              ? t("COMMON.REPOST")
                              : t("COMMON.PUBLISH")}
                        </DisabledButtonWithTooltip>
                      </div>
                    </div>
                  </Form>
                </>
              );
            }}
          </Formik>
        </div>
      </div>
      </>
    </GoogleMapsProvider>
  );
};
export default EventForm;