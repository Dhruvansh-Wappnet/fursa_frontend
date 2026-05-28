// components/AddToPhoneCalendar.tsx
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/LanguageContext";
import {
  VolunteerOpportunityData,
  EventData,
  LearnServeOpportunityData,
} from "../lib/Types/commonTypes";
import { toast } from "sonner";
import { useUploadICSFileMutation } from "../services/authService";

type CalendarPayload =
  | VolunteerOpportunityData
  | EventData
  | LearnServeOpportunityData;

const AddToCalendar = ({ payload }: { payload: CalendarPayload }) => {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [uploadICSFile] = useUploadICSFileMutation(); 

  const isIPad = () => {
    return (
      navigator.userAgent.includes("iPad") ||
      (navigator.userAgent.includes("Macintosh") && "ontouchend" in document)
    );
  };

  const handleDownloadICS = async () => {
    const title =
      selectedLanguage === "ar" ? payload?.title_ar : payload?.title_en;

    const location =
      selectedLanguage === "ar" ? payload?.location_ar : payload?.location_en;

    let startTime = payload.start_time;
    let endTime = payload.end_time;

    if (startTime.split(":").length === 2) startTime += ":00";
    if (endTime.split(":").length === 2) endTime += ":00";

    const startDate = new Date(`${payload.start_date}T${startTime}`);
    const endDate = new Date(`${payload.end_date}T${endTime}`);

    const formatICSDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const formattedStart = formatICSDate(startDate);
    const formattedEnd = formatICSDate(endDate);
    // const dtstamp = formatICSDate(new Date());
    // const uid = `${Date.now()}@myapp.com`;

    const icsContent = `
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MyApp//EN
CALSCALE:GREGORIAN
BEGIN:VEVENT
SUMMARY:${title}
LOCATION:${location}
DTSTART:${formattedStart}
DTEND:${formattedEnd}
END:VEVENT
END:VCALENDAR
`.trim();

    // ---- iPad-specific logic ----
    if (isIPad()) {
      try {
        const file = new File(
          [icsContent],
          `${title?.replace(/\s+/g, "_") || "event"}.ics`,
          { type: "text/calendar" }
        );

        const formData = new FormData();
        formData.append("ics_file", file); // must match backend key

        // Call the mutation or API handler
        const data = await uploadICSFile(formData).unwrap(); // Ensure this returns: { webcal_url: "...", file_url: "..." }
        if (!data?.data?.file_url) {
          throw new Error("File URL not returned");
        }

        // ✅ Redirect to open in Calendar app
        window.location.href = data.data.file_url;
      } catch (err) {
        console.error("ICS upload failed:", err);
        toast.error(t("COMMON.CALENDAR_ERROR_MESSAGE") || "Calendar error");
      }
    } else {
      // ---- Default: download .ics file locally ----
      const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${title?.replace(/\s+/g, "_") || "event"}.ics`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success(t("COMMON.CALENDAR_TOAST_MESSAGE"));
    }
  };

  return (
    <button
      className="2xl:text-xl lg:text-base text-base font-bold text-primary-5 border-b border-primary-5 xsmall:text-[13px]"
      onClick={handleDownloadICS}
    >
      {t("COMMON.ADD_TO_CALENDAR")}
    </button>
  );
};

export default AddToCalendar;


// components/AddToPhoneCalendar.tsx
// import { useTranslation } from "react-i18next";
// import { useLanguage } from "../context/LanguageContext";
// import {
//   VolunteerOpportunityData,
//   EventData,
//   LearnServeOpportunityData,
// } from "../lib/Types/commonTypes";
// import { toast } from "sonner";

// type CalendarPayload =
//   | VolunteerOpportunityData
//   | EventData
//   | LearnServeOpportunityData;

// const AddToCalendar = ({ payload }: { payload: CalendarPayload }) => {
//   const { t } = useTranslation();
//   const { selectedLanguage } = useLanguage();

//   const handleDownloadICS = () => {
//     const title =
//       selectedLanguage === "ar" ? payload?.title_ar : payload?.title_en;

//     const location =
//       selectedLanguage === "ar" ? payload?.location_ar : payload?.location_en;

//     let startTime = payload.start_time;
//     let endTime = payload.end_time;

//     if (startTime.split(":").length === 2) startTime += ":00";
//     if (endTime.split(":").length === 2) endTime += ":00";

//     const startDate = new Date(`${payload.start_date}T${startTime}`);
//     const endDate = new Date(`${payload.end_date}T${endTime}`);

//     const formatICSDate = (date: Date) => {
//       return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
//     };

//     const formattedStart = formatICSDate(startDate);
//     const formattedEnd = formatICSDate(endDate);

//     let description = "";
//     if ("description_en" in payload && "description_ar" in payload) {
//       description =
//         selectedLanguage === "ar"
//           ? payload.description_ar || ""
//           : payload.description_en || "";
//     }

//     const icsContent = `
// BEGIN:VCALENDAR
// VERSION:2.0
// PRODID:-//MyApp//EN
// CALSCALE:GREGORIAN
// BEGIN:VEVENT
// SUMMARY:${title}
// DESCRIPTION:${description}
// LOCATION:${location}
// DTSTART:${formattedStart}
// DTEND:${formattedEnd}
// END:VEVENT
// END:VCALENDAR
// `.trim();

//     const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
//     const url = URL.createObjectURL(blob);
//     const link = document.createElement("a");
//     link.href = url;
//     link.download = `${title?.replace(/\s+/g, "_") || "event"}.ics`;
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//     URL.revokeObjectURL(url);
//     toast.success(t("COMMON.CALENDAR_TOAST_MESSAGE"));
//   };

//   return (
//     <button
//       className="2xl:text-xl lg:text-base text-base font-bold text-primary-5 border-b border-primary-5 xsmall:text-sm"
//       onClick={handleDownloadICS}
//     >
//       {t("COMMON.ADD_TO_CALENDAR")}
//     </button>
//   );
// };

// export default AddToCalendar;
