import { useEffect, useState } from "react";
import { Formik, Form, Field, FieldArray, FormikHelpers } from "formik";
import * as Yup from "yup";
import { useTranslation } from "react-i18next";
import Input from "../../components/Inputs/Input";
import Title from "../../components/Title";
import { Button } from "../../components/Inputs/Button";
import DatePickerInput from "../../components/Inputs/DateField";
import UploadDocument from "../../components/Inputs/UploadDocument";
import { Modal } from "../../components/Modal";
import LearnServeFormModal from "./LearnServeEvent/Modal/LearnServeFormModal";
import CreateTiming from "./LearnServeEvent/Modal/CreateTiming";
import TimepickerInput from "../../components/Inputs/TimePicker";
import AutocompleteInput from "../../components/Inputs/AutocompleteInput";
import RichTextEditor from "../../components/Inputs/RichTextEditor";
import { InterestTagsInput } from "../../components/Inputs/InterestTagsInput";
import SelectInput from "../../components/Inputs/SelectInput";
import { FaMinus, FaPlus } from "react-icons/fa";
import Loader from "../../components/UI/Loader";
import {
  useCreateLearnServeOpportunityMutation,
  useUpdateLearnServeOpportunityMutation,
  useGetLearnServeOpportunityByIdQuery,
  useGetAllOrganizationsQuery,
  useGetDropdownChoicesQuery,
  useGetTimeSlotsQuery,
} from "../../services/authService";
import { ChoiceItem } from "../../lib/Types/commonTypes";
import { useLanguage } from "../../context/LanguageContext";
import { YupNumberOnly, YupRequiredString } from "../../helpers/Schema";
import React from "react";
import { formatDateToYYYYMMDD } from "../../helpers/HelperFunctions";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { fetchAddress } from "../../helpers/HelperFunctions";
import i18n from "../../utils/i18n";
import { RootState } from "../../store/store";
import { useSelector } from "react-redux";
import { GoogleMapsProvider } from "../../components/GoogleMapsProvider";

// Keys for localStorage
const OPPORTUNITY_ID_KEY = "learnServe_opportunityId";
const OPPORTUNITY_DETAILS_KEY = "learnServe_opportunityDetails";

// Define the form values interface
interface LearnServeFormValues {
  title: string;
  description: string;
  dueDate: string | Date;
  startDate: string | Date;
  endDate: string | Date;
  participantsNeeded: string;
  age: string;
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
  tags: string[];
  opportunity_sponsor_images: File[];
  sponsors: { sponsorId: string; sponsorImage: File | null }[];
  primary_language: string;
}

