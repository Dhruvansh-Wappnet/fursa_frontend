import { Formik, Form, FormikHelpers } from "formik";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { formatDateToYYYYMMDD } from "../../../helpers/HelperFunctions";
import ModalInput from "../../../components/Inputs/Modalinput";
import TimepickerInput from "../../../components/Inputs/TimePicker";
import { Button } from "../../../components/Inputs/Button";
import DatePickerInput from "../../../components/Inputs/DateField";
import { addTimeSlot, updateTimeSlot } from "../../../store/timeSlotsSlice";
import { YupNumberOnly } from "../../../helpers/Schema";
import i18n from "../../../utils/i18n";
import { RootState } from "../../../store/store";

// Define TimeSlot interface (aligned with EventTimeSlotModal)
interface CreateTimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  participants_needed: number;
  event_start_date?: string;
  event_end_date?: string;
  event_start_time?: string;
  event_end_time?: string;
  isSaved : boolean;
}

interface CreateTimingProps {
  setOpenForm: () => void;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  editTimeSlot?: CreateTimeSlot | null;
  participantsNeeded: number;
  autoSetTimeOnClick?: boolean;
}

const parseDate = (dateString: string | undefined): Date | null => {
  if (!dateString) return null;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
};
// Pop-up modal
function EventCreateTimingModal({
  setOpenForm,
  startDate,
  endDate,
  startTime,
  endTime,
  editTimeSlot = null,
  participantsNeeded,
  autoSetTimeOnClick = true,
}: CreateTimingProps) {

  const { t } = useTranslation();
  const dispatch = useDispatch();
  const timeSlots = useSelector((state: RootState) => state.timeSlots.timeSlots);
  const isEditing = Boolean(editTimeSlot);

  const eventStartDate = useMemo(() => {
    return parseDate(startDate);
  }, [isEditing, editTimeSlot, startDate]);

  const eventEndDate = useMemo(() => {
    return parseDate(endDate);
  }, [isEditing, editTimeSlot, endDate]);

  // Calculate the total needed participants from existing time slots
  const totalNeeded = useMemo(() => {
    return timeSlots.reduce((sum, slot) => {
      // Exclude the current time slot being edited from the sum
      if (isEditing && editTimeSlot && slot.id === editTimeSlot.id) {
        return sum;
      }
      return sum + (slot.participants_needed || 0);
    }, 0);
  }, [timeSlots, isEditing, editTimeSlot]);

  // Calculate remaining participants
  const remainingParticipants = useMemo(() => {
    return Math.max(0, participantsNeeded - totalNeeded);
  }, [participantsNeeded, totalNeeded]);

  useEffect(() => {
    if (eventStartDate && eventEndDate) {
    }
    if (isEditing && editTimeSlot) {
    }
  }, [
    startDate,
    endDate,
    startTime,
    endTime,
    editTimeSlot,
    isEditing,
    eventStartDate,
    eventEndDate,
  ]);

  const parseTimeString = (timeString: string) => {
    if (!timeString) return { hours: 0, minutes: 0 };
    const [hours, minutes] = timeString.split(":").map(Number);
    return { hours, minutes };
  };

  const eventStartTime = useMemo(() => {
    return parseTimeString(startTime);
  }, [isEditing, editTimeSlot, startTime]);

  const eventEndTime = useMemo(() => {
    return parseTimeString(endTime);
  }, [isEditing, editTimeSlot, endTime]);

  let initialDate: string;
  if (editTimeSlot) {
    const editSlotDate = editTimeSlot ? new Date(editTimeSlot.date) : null;
    if (
      editSlotDate &&
      eventStartDate &&
      eventEndDate &&
      editSlotDate >= eventStartDate &&
      editSlotDate <= eventEndDate
    ) {
      initialDate = formatDateToYYYYMMDD(editTimeSlot.date);
    } else {
      initialDate = editTimeSlot.event_start_date || startDate;
    }
  } else {
    initialDate = startDate || "";
  }

  const initialValues = {
    date: initialDate,
    startTime: editTimeSlot ? editTimeSlot.start_time.slice(0, 5) : (autoSetTimeOnClick ? startTime?.slice(0, 5) : ""),
    endTime: editTimeSlot && editTimeSlot.end_time ? editTimeSlot.end_time.slice(0, 5) : (autoSetTimeOnClick ? endTime?.slice(0, 5) : ""),
    needed: editTimeSlot ? String(editTimeSlot.participants_needed) : "",
  };

  const validationSchema = Yup.object({
    date: Yup.date()
      .required("Date is required")
      .test(
        "is-within-event-date-range",
        i18n.t("COMMON.DATE_WITHIN_RANGE"),
        function (value) {
          if (!value || !eventStartDate || !eventEndDate) return false;

          const selectedDate = new Date(value);
          selectedDate.setHours(0, 0, 0, 0);

          const startDateClone = new Date(eventStartDate);
          startDateClone.setHours(0, 0, 0, 0);
          const endDateClone = new Date(eventEndDate);
          endDateClone.setHours(0, 0, 0, 0);

          return selectedDate >= startDateClone && selectedDate <= endDateClone;
        }
      ),

    startTime: Yup.string()
      .required("Start time is required")
      .test(
        "start-time-in-event-range",
        i18n.t("COMMON.START_TIME_WITHIN_RANGE"),
        function (value) {
          if (!value || !eventStartTime || !eventEndTime) return false;

          const [startHour, startMinute] = value.split(":").map(Number);
          const startTotal = startHour * 60 + startMinute;

          const eventStartMinutes = eventStartTime.hours * 60 + eventStartTime.minutes;
          const eventEndMinutes = eventEndTime.hours * 60 + eventEndTime.minutes;

          return startTotal >= eventStartMinutes && startTotal <= eventEndMinutes;
        }
      ),

    endTime: Yup.string()
      .required("End time is required")
      .test(
        "end-time-in-event-range",
        i18n.t("COMMON.END_TIME_WITHIN_RANGE"),
        function (value) {
          if (!value || !eventStartTime || !eventEndTime) return false;

          const [endHour, endMinute] = value.split(":").map(Number);
          const endTotal = endHour * 60 + endMinute;

          const eventStartMinutes = eventStartTime.hours * 60 + eventStartTime.minutes;
          const eventEndMinutes = eventEndTime.hours * 60 + eventEndTime.minutes;

          return endTotal >= eventStartMinutes && endTotal <= eventEndMinutes;
        }
      )
      .test(
        "end-after-start",
        i18n.t("COMMON.END_TIME_AFTER_START"),
        function (value) {
          const startTime = this.parent.startTime;
          if (!startTime || !value) return false;

          const [startHour, startMinute] = startTime.split(":").map(Number);
          const [endHour, endMinute] = value.split(":").map(Number);

          const start = startHour * 60 + startMinute;
          const end = endHour * 60 + endMinute;

          return end > start;
        }
      ),

    needed: YupNumberOnly.test(
      "max-participants",
      i18n.t("COMMON.MAX_PARTICIPANTS_EXCEEDED", { max: remainingParticipants }),
      function (value) {
        if (!value) return false;
        const needed = parseInt(value, 10);
        return needed <= remainingParticipants;
      }
    ),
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
      const formattedEndTime = values.endTime + ":00";

      const timeSlot: CreateTimeSlot = {
        id: isEditing && editTimeSlot ? editTimeSlot.id : Date.now(),
        date: formattedDate,
        start_time: formattedStartTime,
        end_time: formattedEndTime,
        participants_needed: parseInt(values.needed),
        event_start_date: startDate,
        event_end_date: endDate,
        event_start_time: startTime,
        event_end_time: endTime,
        isSaved : false,
      };

      if (isEditing && editTimeSlot) {
        dispatch(updateTimeSlot(timeSlot));
        toast.success(t("COMMON.TOAST.UPDATE_TIME_SLOT_SUCCESS"));
      } else {
        dispatch(addTimeSlot(timeSlot));
      }

      resetForm();
      setOpenForm();
    } catch (error: any) {
      toast.error(t("COMMON.TOAST.CREATE_TIME_SLOT_FAILED"));
    }
  };

  const datePickerMinDate = eventStartDate;
  const datePickerMaxDate = eventEndDate;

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
            <div className="grid grid-cols-2 mobilescreen:grid-cols-1 md:grid-cols-2 gap-6 mobilescreen:gap-x-6 mobilescreen:gap-y-0 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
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
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
                  {t("COMMON.NEEDED")}
                </p>
                <ModalInput
                  name="needed"
                  placeholder={t("COMMON.NEEDED")}
                  type="tel"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 mobilescreen:grid-cols-1 md:grid-cols-2 gap-6 mobilescreen:gap-x-6 mobilescreen:gap-y-0 relative selectfiled">
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
                  {t("COMMON.START_TIME")}
                </p>
                <TimepickerInput
                  name="startTime"
                  label={t("COMMON.START_TIME")}
                  className="w-full"
                />
              </div>
              <div>
                <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-3 mobilescreen:pb-1">
                  {t("COMMON.END_TIME")}
                </p>
                <TimepickerInput
                  name="endTime"
                  label={t("COMMON.END_TIME")}
                  className="w-full"
                />
              </div>
            </div>
            <div className="flex xss:flex-col justify-center w-full gap-5 mt-4">
              <Button
                variant="primary"
                type="submit"
                size="medium"
                disabled={!isEditing && (!dirty || !isValid)}
                className="xss:!w-full"
              >
                {isEditing ? t("COMMON.SAVE") : t("COMMON.SUBMIT")}
              </Button>
              <Button
                variant="secondary"
                size="medium"
                type="button"
                className="xss:!w-full"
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

export default EventCreateTimingModal;