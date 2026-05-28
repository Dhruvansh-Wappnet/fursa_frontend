import { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import { useTranslation } from "react-i18next";
import * as Yup from "yup";
import { Button } from "../../../../components/Inputs/Button";
// import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ConsultationTimeSlot } from "../../../../lib/Types/authTypes";
import {
  useGetConsultationTimeSlotsQuery,
  useRegisterForLearnServeOpportunityMutation,
} from "../../../../services/authService";
import { useLanguage } from "../../../../context/LanguageContext";
import moment from "moment";
import Loader from "../../../../components/UI/Loader";
import SelectInput from "../../../../components/Inputs/SelectInput";
import { useNavigate } from "react-router-dom";

interface RegisterOnlineProps {
  onClose: () => void;
  opportunityId: string;
  opportunityDetails: {
    title_ar: string;
    title_en: string;
    start_date: string;
    isInPerson: boolean;
  };
}

interface FormValues {
  selectedSlotId?: number;
  dateSelector?: string;
}
// Pop-up modal
function RegisterOnline({
  onClose,
  opportunityId,
  opportunityDetails,
}: RegisterOnlineProps) {
  const { t } = useTranslation();
  // const navigate = useNavigate();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  // const { selectedLanguage } = useLanguage();
  const [_selectedSlot, setSelectedSlot] = useState<ConsultationTimeSlot | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Fetch time slots for the opportunity
  const {
    data: timeSlotResponse,
    isLoading,
    error,
  } = useGetConsultationTimeSlotsQuery(opportunityId);

  // Use the register learn serve opportunity mutation
  const [registerForLearnServeOpportunity, { isLoading: isRegistering }] =
    useRegisterForLearnServeOpportunityMutation();

  const initialValues: FormValues = {
    selectedSlotId: undefined,
    dateSelector: "",
  };
  const validationSchema = Yup.object({
    selectedSlotId: Yup.number().required(t("COMMON.SELECT_A_TIME")),
    dateSelector: Yup.string().required(t("COMMON.SELECT_A_DATE")),
  });

  const handleSubmit = async (values: FormValues) => {
    if (!values.selectedSlotId) return;

    try {
      // Make the API call to register for the learn serve opportunity with time slot
      await registerForLearnServeOpportunity({
        opportunity: opportunityId,
        time_slot_id: values.selectedSlotId,
      }).unwrap();

      toast.success(t("COMMON.TOAST.TIME_SLOT_REGISTRATION_SUCCESSFUL"));
      navigate("/register-now", {
        state: {
          ...opportunityDetails,
          islearnserve: true
        }
      });
      onClose();
      // navigate("/my-calendar");
    } catch (error: any) {
      if (error?.data?.errors && Object.keys(error.data.errors).length > 0) {
        const errors = error.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.TIME_SLOT_REGISTRATION_FAILED");
          toast.error(errorMessage);
        });
      } else if (error?.data?.message_en || error?.data?.message_ar) {
        toast.error(
          error?.data?.[`message_${selectedLanguage}`] ||
          t("COMMON.TOAST.TIME_SLOT_REGISTRATION_FAILED")
        );
      } else {
        toast.error(t("COMMON.TOAST.TIME_SLOT_REGISTRATION_FAILED"));
      }
    }
  };

  // Extract time slots from the response
  const timeSlots: ConsultationTimeSlot[] = timeSlotResponse?.data || [];

  // Group time slots by date
  const timeSlotsByDate = timeSlots.reduce(
    (
      acc: Record<string, ConsultationTimeSlot[]>,
      slot: ConsultationTimeSlot
    ) => {
      const date = slot.date;
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(slot);
      return acc;
    },
    {}
  );

  // Get all dates
  const dates = Object.keys(timeSlotsByDate);

  // Find the earliest date from all available dates
  const getEarliestDate = (): string => {
    if (dates.length === 0) return "";
    return dates.sort(
      (a, b) => new Date(a).getTime() - new Date(b).getTime()
    )[0];
  };

  const earliestDate = getEarliestDate();

  // Initialize selected date with earliest date when data is loaded
  useEffect(() => {
    if (timeSlots.length > 0 && dates.length > 0 && !selectedDate) {
      setSelectedDate(earliestDate);
    }
  }, [timeSlots, dates, earliestDate]);

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = moment(dateString);
    const dayIndex = date.day(); // 0 = Sunday, 1 = Monday, etc.
    const monthIndex = date.month(); // 0 = January, 1 = February, etc.

    const daysInArabic = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const daysInEnglish = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const monthsInArabic = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    const monthsInEnglish = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const dayName = selectedLanguage === 'ar' ? daysInArabic[dayIndex] : daysInEnglish[dayIndex];
    const monthName = selectedLanguage === 'ar' ? monthsInArabic[monthIndex] : monthsInEnglish[monthIndex];
    const day = date.date();
    const year = date.year();

    return `${dayName}, ${monthName} ${day}, ${year}`;
  };

  // Format dates as options for SelectInput
  const getDateOptions = () => {
    if (!timeSlots || timeSlots.length === 0) return [];
    return dates.map((date) => ({
      label: formatDate(date),
      value: date,
    }));
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    const time = moment(timeString, "HH:mm:ss");
    const hour = time.hour();
    const minute = time.minute();
    const formattedMinute = minute < 10 ? `0${minute}` : minute;

    if (selectedLanguage === 'ar') {
      // Arabic time format with Arabic AM/PM
      const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      const period = hour < 12 ? 'ص' : 'م'; // ص for AM, م for PM
      return `${hour12}:${formattedMinute} ${period}`;
    } else {
      // English time format
      return time.format("h:mm a");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader />
        {/* <p className="ml-2">{t("COMMON.LOADING_TIME_SLOTS")}</p> */}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-red-500 py-8">
        {t("COMMON.TOAST.REGISTRATION_FAILED")}
      </div>
    );
  }

  if (!timeSlots || timeSlots.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        {t("COMMON.NO_TIME_SLOTS_AVAILABLE")}
      </div>
    );
  }

  return (
    <Formik
      initialValues={{
        ...initialValues,
        dateSelector: earliestDate,
      }}
      validationSchema={validationSchema}
      onSubmit={handleSubmit}
      enableReinitialize
    >
      {({ isSubmitting, setFieldValue, values, errors, touched }) => (
        <div className="md:w-[100%] rounded-lg bg-white filtermodal">
          <Form>
            {/* Date selector dropdown */}
            <div className="text-center pb-4 flex justify-center">
              <div
                className="inline-block"
                style={{ minWidth: "200px", maxWidth: "fit-content" }}
              >
                <SelectInput
                  name="dateSelector"
                  label=""
                  options={getDateOptions()}
                  className="mb-0"
                  isClearable={false}
                  onChange={(option) => {
                    if (option) {
                      setSelectedDate(option.value);
                      setFieldValue("dateSelector", option.value);
                    }
                  }}
                />
              </div>
            </div>

            <p className="text-primary-5 text-4xl font-bold pb-[20px] mobilescreen:pb-6 mobilescreen:text-[32px] smallscreen:text-[32px] text-center">
              {t("COMMON.SELECT_TIME")}
            </p>

            <div className="px-6 md:px-12">
              {selectedDate && (
                <div className="mb-4 flex justify-center">
                  <div
                    className={`grid ${timeSlotsByDate[selectedDate].length === 1
                        ? "grid-cols-1 justify-items-center"
                        : "grid-cols-1 md:grid-cols-2"
                      } gap-4`}
                  >
                    {timeSlotsByDate[selectedDate].map(
                      (slot: ConsultationTimeSlot) => {
                        const startTime = formatTime(slot.start_time);
                        const endTime = formatTime(slot.end_time);

                        return (
                          <div
                            key={slot.id}
                            className={`
                            rounded-[15px] py-4 px-8 cursor-pointer text-center h-[84px] mobilescreen:h-[65px] mobilescreen:w-[220px] w-[252px] flex items-center justify-center extrasmall:w-auto 
                            ${values.selectedSlotId === slot.id
                                ? "bg-primary-5 text-white extrasmall:text-base"
                                : "bg-[#EFF0F6] text-[#181822CC]/80 extrasmall:text-base"
                              }
                          `}
                            onClick={() => {
                              setSelectedSlot(slot);
                              setFieldValue("selectedSlotId", slot.id);
                            }}
                          >
                            <p className="text-lg mobilescreen:text-sm">
                              {`${startTime} - ${endTime}`}
                            </p>
                          </div>
                        );
                      }
                    )}
                  </div>
                </div>)}
              {(touched.selectedSlotId || isSubmitting) && errors.selectedSlotId && (
                <div className="text-red-500 text-sm text-center mt-2">
                  {t("COMMON.SELECT_A_TIME")}
                </div>
              )}

              <div className="flex justify-center mt-[30px]">
                <Button
                  type="submit"
                  variant="primary"
                  size="medium"
                  className="py-4 !bg-primary-5"
                  onClick={() => {
                    if (!values.selectedSlotId) {
                      setFieldValue('selectedSlotId', undefined, true);
                    }
                  }}
                  disabled={isSubmitting || isRegistering}
                >
                  {t("COMMON.CONFIRM")}
                </Button>
              </div>
            </div>
          </Form>
        </div>
      )}
    </Formik>
  );
}

export default RegisterOnline;