const LearnServeForm = () => {
  const [selectedNationality, setSelectedNationality] = useState("Kuwaitis");

  const handleNationalityChange = (event: any) => {
    setSelectedNationality(event.target.value);
  };
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [open, setOpen] = useState(false);
  const [opentime, setOpentime] = useState(false);
  const [sponsorList, setSponsorList] = useState<
    { id: string; full_name: string }[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const { id, data: opportunityDataFromState } = location.state || {};

  // Track modified images state for edit mode
  const [modifiedOpportunityImages, setModifiedOpportunityImages] = useState<
    Array<{ id: number; image: string }>
  >([]);
  const [modifiedSponsorImages, setModifiedSponsorImages] = useState<
    Array<{ sponsorId: string; id: number; image: string }>
  >([]);

  // Fetch existing opportunity data if in edit mode and not passed through state
  const { data: apiResponse, isLoading: isLoadingOpportunity } =
    useGetLearnServeOpportunityByIdQuery(
      { id, passToken: true },
      { skip: !id || !!opportunityDataFromState }
    );

  // Use data from state if available, otherwise from API
  const opportunityData = opportunityDataFromState || apiResponse?.data;

  const [updateLearnServeOpportunity] =
    useUpdateLearnServeOpportunityMutation();

  // Initialize modified images when opportunity data is loaded
  useEffect(() => {
    if (opportunityData) {
      // Initialize opportunity images
      if (opportunityData.opportunity_images) {
        setModifiedOpportunityImages(
          opportunityData.opportunity_images.map((img: any) => ({
            id: img.id,
            image: img.image,
          }))
        );
      }

      // Initialize sponsor images
      if (opportunityData.opportunity_sponsor_images) {
        setModifiedSponsorImages(
          opportunityData?.opportunity_sponsor_images?.map((sponsor: any) => ({
            sponsorId: sponsor.organization?.toString() || "",
            id: sponsor.id,
            image: sponsor.image,
          })) || []
        );

        // Also update sponsorList with existing sponsors
        const existingSponsors = opportunityData.opportunity_sponsor_images
          .filter((sponsor: any) => sponsor.organization_name)
          .map((sponsor: any) => ({
            id: sponsor.organization?.toString() || "",
            full_name: sponsor.organization_name || "",
          }));

        setSponsorList((prev) => {
          const newList = [...prev];
          existingSponsors.forEach((sponsor: any) => {
            if (!newList.some((existing) => existing.id === sponsor.id)) {
              newList.push(sponsor);
            }
          });
          return newList;
        });
      }
    }
  }, [opportunityData]);

  // Initialize opportunityId from localStorage if available
  const [opportunityId, setOpportunityId] = useState<number | null>(() => {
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

  // Save opportunity details to localStorage when they change
  useEffect(() => {
    localStorage.setItem(
      OPPORTUNITY_DETAILS_KEY,
      JSON.stringify(opportunityDetails)
    );
  }, [opportunityDetails]);

  // Reset the form when language changes
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    // Increment formKey to force Formik to completely remount when language changes
    setFormKey((prevKey) => prevKey + 1);

    // Update primary_language when selectedLanguage changes
    if (selectedLanguage) {
      initialValues.primary_language = selectedLanguage;
    }
  }, [selectedLanguage]);

  const [
    createLearnServeOpportunity,
    { isLoading: createLearnServeOpportunityLoading },
  ] = useCreateLearnServeOpportunityMutation();

  // Fetch dropdown options for "learning_type" and "learn_serve_format"
  const { data: learningTypeData, isLoading: learningTypeLoading } =
    useGetDropdownChoicesQuery("learning_type");
  const { data: learnServeFormatData, isLoading: learnServeFormatLoading } =
    useGetDropdownChoicesQuery("learn_serve_format");
  const { data: certificateTypeData, isLoading: certificateTypeLoading } =
    useGetDropdownChoicesQuery("learn_serve_certificate_type");

  // Fetch time slots for the current opportunity
  const {
    // data: timeSlotsData,
    // isLoading: timeSlotsLoading,
    refetch: refetchTimeSlots,
  } = useGetTimeSlotsQuery(
    { opportunity_id: opportunityId || 0 },
    { skip: !opportunityId }
  );

  const handleMenuScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !sponsorsLoading
    ) {
      setCurrentPage((prev) => prev + 1); // Fetch next page
    }
  };

  const { data: sponsorsData, isLoading: sponsorsLoading } =
    useGetAllOrganizationsQuery(
      {
        name: searchTerm,
        page: currentPage,
        limit: 5,
      },
      {
        skip: !authToken,
      }
    );

  useEffect(() => {
    if (sponsorsData?.data) {
      const newSponsors = sponsorsData.data.filter(
        (newSponsor: { id: string; full_name: string }) =>
          !sponsorList.some((existing) => existing.id === newSponsor.id)
      );
      setSponsorList((prev) => [...prev, ...newSponsors]);
    }
  }, [sponsorsData]);

  // Initialize sponsors list with existing sponsors from API
  useEffect(() => {
    if (opportunityData?.opportunity_sponsor_images?.length > 0) {
      const existingSponsors = opportunityData.opportunity_sponsor_images.map(
        (sponsor: any) => ({
          id: sponsor.organization?.toString() || "",
          full_name: sponsor.organization_name || "",
        })
      );
      setSponsorList((prev) => [...prev, ...existingSponsors]);
    }
  }, [opportunityData]);

  const sponsorOptions =
    sponsorList.map((sponsor) => ({
      label: sponsor.full_name,
      value: sponsor.id,
    })) || [];

  // Transform API response into options for SelectInput based on selected language
  const learningTypeOptions =
    learningTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en, // Adjust based on language
      value: item.id,
    })) || [];

  const learnServeFormatOptions =
    learnServeFormatData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en, // Adjust based on language
      value: item.id,
    })) || [];

  const certificateTypeOptions =
    certificateTypeData?.data?.map((item: ChoiceItem) => ({
      label: selectedLanguage === "ar" ? item.value_ar : item.value_en, // Adjust based on language
      value: item.id,
    })) || [];

  const initialValues: LearnServeFormValues = {
    title: opportunityData?.[`title_${selectedLanguage}`] || "",
    description: opportunityData?.[`description_${selectedLanguage}`] || "",
    dueDate: opportunityData?.due_date || "",
    startDate: opportunityData?.start_date || "",
    endDate: opportunityData?.end_date || "",
    participantsNeeded: opportunityData?.participants_needed?.toString() || "",
    age: opportunityData?.age?.toString() || "",
    startTime:
      opportunityData?.start_time?.split(":")?.slice(0, 2).join(":") || "",
    endTime: opportunityData?.end_time?.split(":")?.slice(0, 2).join(":") || "",
    learningType: opportunityData?.learning_type_display?.id || "",
    learnServeFormat: opportunityData?.format_display?.id || "",
    certificateType: opportunityData?.certificate_type_display?.id || "",
    location: opportunityData?.location || "",
    latitude: opportunityData?.latitude?.toString() || "",
    longitude: opportunityData?.longitude?.toString() || "",
    meetingLink: opportunityData?.link || "",
    documents: [],
    opportunity_images: [],
    opportunity_sponsor_images: opportunityData?.opportunity_sponsor_images
      ?.length
      ? opportunityData.opportunity_sponsor_images.map((sponsor: any) => ({
          sponsorId: sponsor.organization?.toString() || "",
          sponsorImage: [],
        }))
      : [{ sponsorId: "", sponsorImage: null }],
    tags:
      opportunityData?.interests?.map((interest: any) =>
        selectedLanguage === "ar" ? interest.name_ar : interest.name_en
      ) || [],
    sponsors: opportunityData?.opportunity_sponsor_images?.length
      ? opportunityData.opportunity_sponsor_images.map((sponsor: any) => ({
          sponsorId: sponsor.organization || "",
          sponsorImage: null,
        }))
      : [{ sponsorId: "", sponsorImage: null }],
    primary_language: selectedLanguage || "en",
  };

  const validationSchema = Yup.object({
    title: YupRequiredString,
    description: YupRequiredString,
    dueDate: Yup.date()
      .min(new Date(), "Date must be in the future")
      .required("This field is required"),
    startDate: Yup.date()
      .min(new Date(), "Date must be in the future")
      .required("This field is required"),
    endDate: Yup.date()
      .min(Yup.ref("startDate"), "End date must be after start date")
      .required("This field is required"),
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
    certificateType: YupRequiredString,
    location: Yup.string().when("learnServeFormat", {
      is: (val: string) => {
        const inPersonId = learnServeFormatOptions?.find(
          (opt: any) =>
            opt.label === (selectedLanguage === "ar" ? "شخصيًا" : "In-person")
        )?.value;
        return val === inPersonId;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string(),
    }),
    meetingLink: Yup.string().when("learnServeFormat", {
      is: (val: string) => {
        const onlineId = learnServeFormatOptions?.find(
          (opt: any) =>
            opt.label ===
            (selectedLanguage === "ar" ? "عبر الإنترنت" : "Online")
        )?.value;
        return val === onlineId;
      },
      then: () => YupRequiredString,
      otherwise: () => Yup.string(),
    }),
    participantsNeeded: YupNumberOnly,
    age: YupNumberOnly,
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
    tags: Yup.array().of(Yup.string()).min(1, "At least one tag is required"),
    // sponsors: Yup.array().of(
    //   Yup.object({
    //     sponsorId: YupRequiredString,
    //     sponsorImage: Yup.mixed().nullable(),
    //   })
    // ),
  });

  const handleSubmit = async (
    values: LearnServeFormValues,
    { resetForm }: FormikHelpers<LearnServeFormValues>
  ) => {
    try {
      const formData = new FormData();

      // Add language-specific fields based on selected language
      formData.append(`title_${selectedLanguage}`, values.title);
      formData.append(`description_${selectedLanguage}`, values.description);

      // Format dates properly
      const formatDate = (date: string | Date): string => {
        if (!date) return "";
        if (typeof date === "string") return date;
        return date.toISOString().split("T")[0]; // Format as YYYY-MM-DD
      };

      // Store the formatted dates and times for time slot validation
      const formattedStartDate = formatDateToYYYYMMDD(values.startDate);
      const formattedEndDate = formatDateToYYYYMMDD(values.endDate);
      const formattedStartTime = values.startTime + ":00";
      const formattedEndTime = values.endTime + ":00";

      // Required fields
      formData.append("start_date", formattedStartDate);
      formData.append("end_date", formattedEndDate);
      formData.append("format", values.learnServeFormat);
      formData.append("participants_needed", values.participantsNeeded);
      formData.append("age", values.age);
      formData.append("primary_language", values.primary_language);
      formData.append("start_time", formattedStartTime); // Adding seconds
      formData.append("end_time", formattedEndTime); // Adding seconds

      // If due date is provided
      if (values.dueDate) {
        formData.append("due_date", formatDate(values.dueDate));
      }

      // Add interest tags - sending as is without language prefix
      // The API will handle mapping to the correct language versions
      values.tags.forEach((tag) => {
        formData.append("interest_names", tag);
      });

      // Handle images for new creation vs update
      if (id) {
        const existingImageFiles = await Promise.all(
          modifiedOpportunityImages.map((url) => urlToBlob(url.image))
        );

        // Send existing images first
        existingImageFiles.forEach((img, index) => {
          formData.append(`opportunity_images_${index}`, img);
          formData.append(
            `opportunity_images_is_after_completed_${index}`,
            "false"
          );
        });

        // Send new images with continued indexing
        values.opportunity_images.forEach((file, index) => {
          if (file instanceof File) {
            formData.append(
              `opportunity_images_${existingImageFiles.length + index}`,
              file
            );
            formData.append(
              `opportunity_images_is_after_completed_${
                existingImageFiles.length + index
              }`,
              "false"
            );
          }
        });

        // Handle sponsors for updates
        // Use 1-based indexing for sponsor images as expected by the API
        const existingSponsorImageFiles = await Promise.all(
          modifiedSponsorImages.map(async (sponsor) => {
            const imageBlob = await urlToBlob(sponsor.image);
            return {
              id: sponsor.id,
              sponsorId: sponsor.sponsorId || "", // Handle null sponsorId
              image: imageBlob,
            };
          })
        );

        values.sponsors.forEach((sponsor, index) => {
          const existingSponsor = existingSponsorImageFiles.find(
            (s) =>
              s.id === opportunityData?.opportunity_sponsor_images[index]?.id
          );
          if (existingSponsor) {
            const idKey = index + 1;
            formData.append(
              `opportunity_sponsor_images_${idKey}`,
              existingSponsor.image
            );
            if (sponsor.sponsorId) {
              formData.append(
                `opportunity_sponsor_images_organization_${idKey}`,
                sponsor.sponsorId
              );
            }
            formData.append(
              `opportunity_sponsor_images_position_${idKey}`,
              String(idKey)
            );
          }
        });

        values.sponsors.forEach((sponsor, index) => {
          const existingSponsor = existingSponsorImageFiles.find(
            (s) =>
              s.id === opportunityData?.opportunity_sponsor_images[index]?.id
          );
          if (!existingSponsor) {
            const idKey = values.sponsors.length + index + 1;
            if (sponsor.sponsorId) {
              formData.append(
                `opportunity_sponsor_images_organization_${idKey}`,
                sponsor.sponsorId
              );
            }
            if (sponsor.sponsorImage instanceof File) {
              formData.append(
                `opportunity_sponsor_images_${idKey}`,
                sponsor.sponsorImage
              );
            }
            formData.append(
              `opportunity_sponsor_images_position_${idKey}`,
              String(idKey)
            );
          }
        });
      } else {
        // For new creation: Add all images
        values.opportunity_images.forEach((file, index) => {
          if (file instanceof File) {
            formData.append(`opportunity_images_${index}`, file);
            formData.append(
              `opportunity_images_is_after_completed_${index}`,
              "false"
            );
          }
        });

        // For creation: Send all sponsor images as binary
        values.sponsors.forEach((sponsor, index) => {
          const idKey = index + 1;
          if (sponsor.sponsorId) {
            formData.append(
              `opportunity_sponsor_images_organization_${idKey}`,
              sponsor.sponsorId
            );
          }
          if (sponsor.sponsorImage instanceof File) {
            formData.append(
              `opportunity_sponsor_images_${idKey}`,
              sponsor.sponsorImage
            );
          }
          formData.append(
            `opportunity_sponsor_images_position_${idKey}`,
            String(idKey)
          );
        });
      }

      // Add optional fields based on format
      const onlineFormatId = learnServeFormatOptions.find(
        (opt: any) =>
          opt.label === (selectedLanguage === "ar" ? "عبر الإنترنت" : "Online")
      )?.value;

      if (values.learnServeFormat === onlineFormatId) {
        // Online format
        formData.append("link", values.meetingLink || "");
      } else {
        // In-person format
        formData.append("location", values.location || "");
        if (values.latitude) formData.append("latitude", values.latitude);
        if (values.longitude) formData.append("longitude", values.longitude);
      }

      // Add certificate type if provided
      if (values.certificateType) {
        formData.append("certificate_type", values.certificateType);
      }

      // Add learning type if provided
      if (values.learningType) {
        formData.append("learning_type", values.learningType);
      }

      if (id) {
        // Update existing opportunity
        await updateLearnServeOpportunity({ id, formData }).unwrap();
        toast.success(t("COMMON.TOAST.UPDATE_OPPORTUNITY_SUCCESS"));
        navigate(`/learn-share-event-detail/${id}`);
      } else {
        // Create new opportunity
        const response = await createLearnServeOpportunity(formData).unwrap();
        if (response?.data?.id) {
          setOpportunityId(response.data.id);
          toast.success(t("COMMON.TOAST.CREATE_OPPURTUNITY_SUCCESS"));

          // Store opportunity details for timeslots
          const opportunityDetailsToSave = {
            startDate: formattedStartDate,
            endDate: formattedEndDate,
            startTime: formattedStartTime,
            endTime: formattedEndTime,
          };
          setOpportunityDetails(opportunityDetailsToSave);

          // Handle consultation hours case
          const selectedLearningType = learningTypeOptions.find(
            (option: any) => option.value === values.learningType
          );

          const isConsultationHours =
            selectedLearningType &&
            (selectedLearningType.label.toLowerCase() ===
              "consultation" ||
              selectedLearningType.label === "استشارة");

          if (isConsultationHours) {
            setOpen(true);
            resetForm();
          } else {
            resetForm();
            navigate(`/posting-thankyou`);
            setOpportunityId(null);
            localStorage.removeItem(OPPORTUNITY_ID_KEY);
          }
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
          id
            ? t("COMMON.TOAST.UPDATE_OPPORTUNITY_FAILED")
            : t("COMMON.TOAST.CREATE_OPPORTUNITY_FAILED")
        );
      }
    }
  };

  // Helper function to convert URL to File object
  const urlToBlob = async (url: string) => {
    const response = await fetch(url);
    const blob = await response.blob();
    const filename = url.split("/").pop() || "image.jpg";
    return new File([blob], filename, { type: blob.type });
  };

  // Handle removing existing files
  const handleRemoveExistingFile = (
    index: number,
    isExisting: boolean,
    fieldName: string,
    setFieldValue: (field: string, value: any) => void,
    values: any
  ) => {
    if (isExisting) {
      if (fieldName === "opportunity_images") {
        // Remove the existing file from modifiedOpportunityImages
        setModifiedOpportunityImages((prev) =>
          prev.filter((_, i) => i !== index)
        );
        // Keep only the newly uploaded files in the Formik field value (no URLs)
        const currentFiles = Array.isArray(values[fieldName])
          ? values[fieldName]
          : [];
        setFieldValue(
          fieldName,
          currentFiles.filter((file: any) => file instanceof File)
        );
      } else if (fieldName === "sponsors") {
        setModifiedSponsorImages((prev) => prev.filter((_, i) => i !== index));
        setFieldValue(
          fieldName,
          values[fieldName].map((s: any, i: number) =>
            i === index ? { ...s, sponsorImage: null } : s
          )
        );
      }
    }
  };

  if (isLoadingOpportunity) {
    return <Loader />;
  }

  // Function to handle closing the timing creation modal and refresh time slots
  const handleCloseTimeModal = () => {
    setOpentime(false);
    // Refetch time slots when modal is closed
    if (opportunityId) {
      refetchTimeSlots();
    }
  };

  // Function to handle refetching timeslots
  const refetchTimeslots = () => {
    if (opportunityId) {
      refetchTimeSlots();
    }
  };

  const handleTimeModalClose = () => {
    setOpen(false);
    navigate("/posting-thankyou");
  };

  return (
    <GoogleMapsProvider>
      <>
        <Modal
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
      </Modal>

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
      <div className="border-t border-[#000] filterpage">
        {" "}
        <div className="2xl:w-[1025px] lg:w-[1000px] md:w-[96%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]  mx-auto  ">
          <h2 className="">
            <Title text={t("COMMON.LEARN.SERVE.FORM")} variant="default" />
          </h2>
          <Formik
            key={formKey}
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {({ setFieldValue, values, setFieldTouched, touched, errors }) => {

              // Add useEffect to fetch address when editing
              useEffect(() => {
                if (opportunityData?.latitude && opportunityData?.longitude) {
                  const getAddress = async () => {
                    try {
                      const result = await fetchAddress(
                        opportunityData.latitude,
                        opportunityData.longitude,
                        selectedLanguage
                      );
                      setFieldValue("location", result);
                    } catch (error) {
                      console.error("Error fetching address:", error);
                    }
                  };
                  getAddress();
                }
              }, [
                opportunityData?.latitude,
                opportunityData?.longitude,
                selectedLanguage,
                setFieldValue,
              ]);

              return (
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
                        disabled={learningTypeLoading}
                      />
                      <DatePickerInput
                        name="dueDate"
                        label={t("COMMON.DUE_DATE")}
                        rmdpClassname="placeholder-primary-5"
                        minDate={new Date()} // Restrict to future dates
                      />
                    </div>
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0 xss:pt-0">
                    <DatePickerInput
                      name="startDate"
                      label={t("COMMON.START_DATE")}
                      rmdpClassname="placeholder-primary-5"
                      minDate={new Date()} // Restrict to future dates
                    />
                    <DatePickerInput
                      name="endDate"
                      label={t("COMMON.END_DATE")}
                      rmdpClassname="placeholder-primary-5"
                      minDate={new Date()} // Restrict to future dates
                    />
                    <Input
                      name="participantsNeeded"
                      label={t("COMMON.PARTICIPANTS_NEEDED")}
                      type="text"
                    />
                    <Input name="age" label={t("COMMON.AGE")} type="text" />
                  </div>
                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                    <TimepickerInput
                      name="startTime"
                      label={t("COMMON.START_TIME")}
                      className="w-full"
                    />
                    <TimepickerInput
                      name="endTime"
                      label={t("COMMON.END_TIME")}
                      className="w-full"
                    />
                    <SelectInput
                      name="learnServeFormat"
                      label={t("COMMON.FORMAT")}
                      options={learnServeFormatOptions}
                      onChange={(selectedOption: any) => {
                        const selectedId = selectedOption?.value || ""; // Get the selected ID
                        const selectedLabel =
                          learnServeFormatOptions.find(
                            (option: any) => option.value === selectedId
                          )?.label || ""; // Get the corresponding label (value_ar or value_en)
                        setFieldValue("learnServeFormat", selectedId); // Pass the ID in the payload

                        // Handle conditional logic for fields
                        if (
                          selectedLabel ===
                          (selectedLanguage === "ar" ? "شخصيًا" : "In-person") // Arabic or English
                        ) {
                          setFieldValue("meetingLink", ""); // Clear Zoom Link
                          setFieldTouched("meetingLink", false);
                        } else if (
                          selectedLabel ===
                          (selectedLanguage === "ar"
                            ? "عبر الإنترنت"
                            : "Online") // Arabic or English
                        ) {
                          setFieldValue("location", ""); // Clear Location
                          setFieldTouched("location", false);
                        }
                      }}
                      disabled={learnServeFormatLoading}
                    />
                    <Input
                      name="meetingLink"
                      label={t("COMMON.MEETING.LINK")}
                      type="text"
                      disabled={
                        values.learnServeFormat ===
                        learnServeFormatOptions.find(
                          (opt: any) =>
                            opt.label ===
                            (selectedLanguage === "ar" ? "شخصيًا" : "In-person")
                        )?.value
                      }
                    />
                  </div>

                  <div className="flex gap-6 mobilescreen:gap-0 mobilescreen:flex-col miniscreen:flex-col miniscreen:gap-0">
                    {/* Left side: Location field */}
                    <div className="w-full">
                      {values.learnServeFormat !==
                      learnServeFormatOptions.find(
                        (opt: any) =>
                          opt.label ===
                          (selectedLanguage === "ar"
                            ? "عبر الإنترنت"
                            : "Online")
                      )?.value ? (
                        <AutocompleteInput
                          name="location"
                          label={t("COMMON.LOCATION")}
                          value={values.location}
                          onChange={(val) => setFieldValue("location", val)}
                          onLatChange={(lat) => setFieldValue("latitude", lat)}
                          onLngChange={(lng) => setFieldValue("longitude", lng)}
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

                    {/* Right side: Certificate type and preview */}
                    <div className="w-full">
                      <div
                        className={
                          values.certificateType ===
                          certificateTypeOptions.find(
                            (opt: any) =>
                              opt.label === "Forsa Certificate" ||
                              opt.label === "شهادة فرصة"
                          )?.value
                            ? "flex gap-6 xss:gap-0 xss:flex-col"
                            : ""
                        }
                      >
                        <div
                          className={
                            values.certificateType ===
                            certificateTypeOptions.find(
                              (opt: any) =>
                                opt.label === "Forsa Certificate" ||
                                opt.label === "شهادة فرصة"
                            )?.value
                              ? "w-1/2 xss:w-full"
                              : "w-full"
                          }
                        >
                          <SelectInput
                            name="certificateType"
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
                        </div>

                        {/* Preview certificate link shown only for Forsa Certificate type */}
                        {values.certificateType ===
                          certificateTypeOptions.find(
                            (opt: any) =>
                              opt.label === "Forsa Certificate" ||
                              opt.label === "شهادة فرصة"
                          )?.value && (
                          <div className="w-1/2 xss:w-full flex items-center">
                            <p className="text-primary-5 xss:text-center xss:pb-4 xss:pt-0 xss:ml-3">
                              <a className="border-b border-primary-5 font-bold text-lg cursor-pointer relative bottom-[8px] xss:bottom-[3px]">
                                {t("COMMON.PREVIEW.CERTIFICATE")}
                              </a>
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="p-4  w-[48.6%] mobilescreen:w-full mb-4 border border-gray-200 rounded-2xl bg-indigo-900/[0.03]">
                    <label className="block text-primary-5 font-medium mb-2">
                      {t("COMMON.NATIONALITY")}
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center">
                        <label
                          className="flex items-center cursor-pointer"
                          htmlFor="kuwaitis"
                        >
                          <div className="relative inline-flex items-center justify-center w-[22px] h-[22px] rounded-full border border-primary-5">
                            {selectedNationality === "Kuwaitis" && (
                              <div className="w-3 h-3 rounded-full bg-primary-5"></div>
                            )}
                          </div>
                          <input
                            type="radio"
                            id="kuwaitis"
                            name="nationality"
                            value="Kuwaitis"
                            checked={selectedNationality === "Kuwaitis"}
                            onChange={handleNationalityChange}
                            className="sr-only" // Visually hidden but still accessible
                          />
                          <span className="ml-2 text-primary-5">
                            {t("COMMON.KUWAITIS")}
                          </span>
                        </label>
                      </div>
                      <div className="flex items-center">
                        <label
                          className="flex items-center cursor-pointer"
                          htmlFor="all-nationality"
                        >
                          <div className="relative inline-flex items-center justify-center w-[22px] h-[22px] rounded-full border border-primary-5">
                            {selectedNationality === "ALL Nationality" && (
                              <div className="w-3 h-3  rounded-full bg-primary-5"></div>
                            )}
                          </div>
                          <input
                            type="radio"
                            id="all-nationality"
                            name="nationality"
                            value="ALL Nationality"
                            checked={selectedNationality === "ALL Nationality"}
                            onChange={handleNationalityChange}
                            className="sr-only" // Visually hidden but still accessible
                          />
                          <span className="ml-2 text-primary-5">
                            {t("COMMON.ALL.NATIONALITY")}
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="descritpionitm">
                    <Field
                      name="description"
                      label={t("COMMON.DESCRIPTION")}
                      placeholder={t("COMMON.DESCRIPTION")}
                      component={RichTextEditor}
                    />
                  </div>
                  <InterestTagsInput
                    name="tags"
                    label={t("COMMON.ENTER_TAGS")}
                    setFieldValue={setFieldValue}
                    values={values.tags}
                    setFieldTouched={setFieldTouched}
                    errors={errors.tags}
                    touched={touched.tags}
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
                              className="w-[40%] mobilescreen:w-full mb-0"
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
                              onInputChange={(value) => setSearchTerm(value)}
                              onMenuScrollToBottom={handleMenuScroll}
                              disabled={sponsorsLoading}
                              onChange={(selectedOption) =>
                                setFieldValue(
                                  `sponsors[${index}].sponsorId`,
                                  selectedOption?.value || ""
                                )
                              }
                            />
                            <UploadDocument
                              name={`sponsors[${index}].sponsorImage`}
                              label={t("COMMON.UPLOAD_SPONSOR_IMAGE")}
                              accept="image/jpeg, image/png"
                              multiple={false}
                              setFieldValue={setFieldValue}
                              existingFiles={modifiedSponsorImages
                                .filter(
                                  (s) =>
                                    s.id ===
                                    opportunityData?.opportunity_sponsor_images[
                                      index
                                    ]?.id
                                )
                                .map((s) => ({ id: s.id, image: s.image }))}
                              onRemove={(indexToRemove, isExisting) =>
                                handleRemoveExistingFile(
                                  indexToRemove,
                                  isExisting,
                                  "sponsors",
                                  setFieldValue,
                                  values
                                )
                              }
                              onChange={(
                                event: React.ChangeEvent<HTMLInputElement>
                              ) => {
                                const file = event.target.files
                                  ? event.target.files[0]
                                  : null;
                                setFieldValue(
                                  `sponsors[${index}].sponsorImage`,
                                  file
                                );
                              }}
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
                      instructions={[t("COMMON.MAX_FILE_SIZE")]}
                      multiple={true}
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
                      onChange={(
                        event: React.ChangeEvent<HTMLInputElement>
                      ) => {
                        event.preventDefault();
                        const newFiles = event.target.files
                          ? Array.from(event.target.files)
                          : [];
                        const currentFiles = Array.isArray(
                          values.opportunity_images
                        )
                          ? values.opportunity_images
                          : [];
                        const updatedFiles = [...currentFiles, ...newFiles];
                        setFieldValue("opportunity_images", updatedFiles);
                      }}
                    />
                  </div>

                  <div className="flex justify-center 2xl:pt-[70px] laptopmain:2xl:pt-[40px] laptop:pt-[40px] pt-[40px]">
                    <Button
                      type="submit"
                      variant="primary"
                      size="medium"
                      disabled={createLearnServeOpportunityLoading}
                    >
                      {t("COMMON.NEXT")}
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

export default LearnServeForm;
