import { Formik, Form, FormikHelpers } from "formik";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import ModalInput from "../../../../components/Inputs/Modalinput";
import DatePickerInput from "../../../../components/Inputs/DateField";
import TimepickerInput from "../../../../components/Inputs/TimePicker";
import {
  useCreateTimeSlotMutation,
  useUpdateTimeSlotMutation,
} from "../../../../services/authService";
import { toast } from "sonner";
import { Button } from "../../../../components/Inputs/Button";
import { formatDateToYYYYMMDD } from "../../../../helpers/HelperFunctions";
import { useEffect, useMemo } from "react";
import { useLanguage } from "../../../../context/LanguageContext";

// Define TimeSlot interface for type safety
interface CreateTimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string | null;
  needed: number;
  opportunity: number;
  opportunity_start_date?: string;
  opportunity_end_date?: string;
  opportunity_start_time?: string;
  opportunity_end_time?: string;
}

interface CreateTimingProps {
  opportunityId: number;
  setOpenForm: () => void;
  refetch: () => void;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  editTimeSlot?: CreateTimeSlot | null;
}

// Utility function to parse and validate dates
const parseDate = (dateString: string | undefined): Date | null => {
  if (!dateString) return null;
  const date = new Date(dateString);
  
  return isNaN(date.getTime()) ? null : date;
};

function CreateTiming({
  opportunityId,
  setOpenForm,
  refetch,
  startDate,
  endDate,
  startTime,
  endTime,
  editTimeSlot = null,
}: CreateTimingProps) {
  const { t } = useTranslation();
  const [createTimeSlot, { isLoading: createLoading }] =
    useCreateTimeSlotMutation();
  const [updateTimeSlot, { isLoading: updateLoading }] =
    useUpdateTimeSlotMutation();
  const { selectedLanguage } = useLanguage();

  const isEditing = Boolean(editTimeSlot);
  const isLoading = createLoading || updateLoading;

  // Parse dates for validation using useMemo to ensure consistent values
  // If editing a time slot and it has opportunity_start_date and opportunity_end_date, use those
  // Otherwise fall back to the props (startDate and endDate)
  const opportunityStartDate = useMemo(() => {
    if (isEditing && editTimeSlot?.opportunity_start_date) {
      return parseDate(editTimeSlot.opportunity_start_date);
    }
    return parseDate(startDate);
  }, [isEditing, editTimeSlot, startDate]);

  const opportunityEndDate = useMemo(() => {
    if (isEditing && editTimeSlot?.opportunity_end_date) {
      return parseDate(editTimeSlot.opportunity_end_date);
    }
    return parseDate(endDate);
  }, [isEditing, editTimeSlot, endDate]);

  // Log changes to props
  useEffect(() => {
    // Force consistent DatePicker min/max dates regardless of edit mode
    if (opportunityStartDate && opportunityEndDate) {
    }
    
    // CRITICAL: Make sure edit mode uses the same opportunity dates for validation as create mode
    if (isEditing && editTimeSlot) {
    }
  }, [
    opportunityId,
    startDate,
    endDate,
    startTime,
    endTime,
    editTimeSlot,
    isEditing,
    opportunityStartDate,
    opportunityEndDate
  ]);

  // Extract hours and minutes from time strings (format: "HH:MM:SS")
  const parseTimeString = (timeString: string) => {
    if (!timeString) return { hours: 0, minutes: 0 };
    const [hours, minutes] = timeString.split(":").map(Number);
    return { hours, minutes };
  };

  // Use opportunity_start_time and opportunity_end_time from the time slot when in edit mode
  // Otherwise, fall back to the props (startTime and endTime)
  const oppStartTime = useMemo(() => {
    if (isEditing && editTimeSlot?.opportunity_start_time) {
      return parseTimeString(editTimeSlot.opportunity_start_time);
    }
    return parseTimeString(startTime);
  }, [isEditing, editTimeSlot, startTime]);
  
  const oppEndTime = useMemo(() => {
    if (isEditing && editTimeSlot?.opportunity_end_time) {
      return parseTimeString(editTimeSlot.opportunity_end_time);
    }
    return parseTimeString(endTime);
  }, [isEditing, editTimeSlot, endTime]);

  // Initialize form values - for edit mode ensure the date falls within opportunity constraints
  let initialDate: string;

  if (editTimeSlot) {
    // When editing, make sure the date is within opportunity's date range
    const editSlotDate = editTimeSlot ? new Date(editTimeSlot.date) : null;
    
    if (editSlotDate && opportunityStartDate && opportunityEndDate && 
        editSlotDate >= opportunityStartDate && editSlotDate <= opportunityEndDate) {
      // If editTimeSlot date is within opportunity date range, use it
      initialDate = formatDateToYYYYMMDD(editTimeSlot.date);
    } else {
      // If not within range, use opportunity start date instead
      // Use the opportunity_start_date from time slot if available, otherwise fall back to prop
      initialDate = editTimeSlot.opportunity_start_date || startDate;
    }
  } else {
    // For create mode, use opportunity start date
    initialDate = startDate || "";
  }

  const initialValues = {
    date: initialDate,
    startTime: editTimeSlot ? editTimeSlot.start_time.slice(0, 5) : "",
    endTime: editTimeSlot && editTimeSlot.end_time ? editTimeSlot.end_time.slice(0, 5) : "",
    needed: editTimeSlot ? String(editTimeSlot.needed) : "",
  };


  // Validation schema
  const validationSchema = Yup.object({
    date: Yup.date()
      .required("Date is required")
      .test(
        "is-within-opportunity-range",
        "Date must be within the opportunity's start and end dates",
        function (value) {
          if (!value || !opportunityStartDate || !opportunityEndDate) {
            console.warn("Date validation skipped due to missing data:", {
              value,
              opportunityStartDate,
              opportunityEndDate,
              usingTimeSlotOpportunityDates: Boolean(isEditing && editTimeSlot?.opportunity_start_date)
            });
            return false;
          }

          const selectedDate = new Date(value);
          selectedDate.setHours(0, 0, 0, 0);
          const startDateClone = new Date(opportunityStartDate);
          startDateClone.setHours(0, 0, 0, 0);
          const endDateClone = new Date(opportunityEndDate);
          endDateClone.setHours(0, 0, 0, 0);

          const isValid = selectedDate >= startDateClone && selectedDate <= endDateClone;
          if (!isValid) {
            console.warn(`Date validation failed: Selected date (${selectedDate.toISOString()}) is outside opportunity range (${startDateClone.toISOString()} - ${endDateClone.toISOString()})`);
          }

          return isValid;
        }
      ),
    startTime: Yup.string()
      .required("Start time is required")
      .test(
        "is-within-opportunity-time-range",
        "Time must be within the opportunity's start and end times",
        function (value) {
          if (!value || !startTime || !endTime) {
            console.warn("Time validation skipped due to missing data:", {
              value,
              startTime,
              endTime,
              usingTimeSlotOpportunityTimes: Boolean(isEditing && editTimeSlot?.opportunity_start_time)
            });
            return false;
          }

          const selectedDate = this.parent.date ? new Date(this.parent.date) : null;
          if (!selectedDate || !opportunityStartDate || !opportunityEndDate) {
            console.warn("Time validation skipped due to missing date data");
            return false;
          }

          const [hours, minutes] = value.split(":").map(Number);
          const totalMinutesSelected = hours * 60 + minutes;

          if (selectedDate.toDateString() === opportunityStartDate.toDateString()) {
            const totalMinutesStart = oppStartTime.hours * 60 + oppStartTime.minutes;
            const isValid = totalMinutesSelected >= totalMinutesStart;
            return isValid;
          }

          if (selectedDate.toDateString() === opportunityEndDate.toDateString()) {
            const totalMinutesEnd = oppEndTime.hours * 60 + oppEndTime.minutes;
            const isValid = totalMinutesSelected <= totalMinutesEnd;            
            return isValid;
          }

          return true;
        }
      ),
    endTime: Yup.string()
      .required("End time is required")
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
    needed: Yup.number().required("Number of participants is required").min(1),
  });

  const handleSubmit = async (
    values: typeof initialValues,
    { resetForm }: FormikHelpers<typeof initialValues>
  ) => {
    try {
      const formattedDate = formatDateToYYYYMMDD(values.date);
      if (!formattedDate) {
        toast.error(t("COMMON.INVALID_DATE_FORMAT"));
        return;
      }

      const formattedStartTime = values.startTime + ":00";
      const formattedEndTime = values.endTime + ":00";        if (isEditing && editTimeSlot) {
          if (!editTimeSlot.id) {
            toast.error(t("COMMON.TOAST.MISSING_TIME_SLOT_ID"));
            return;
          }

          const updateData = {
            opportunity: opportunityId,
            participants_needed: parseInt(values.needed),
            date: formattedDate,
            start_time: formattedStartTime,
            end_time: formattedEndTime
          };

        await updateTimeSlot({
          id: editTimeSlot.id,
          opportunity_id: opportunityId,
          data: updateData,
        }).unwrap();

        toast.success(t("COMMON.TOAST.UPDATE_TIME_SLOT_SUCCESS"));
      } else {
        const timeSlotData = {
          opportunity: opportunityId,
          date: formattedDate,
          start_time: formattedStartTime,
          end_time: formattedEndTime,
          participants_needed: parseInt(values.needed),
        };

        await createTimeSlot(timeSlotData).unwrap();
        toast.success(t("COMMON.TOAST.CREATE_TIME_SLOT_SUCCESS"));
      }

      resetForm();
      setOpenForm();
      refetch();
    } catch (error: any) {
      if (error?.data?.errors && Object.keys(error.data.errors).length > 0) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage = errors[key][selectedLanguage] || t("COMMON.TOAST.CREATE_TIME_SLOT_FAILED");
          toast.error(errorMessage);
        });
      } else if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error?.data?.[`message_${selectedLanguage}`] ||
            t("COMMON.TOAST.CREATE_TIME_SLOT_FAILED")
        );
      } else {
        const errorMessage =
          error.data?.date?.[0] ||
          (isEditing
            ? t("COMMON.TOAST.UPDATE_TIME_SLOT_FAILED")
            : t("COMMON.TOAST.CREATE_TIME_SLOT_FAILED"));
        toast.error(errorMessage);
      }
    }
  };

  // Ensure consistent min/max dates for the DatePicker regardless of mode
  // IMPORTANT: Now we're using opportunity_start_date and opportunity_end_date from the time slot in edit mode
  const datePickerMinDate = opportunityStartDate; 
  const datePickerMaxDate = opportunityEndDate;

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize={true}
    >
      {({ dirty, isValid }) => (
        <div className="md:w-[100%] rounded-lg bg-white filtermodal">
          <Form id="createTimingForm">
            <div className="grid grid-cols-2 mobilescreen:grid-cols-1 md:grid-cols-2 gap-6 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-2">
                  {t("COMMON.SELECT_DATE")}
                </p>                
                <DatePickerInput
                  name="date"
                  label={t("COMMON.DATE")}
                  rmdpClassname="placeholder-primary-5"
                  enforceStartDate={datePickerMinDate ?? undefined}
                  maxDate={datePickerMaxDate ?? undefined}
                />
              </div>
              <div className="w-full">
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-2">
                  {t("COMMON.NEEDED")}
                </p>
                <ModalInput
                  name="needed"
                  placeholder={t("COMMON.NEEDED")}
                  type="tel"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 mobilescreen:grid-cols-1 md:grid-cols-2 gap-6 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-2">
                  {t("COMMON.START_TIME")}
                </p>
                <TimepickerInput
                  name="startTime"
                  label={t("COMMON.START_TIME")}
                  className="w-full"
                />
              </div>
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5 mobilescreen:pb-2">
                  {t("COMMON.END_TIME")}
                </p>
                <TimepickerInput
                  name="endTime"
                  label={t("COMMON.END_TIME")}
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex xss:flex-col justify-center w-full gap-5 mt-6">
              <Button
                variant="primary"
                type="submit"
                size="medium"
                disabled={
                  isLoading ||
                  (!isEditing && !dirty && !isValid) ||
                  (!isEditing && !isValid)
                }
                className="xss:!w-full"
              >
                {isEditing ? t("COMMON.SAVE") : t("COMMON.SUBMIT")}
              </Button>
              <Button
                variant="secondary"
                size="medium"
                type="button"
                className="xss:!w-full"
                disabled={isLoading}
                onClick={() => setOpenForm()}
              >
                {t("COMMON.CANCEL")}
              </Button>
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default CreateTiming;