import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Calendar,
  momentLocalizer,
  DateLocalizer,
  View as RBCView,
} from "react-big-calendar";
import moment, { Moment } from "moment";
import "react-big-calendar/lib/css/react-big-calendar.css";
import plusicn from "../../assets/calander/calnderplus.svg";
import leftarrow from "../../assets/calander/leftarrow.svg";
import rightarrow from "../../assets/calander/rightarrow.svg";
import brightarrow from "../../assets/calander/blackleftarrow.svg";
import bleftarrow from "../../assets/calander/blackrightarrow.svg";
import today from "../../assets/calander/today.svg";
import searchicn from "../../assets/calander/search.svg";
// import Title from "../../components/Title";
import { useGetCalendarEventsQuery } from "../../services/authService";
import { useLanguage } from "../../context/LanguageContext";
import { useNavigate } from "react-router-dom";
import { t } from "i18next";
import { Modal } from "../../components/Modal";

// Set up the localizer for moment
const localizer: DateLocalizer = momentLocalizer(moment);

interface EventResource {
  color: string;
  desc: string;
  type: string;
  status?: string;
  id: string;
}

interface CalendarEvent {
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  resource: EventResource;
}

interface DayWithEvent {
  date: string;
  color: string;
}

interface MiniCalendarDate {
  day: number | null;
  date: string | null;
  isCurrentMonth: boolean;
  isToday?: boolean;
  events?: DayWithEvent[];
}

interface Task {
  title: string;
  time: string;
  category: string;
  date?: string;
}

interface MyCalendarProps {}

const MyCalendar: React.FC<MyCalendarProps> = () => {
  const { selectedLanguage } = useLanguage();
  const isRTL: boolean = selectedLanguage === "ar";
  const navigate = useNavigate();
  const todayDate: Date = new Date();
  type CustomView = "day" | "week" | "month" | "year";
  const [view, setView] = useState<CustomView>("week");
  const [currentDate, setCurrentDate] = useState<Date>(todayDate);
  const [miniCalendarDate, setMiniCalendarDate] = useState<Date>(todayDate);
  const [miniCalendarDates, setMiniCalendarDates] = useState<
    MiniCalendarDate[]
  >([]);
  // Add ref for the calendar container to enable scrolling
  const calendarContainerRef = useRef<HTMLDivElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Calculate start and end of the month for the query
  const monthStart = moment(miniCalendarDate).startOf("month").toDate();
  const monthEnd = moment(miniCalendarDate).endOf("month").toDate();

  const weekStart = moment(miniCalendarDate).startOf("week").toDate();
  const weekEnd = moment(miniCalendarDate).endOf("week").toDate();

  const dayStart = moment(miniCalendarDate).startOf("day").toDate();
  const dayEnd = moment(miniCalendarDate).endOf("day").toDate();
  // Map view to time_range for the query
  const timeRange = view === "year" ? "year" : view;

  const [showEventModal, setShowEventModal] = useState(false);
  const [modalEvents, setModalEvents] = useState<CalendarEvent[]>([]);
  const [modalDate, setModalDate] = useState<Date | null>(null);

  // Fetch calendar events with time_range param
  const { data, isLoading, refetch } = useGetCalendarEventsQuery(
    {
      time_range: timeRange,
      search: debouncedSearch,
      start_date:
        timeRange !== "year"
          ? timeRange == "week"
            ? moment(weekStart).format("YYYY-MM-DD")
            : timeRange == "month"
            ? moment(monthStart).format("YYYY-MM-DD")
            : moment(dayStart).format("YYYY-MM-DD")
          : undefined,
      end_date:
        timeRange !== "year"
          ? timeRange == "week"
            ? moment(weekEnd).format("YYYY-MM-DD")
            : timeRange == "month"
            ? moment(monthEnd).format("YYYY-MM-DD")
            : moment(dayEnd).format("YYYY-MM-DD")
          : undefined,
    },
    { refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    refetch();
  }, [debouncedSearch, timeRange, miniCalendarDate]);

  // Scroll to today's date in week view when component loads or view changes
  useEffect(() => {
    const scrollToToday = () => {
      if (view === "week" && calendarContainerRef.current) {
        // Get today's day of week (0 = Sunday, 6 = Saturday)
        const today = new Date();
        const todayDayOfWeek = today.getDay();

        // Find all day columns in the calendar
        const dayColumns = calendarContainerRef.current.querySelectorAll(
          ".rbc-day-slot, .rbc-header"
        );

        // If we have columns and today is in the current week view
        if (dayColumns.length > 0 && todayDayOfWeek < dayColumns.length) {
          // Get the column for today
          const todayColumn = dayColumns[todayDayOfWeek];

          if (todayColumn) {
            // Calculate position to scroll to (center today's column in the viewport)
            const containerWidth = calendarContainerRef.current.clientWidth;
            const columnLeft = todayColumn.getBoundingClientRect().left;
            const columnWidth = todayColumn.clientWidth;
            const containerScrollLeft = calendarContainerRef.current.scrollLeft;

            // Calculate the scroll position that centers today's column
            const scrollTo =
              containerScrollLeft +
              columnLeft -
              containerWidth / 2 +
              columnWidth / 2;

            // Smooth scroll to the position
            calendarContainerRef.current.scrollTo({
              left: scrollTo,
              behavior: "smooth",
            });
          }
        }
      }
    };

    // Short timeout to ensure the calendar is fully rendered
    const timeoutId = setTimeout(scrollToToday, 300);
    return () => clearTimeout(timeoutId);
  }, [view, currentDate]);

  // Map API response to CalendarEvent[]
  const mapApiEventsToCalendarEvents = (
    apiEvents: any[],
    currentView: string
  ): CalendarEvent[] => {
    const events: CalendarEvent[] = [];
    apiEvents.forEach((event) => {
      let color = "#E0E0E0";
      if (event.type_en === "Opportunity") color = "#4DB6AC";
      if (
        event.type_en === "Class/Workshop" ||
        event.type_en === "Internship" ||
        event.type_en == "Course" ||
        event.type_en === "Consultation"
      )
        color = "#CDDC39";
      if (
        event.type_en === "Exhibition and Carnivals" ||
        event.type_en === "Camps" ||
        event.type_en === "Hub" ||
        event.type_en === "Sports Activities"
      )
        color = "#5271FF";
      if (
        event.opportunity_status &&
        event.opportunity_status.toLowerCase() === "completed"
      )
        color = "#BDBDBD";
      const title = isRTL ? event.title_ar : event.title_en;

      const startDate = moment(event.start_date, "YYYY-MM-DD");
      const endDate = moment(event.end_date, "YYYY-MM-DD");

      // For day/week view, create an event for each day in the range with the same time
      if (currentView === "day" || currentView === "week") {
        let current = startDate.clone();
        while (current.isSameOrBefore(endDate, "day")) {
          const eventStart = moment(
            `${current.format("YYYY-MM-DD")}T${event.start_time}`
          );
          const eventEnd = moment(
            `${current.format("YYYY-MM-DD")}T${event.end_time}`
          );
          events.push({
            title,
            start: eventStart.toDate(),
            end: eventEnd.toDate(),
            allDay: false,
            resource: {
              color,
              desc: `${t("COMMON.TYPE")}: ${
                isRTL ? event.type_ar : event.type_en
              }`,
              type: isRTL ? event.type_ar : event.type_en,
              status: event.opportunity_status,
              id: event.id,
            },
          });
          current.add(1, "day");
        }
      } else {
        // For month/year view, do not split
        const eventStart = moment(`${event.start_date}T${event.start_time}`);
        const eventEnd = moment(`${event.end_date}T${event.end_time}`);
        events.push({
          title,
          start: eventStart.toDate(),
          end: eventEnd.toDate(),
          allDay: false,
          resource: {
            color,
            desc: `${t("COMMON.TYPE")}: ${
              isRTL ? event.type_ar : event.type_en
            }`,
            type: isRTL ? event.type_ar : event.type_en,
            status: event.opportunity_status,
            id: event.id,
          },
        });
      }
    });
    return events;
  };

  // Use dynamic events from API
  const events: CalendarEvent[] = useMemo(() => {
    if (!data?.data) return [];
    return mapApiEventsToCalendarEvents(data.data, view);
  }, [data, isRTL, view]);

  // Handle event click for redirection
  const handleSelectEvent = (event: CalendarEvent) => {
    const eventType = event.resource.type;
    const eventId = event.resource.id;

    if (!eventId) {
      console.error("Event ID is missing:", event);
      return;
    }

    switch (eventType) {
      case "Opportunity":
        navigate(`/volunteer-event-detail/${eventId}`);
        break;
      case "Class/Workshop":
        navigate(`/learn-share-event-detail/${eventId}`);
        break;
      case "Internship":
        navigate(`/learn-share-event-detail/${eventId}`);
        break;
      case "Course":
        navigate(`/learn-share-event-detail/${eventId}`);
        break;
      case "Consultation":
        navigate(`/learn-share-event-detail/${eventId}`);
        break;
      case "Exhibition and Carnivals":
        navigate(`/event-details/${eventId}`);
        break;
      case "Camps":
        navigate(`/event-details/${eventId}`);
        break;
      case "Hub":
        navigate(`/event-details/${eventId}`);
        break;
      case "Sports Activities":
        navigate(`/event-details/${eventId}`);
        break;
      default:
        console.error("Unknown event type:", eventType);
    }
  };

  // Days with events for dots
  const daysWithEvents: DayWithEvent[] = events.reduce<DayWithEvent[]>(
    (acc, event) => {
      const date = moment(event.start).format("YYYY-MM-DD");
      if (!acc.some((item) => item.date === date)) {
        acc.push({
          date,
          color: event.resource.color,
        });
      }
      return acc;
    },
    []
  );

  // Generate dynamic tasks from events
  const upcomingTasks: Task[] = useMemo(() => {
    const today = moment();
    const tasks: Task[] = [];

    // Filter events for the next 7 days to match static version's scope
    const filteredEvents = events
      .filter((event) => {
        const eventDate = moment(event.start);
        return eventDate.isBetween(
          today,
          today.clone().add(7, "days"),
          "day",
          "[]"
        );
      })
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    filteredEvents.forEach((event) => {
      const eventDate = moment(event.start);
      let category: string;
      let date: string | undefined;

      if (eventDate.isSame(today, "day")) {
        category = "TODAY";
        date = eventDate.format("M/D/YYYY");
      } else if (eventDate.isSame(today.clone().add(1, "day"), "day")) {
        category = "TOMORROW";
        date = eventDate.format("M/D/YYYY");
      } else {
        category = eventDate.format("dddd").toUpperCase();
        date = eventDate.format("M/D/YYYY");
      }

      tasks.push({
        title: event.title,
        time: `${moment(event.start).format("h:mm A")} - ${moment(
          event.end
        ).format("h:mm A")}`,
        category,
        date,
      });
    });

    return tasks;
  }, [events]);

  // Group tasks by category
  const groupedTasks: Record<string, Task[]> = useMemo(() => {
    return upcomingTasks.reduce<Record<string, Task[]>>((acc, task) => {
      if (!acc[task.category]) {
        acc[task.category] = [];
      }
      acc[task.category].push(task);
      return acc;
    }, {});
  }, [upcomingTasks]);

  // Generate mini calendar dates
  useEffect(() => {
    const date: Moment = moment(miniCalendarDate);
    const month: number = date.month();
    const year: number = date.year();

    const firstDay: Moment = moment(new Date(year, month, 1));
    const firstDayOfWeek: number = firstDay.day();
    const daysInMonth: number = date.daysInMonth();

    const calendarDays: MiniCalendarDate[] = [];

    // Add empty slots
    for (let i = 0; i < firstDayOfWeek; i++) {
      calendarDays.push({
        day: null,
        date: null,
        isCurrentMonth: false,
      });
    }

    // Add days of current month
    for (let i = 1; i <= daysInMonth; i++) {
      const dayDate: Moment = moment(new Date(year, month, i));
      calendarDays.push({
        day: i,
        date: dayDate.format("YYYY-MM-DD"),
        isCurrentMonth: true,
        isToday: dayDate.isSame(moment(currentDate), "day"),
        events: daysWithEvents.filter(
          (event) => event.date === dayDate.format("YYYY-MM-DD")
        ),
      });
    }

    // Complete the last week
    const remainingSlots: number = (7 - (calendarDays.length % 7)) % 7;
    for (let i = 1; i <= remainingSlots; i++) {
      calendarDays.push({
        day: i,
        date: moment(new Date(year, month + 1, i)).format("YYYY-MM-DD"),
        isCurrentMonth: false,
      });
    }

    setMiniCalendarDates(calendarDays);
  }, [miniCalendarDate, currentDate, events]);

  // Mini calendar navigation
  const navigateMiniCalendar = (direction: "prev" | "next"): void => {
    const date: Moment = moment(miniCalendarDate);
    let newDate: Date;
    if (direction === "prev") {
      newDate = date.subtract(1, "month").toDate();
    } else {
      newDate = date.add(1, "month").toDate();
    }
    setMiniCalendarDate(newDate);
    // Update currentDate to the first day of the new month to trigger data fetch
    const firstDayOfMonth = moment(newDate).startOf("month").toDate();
    setCurrentDate(firstDayOfMonth);
  };

  // Mini calendar day click handler
  const handleMiniCalendarDayClick = (dateObj: MiniCalendarDate): void => {
    if (dateObj.date && dateObj.isCurrentMonth) {
      const newDate: Date = moment(dateObj.date).toDate();
      setCurrentDate(newDate);
      setMiniCalendarDate(newDate);
    }
  };
  // Custom event style
  const eventStyleGetter = (
    event: CalendarEvent
  ): { style: React.CSSProperties } => {
    const backgroundColor: string = event.resource?.color ?? "#3174d7";
    const normalizedBgColor: string = backgroundColor.toUpperCase();

    let textColor = "#FFFFFF";
    let borderRightColor = backgroundColor;
    let borderLeftColor = backgroundColor;

    if (normalizedBgColor === "#D9EF61") {
      textColor = "#727272";
      borderRightColor = "#7E9017";
      borderLeftColor = "#7E9017";
    } else if (normalizedBgColor === "#E0E0E0") {
      textColor = "#727272";
      borderRightColor = "#5B5B5B";
      borderLeftColor = "#5B5B5B";
    } else if (normalizedBgColor === "#70B4C2") {
      textColor = "#FFFFFF";
      borderRightColor = "#0A5F71";
      borderLeftColor = "#0A5F71";
    } else if (normalizedBgColor === "#5C6BC0") {
      textColor = "#FFFFFF";
      borderRightColor = "#303F9F";
      borderLeftColor = "#303F9F";
    } else if (normalizedBgColor === "#4DB6AC") {
      textColor = "#FFFFFF";
      borderRightColor = "#00897B";
      borderLeftColor = "#00897B";
    } else if (normalizedBgColor === "#CDDC39") {
      textColor = "#827717";
      borderRightColor = "#9E9D24";
      borderLeftColor = "#9E9D24";
    }

    // Common styles
    const baseStyle = {
      backgroundColor,
      borderRadius: "4px",
      opacity: 1,
      color: textColor,
      border: "none",
      display: "flex",
      fontSize: "12px",
      boxSizing: "border-box" as "border-box",
      overflowY: "scroll" as "scroll",
      cursor: "pointer", // Indicate clickable events
    };

    // View-specific styles
    if (view === "day") {
      return {
        style: {
          ...baseStyle,
          padding: "4px 8px",
          height: "auto",
          minHeight: "40px",
          width: "100%",
          borderLeft: isRTL
            ? `3px solid ${borderRightColor}`
            : `3px solid ${borderLeftColor}`,
        },
      };
    }

    // Default styles for week and month views
    return {
      style: {
        ...baseStyle,
        padding: "8px",
        height: "auto",
        minHeight: "40px",
        // maxHeight: "128px",
        width: "calc(100% - 0px)",
        marginLeft: isRTL ? "0" : "-1px",
        marginRight: isRTL ? "3px" : "0",
        borderLeft: isRTL
          ? `3px solid ${borderRightColor}`
          : `3px solid ${borderLeftColor}`,
      },
    };
  };

  // Handle navigation in the big calendar
  const handleNavigate = (newDate: Date): void => {
    setCurrentDate(newDate);
    setMiniCalendarDate(newDate);
  };

  // Go to today
  const goToToday = (): void => {
    const now: Date = new Date();
    setCurrentDate(now);
    setMiniCalendarDate(now);
  };
  // Custom time slot formatter
  const formats = {
    timeGutterFormat: (date: Date, culture: string | undefined): string =>
      localizer.format(date, "h A", culture),
    dayFormat: (date: Date, culture: string | undefined): string =>
      localizer.format(date, "ddd", culture).toUpperCase(),
    dayHeaderFormat: (date: Date, culture: string | undefined): string =>
      view === "day"
        ? localizer.format(date, "dddd, MMMM D", culture)
        : localizer.format(date, "ddd D", culture),
    dayRangeHeaderFormat: (
      { start, end }: { start: Date; end: Date },
      culture: string | undefined
    ): string =>
      `${localizer.format(start, "MMMM", culture)} ${localizer
        .format(start, "D", culture)
        .padStart(2, "0")} - ${localizer
        .format(end, "D", culture)
        .padStart(2, "0")}, ${localizer.format(start, "YYYY", culture)}`,
    eventTimeRangeFormat: (
      { start, end }: { start: Date; end: Date },
      culture: string | undefined
    ): string => {
      if (view === "day") {
        return `${localizer.format(
          start,
          "h:mm A",
          culture
        )} - ${localizer.format(end, "h:mm A", culture)}`;
      }
      return `${localizer.format(start, "h:mm A", culture)}`;
    },
    selectRangeFormat: (
      { start, end }: { start: Date; end: Date },
      culture: string | undefined
    ): string => {
      return `${localizer.format(
        start,
        "h:mm A",
        culture
      )} - ${localizer.format(end, "h:mm A", culture)}`;
    },
  };

  // Toggle sidebar
  const toggleSidebar = (): void => {
    setSidebarOpen((prev) => !prev);
  };

  const WeekEventWrapper: React.FC<any> = ({ children, event }) => {
    // Only apply in week view
    if (view !== "week") return children;

    // Find all events for this day and slot
    const slotDate = moment(event.start).startOf("day");
    const eventsForDay = events.filter((e) =>
      moment(e.start).isSame(slotDate, "day")
    );

    // Find the index of this event in the day's events
    const index = eventsForDay.findIndex(
      (e) =>
        e.start.getTime() === event.start.getTime() &&
        e.end.getTime() === event.end.getTime()
    );

    // Only show first 3 events
    if (index < 3) {
      return children;
    }

    // Show "+N" if this is the 4th event
    if (index === 3) {
      const remaining = eventsForDay.length - 3;
      return (
        <div
          style={{
            background: "#fff",
            color: "#5271FF",
            borderRadius: "4px",
            padding: "2px 8px",
            cursor: "pointer",
            fontSize: "12px",
            border: "1px solid #5271FF",
            marginTop: "2px",
          }}
          onClick={() => {
            setModalEvents(eventsForDay);
            setModalDate(slotDate.toDate());
            setShowEventModal(true);
          }}
        >
          +{remaining} more
        </div>
      );
    }

    // Hide all events after the 4th
    return null;
  };

  return (
    <>
      <Modal
        open={showEventModal}
        onClose={() => setShowEventModal(false)}
        size="small"
        title={modalDate ? moment(modalDate).format("dddd, MMMM D, YYYY") : ""}
      >
        <div className="rounded-lg" onClick={(e) => e.stopPropagation()}>
          <ul>
            {modalEvents.map((ev, idx) => (
              <li
                key={idx}
                className="mb-2 border-b pb-2 rounded cursor-pointer"
                style={{
                  background: ev.resource?.color || "#E0E0E0",
                  color: "#222",
                  padding: "10px",
                }}
                onClick={() => {
                  handleSelectEvent(ev);
                }}
              >
                <div className="font-semibold">{ev.title}</div>
                <div className="text-xs text-gray-700">
                  {moment(ev.start).format("h:mm A")} -{" "}
                  {moment(ev.end).format("h:mm A")}
                </div>
                <div className="text-xs">{ev.resource?.desc}</div>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
      <div className="border-t border-[#000]">
        {/* Mobile Header */}
        <div className="flex hidden items-center justify-between p-4 bg-white">
          {/* <div className="text-indigo-900 font-bold text-lg">
            {isRTL ? "تقويمي" : "My Calendar"}
          </div> */}
          <button className="text-indigo-900">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
        </div>

        <div
          className={`2xl:px-5 px-3  mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[85%] lg:w-[90%] laptopitm:w-[90%] w-[90%] mx-auto text-center relative 2xl:py-[70px] laptopmain:py-[50px] py-[40px] flex flex-col ${
            isRTL ? "rtl" : "ltr"
          }`}
        >
          <div className="">
            {/* <h2 className="flex">
              <Title text={t("COMMON.MY.CALENDAR")} variant="default" />
            </h2> */}
          </div>

          {/* Mobile Sidebar Toggle */}
          <div className="hidden flex justify-end mb-2">
            <button
              onClick={toggleSidebar}
              className="bg-indigo-900 text-white px-3 py-1 rounded-md text-sm flex items-center"
            >
              {sidebarOpen ? (
                <span>{"Hide Mini Calendar"}</span>
              ) : (
                <span>{"Show Mini Calendar"}</span>
              )}
            </button>
          </div>

          <div className="flex flex-col lg:flex-row md:flex-row">
            {/* Sidebar with mini calendar */}
            <div
              className={`${
                sidebarOpen ? "block" : "hidden md:block"
              } w-full md:w-[250px] lg:w-[250px] xl:w-[300px] 2xl:w-[300px] bg-indigo-900 text-white overflow-y-auto flex-shrink-0`}
            >
              <div className="p-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                  <div className="flex space-x-1">
                    <div className="w-3 h-3 rounded-full bg-[#5271FF]"></div>
                    <div className="w-3 h-3 rounded-full bg-[#D9EF61]"></div>
                    <div className="w-3 h-3 rounded-full bg-[#70B4C2]"></div>
                  </div>
                  <img src={plusicn} alt="Add" />
                </div>

                {/* Mini calendar */}
                <div className="mb-6">
                  <div className="flex justify-between items-center text-lg mb-2">
                    <div className="text-xl md:text-2xl">
                      <span className="text-white">
                        {moment(miniCalendarDate).format("MMMM")}
                      </span>{" "}
                      <span className="text-[#D9EF61]">
                        {moment(miniCalendarDate).format("YYYY")}
                      </span>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => navigateMiniCalendar("prev")}
                        className="text-gray-400 hover:text-white"
                      >
                        <img
                          src={isRTL ? rightarrow : leftarrow}
                          alt="Previous"
                        />
                      </button>
                      <button
                        onClick={() => navigateMiniCalendar("next")}
                        className="text-gray-400 hover:text-white"
                      >
                        <img src={isRTL ? leftarrow : rightarrow} alt="Next" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
                    {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map(
                      (day, i) => (
                        <div
                          key={i}
                          className="text-[#71717A] py-1 text-[10px]"
                        >
                          {day}
                        </div>
                      )
                    )}
                    {miniCalendarDates.map((dateObj, i) => (
                      <div
                        key={i}
                        className={`relative py-1 flex flex-col items-center ${
                          !dateObj.isCurrentMonth ? "text-gray-600" : ""
                        } ${
                          dateObj.date
                            ? "cursor-pointer hover:bg-indigo-800 rounded"
                            : ""
                        }`}
                        onClick={() => handleMiniCalendarDayClick(dateObj)}
                      >
                        {dateObj.day && (
                          <>
                            <div
                              className={`w-7 h-7 flex items-center justify-center rounded-full text-xs font-semibold ${
                                dateObj.isToday ? "bg-[#5271FF] h-7 w-7" : ""
                              }`}
                            >
                              {dateObj.day}
                            </div>
                            {dateObj.events && dateObj.events.length > 0 && (
                              <div className="flex space-x-0.5 mt-1">
                                {dateObj.events
                                  .slice(0, 3)
                                  .map((event, idx) => (
                                    <div
                                      key={idx}
                                      className="w-1 h-1 rounded-full"
                                      style={{ backgroundColor: event.color }}
                                    ></div>
                                  ))}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tasks */}
                <div>
                  {Object.entries(groupedTasks).map(
                    ([category, tasks], idx) => (
                      <div key={idx} className="mb-4">
                        <div
                          className={`text-xs mb-2 font-bold text-[13px] pb-2 ${
                            category === "TODAY"
                              ? "text-[#5271FF]"
                              : "text-white"
                          }`}
                        >
                          {category}
                          {tasks[0].date && (
                            <span className="font-normal">
                              {" "}
                              • {tasks[0].date}
                            </span>
                          )}
                        </div>
                        {tasks.map((task, taskIdx) => (
                          <div key={taskIdx} className="mb-2 text-xs">
                            <div className="flex items-center">
                              <div className="w-3 h-3 rounded-full bg-blue-400 mr-2"></div>
                              <div className="text-[#A1A1AA] font-semibold">
                                {task.time}
                              </div>
                            </div>
                            <div className="ml-5 text-xs">{task.title}</div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Calendar Area */}
            <div className="flex-1 flex flex-col bg-[#ECECEC] overflow-hidden">
              {/* Top toolbar */}
              <div className="gap-[10px] lg:flex md:flex flex-wrap justify-between items-center p-4 border-b bg-[#ececec] pr-[3%]">
                <div className="flex items-center mb-2 md:mb-0">
                  <button
                    onClick={() =>
                      handleNavigate(
                        moment(currentDate)
                          .subtract(
                            1,
                            timeRange == "year"
                              ? "year"
                              : timeRange == "month"
                              ? "month"
                              : timeRange == "week"
                              ? "week"
                              : "day"
                          )
                          .toDate()
                      )
                    }
                    className="pl-2 pr-[1px] text-gray-600"
                  >
                    <img
                      src={isRTL ? bleftarrow : brightarrow}
                      alt="Previous"
                    />
                  </button>
                  <button onClick={goToToday}>
                    <img src={today as string} alt="Today" />
                  </button>
                  <button
                    onClick={() =>
                      handleNavigate(
                        moment(currentDate)
                          .add(
                            1,
                            timeRange == "year"
                              ? "year"
                              : timeRange == "month"
                              ? "month"
                              : timeRange == "week"
                              ? "week"
                              : "day"
                          )
                          .toDate()
                      )
                    }
                    className="pl-[1px] text-gray-600"
                  >
                    <img src={isRTL ? brightarrow : bleftarrow} alt="Next" />
                  </button>
                </div>

                <div className="flex space-x-1 mb-2 md:mb-0">
                  <button
                    className={`px-3 py-1 text-sm rounded-md ${
                      view === "day"
                        ? "bg-primary-5 text-white"
                        : "text-[#71717A]"
                    }`}
                    onClick={() => setView("day")}
                  >
                    {isRTL ? "يوم" : "Day"}
                  </button>
                  <button
                    className={`px-3 py-1 text-sm rounded-md ${
                      view === "week"
                        ? "bg-primary-5 text-white"
                        : "text-[#71717A]"
                    }`}
                    onClick={() => setView("week")}
                  >
                    {isRTL ? "أسبوع" : "Week"}
                  </button>
                  <button
                    className={`px-3 py-1 text-sm rounded-md ${
                      view === "month"
                        ? "bg-primary-5 text-white"
                        : "text-[#71717A]"
                    }`}
                    onClick={() => setView("month")}
                  >
                    {isRTL ? "شهر" : "Month"}
                  </button>{" "}
                  <button
                    className={`px-3 py-1 text-sm rounded-md ${
                      view === "year"
                        ? "bg-primary-5 text-white"
                        : "text-[#71717A]"
                    }`}
                    onClick={() => setView("year")}
                  >
                    {isRTL ? "سنة" : "Year"}
                  </button>
                </div>

                <div className="relative w-full md:w-auto">
                  <input
                    type="text"
                    onChange={(event) => setSearchQuery(event?.target?.value)}
                    placeholder={isRTL ? "بحث" : "Search"}
                    className={`px-3 py-2 bg-[#E4E4E4] rounded-md text-sm w-full lg:w-48 md:w-48 ${
                      isRTL ? "pr-8" : "pl-8"
                    }`}
                  />
                  <img
                    className={`w-4 h-4 absolute top-1/2 transform -translate-y-1/2 text-gray-500 ${
                      isRTL ? "right-2" : "left-2"
                    }`}
                    src={searchicn}
                    alt="Search"
                  />
                </div>
              </div>

              {/* Calendar view area */}
              <div
                className="flex-1 overflow-auto h-[500px] md:h-[600px] lg:h-[700px]"
                ref={calendarContainerRef}
              >
                {" "}
                {isLoading ? (
                  <div className="flex justify-center items-center h-full">
                    <span>Loading events...</span>
                  </div>
                ) : view === "year" ? (
                  <YearView
                    date={currentDate}
                    localizer={localizer}
                    events={events}
                    onNavigate={(date) => {
                      // If the clicked date is from a day cell (not a month header)
                      // Check if it's a month click or a day click by comparing date objects
                      const isMonthClick =
                        date.getDate() === 1 &&
                        date.getHours() === 0 &&
                        date.getMinutes() === 0 &&
                        date.getSeconds() === 0;

                      if (isMonthClick) {
                        handleNavigate(date);
                        setView("month");
                      } else {
                        // It's a day click, navigate to the specific day in day view
                        handleNavigate(date);
                        setView("day");
                      }
                    }}
                    isRTL={isRTL}
                  />
                ) : (
                  <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: "100%" }}
                    formats={formats}
                    views={{
                      month: true,
                      week: true,
                      day: true,
                    }}
                    view={view as "day" | "week" | "month"}
                    onView={(newView: RBCView) => {
                      // Only set standard views from the Calendar component
                      if (newView !== "agenda") {
                        setView(newView as CustomView);
                      }
                    }}
                    date={currentDate}
                    onNavigate={handleNavigate}
                    eventPropGetter={eventStyleGetter}
                    onSelectEvent={handleSelectEvent}
                    timeslots={view === "day" || view === "week" ? 2 : 1}
                    step={view === "day" || view === "week" ? 30 : 60}
                    min={moment(currentDate).startOf("day").toDate()}
                    max={moment(currentDate).endOf("day").toDate()}
                    rtl={isRTL}
                    culture={isRTL ? "ar" : "en"}
                    className="custom-calendar"
                    components={{
                      toolbar: () => null,
                      event: EventComponent,
                      timeGutterHeader: () => null,
                      eventWrapper: WeekEventWrapper,
                      week: {
                        header: CustomHeaderCell,
                      },
                      month: {
                        dateHeader: (props) => (
                          <CustomMonthHeader {...props} isRTL={isRTL} />
                        ),
                      },
                      day: {
                        header: CustomDayHeader,
                      },
                    }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Custom CSS */}
          <style>{`
          /* Year View Styles */
          .year-view {
            font-family: 'Roboto', Arial, sans-serif;
          }
          
          .month-container {
            transition: all 0.2s ease;
          }
          
          .month-container:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
          }
          
          .month-days {
            min-height: 120px;
          }
            .day-cell {
            height: 24px;
            width: 24px;
            font-size: 11px;
            border-radius: 50%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            transition: all 0.1s ease;
          }
          
          .day-cell:hover:not(:empty) {
            background-color: #e6e6e6;
            font-weight: 500;
          }
            .event-dot {
            margin-top: 1px;
            background-color: #4285f4;
            height: 4px;
            width: 4px;
          }
          
          .day-cell.has-events {
            position: relative;
          }
          
          .rtl {
            direction: rtl;
            text-align: right;
          }
          
          .ltr {
            direction: ltr;
            text-align: left;
          }
          
          .rbc-month-view {
            border: none;
            background: #fff;
          }

          .rbc-month-row {
            justify-content: center;
            padding-top: 20px;
            padding-bottom: 20px;
            min-height: 150px;
            height: auto !important;
          }
          
          .rbc-off-range-bg {
            background: #eff6ff;
          }
          
          .rbc-header {
            font-weight: normal;
            border-bottom: none;
          }

          .rbc-date-cell {
            padding: 5px;
            text-align: center;
          }

          .rbc-today {
            background-color: #eff6ff;
          }

          .rbc-event {
            border-radius: 4px;
            padding: 4px 8px;
            border: none;
          }

          .rbc-time-view {
            border: none;
            padding-right: 3%;
          }

          .rbc-time-header {
            height: auto !important;
            min-height: 60px;
            display: flex !important;
          }
          
          .rbc-time-header-content {
            border-left: none;
            flex: 1;
          }

          .rbc-timeslot-group {
            border-bottom: 1px solid #e2e8f0;
            min-height: 60px;
          }
          
          .rbc-agenda-event-cell, .rbc-agenda-date-cell, .rbc-agenda-time-cell {
            width: 41.79%;
          }

          .rbc-day-slot .rbc-time-slot {
            border-top: none;
          }

          .rbc-time-content {
            border-top: none;
            overflow-y: visible;
          }

          .rbc-day-slot .rbc-events-container {
            margin-right: 0;
          }
          
          .rbc-rtl .rbc-day-slot .rbc-events-container {
            margin-left: 0;
          }

          .rbc-time-view .rbc-header {
            border-bottom: 1px solid #e2e8f0;
          }
          
          .rbc-time-view .rbc-row {
            background: #fff;
          }
          
          .rbc-time-content > * + * > * {
            border-left: 1px solid #e2e8f0;
          }
          
          .rbc-rtl .rbc-time-content > * + * > * {
            border-right: 1px solid #e2e8f0;
            border-left: none;
          }

          .rbc-time-gutter {
            font-size: 12px;
            width: 60px;
            text-align: center;
            color: #64748b;
          }
          
          .rbc-rtl .rbc-time-gutter {
            padding-left: 10px;
            padding-right: 0;
          }
          
          .rbc-time-gutter {
            padding-right: 10px;
          }
          
          .rbc-allday-cell {
            display: none;
          }

          .rbc-time-view .rbc-header.rbc-today {
            background-color: #eff6ff;
          }

          .rbc-time-view .rbc-day-bg.rbc-today {
            background-color: #eff6ff;
          }
          
          .rbc-event-content {
            font-weight: 500;
          }
          
          .rbc-month-view .rbc-event {
            min-height: 20px;
            height: auto !important;
          }
          
          .rbc-month-view .rbc-event-content {
            white-space: normal;
            overflow: visible;
          }
          
          .rbc-month-row {
            overflow: visible;
          }
          
          .rbc-row-segment {
            padding: 0 1px;
          }

          .rbc-day-slot:nth-child(odd) .rbc-time-slot {
            background-color: #f9fafb;
          }

          .rbc-day-slot:nth-child(even) .rbc-time-slot {
            background-color: #ffffff;
          }

          @media (max-width: 1400px) and (min-width: 991px) {
            .rbc-time-view {
              padding-right: 2%;
            }
          }
          
          @media (max-width: 991px) and (min-width: 320px) {
            .rbc-time-view {
              overflow: scroll;
              width: 800px;
            }
          }
          
          @media (max-width: 1300px) and (min-width: 320px) {
            .rbc-time-view, .rbc-month-view, .rbc-agenda-view {
              width: 800px;
              overflow: scroll;
            }
          }
          
          .rbc-agenda-view table.rbc-agenda-table tbody > tr > td + td {
            border-left: 1px solid #d4c7c7;
          }
          
          .rbc-header + .rbc-header {
            border-left: 1px solid #ececec;
          }
          
          .rbc-agenda-view table.rbc-agenda-table thead > tr > th {
            padding: 3px 21px;
          }
          
          @media (max-width: 767px) and (min-width: 320px) {
            .rbc-agenda-table th:nth-child(3), .rbc-agenda-table td:nth-child(3) {
              min-width: 90px !important;
            }
          }
          
          @media (max-width: 768px) {
            .rbc-toolbar {
              flex-direction: column;
              align-items: flex-start;
            }

            .rbc-toolbar-label {
              margin: 10px 0;
            }

            .rbc-btn-group {
              margin-bottom: 10px;
            }

            .rbc-time-content {
              min-width: 600px;
            }

            .rbc-time-header-content {
              min-width: 600px;
            }
            
            .rbc-calendar {
              min-height: 500px;
              padding-right: 10%;
            }
            
            .rbc-calendar {
              padding-right: 10% !important;
            }
          }
          
          .rbc-event {
            overflow: visible !important;
          }
          
          .rbc-month-row .rbc-event {
            z-index: 3;
          }
          
          .custom-header-cell {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            padding: 20px 10px;
            width: 182px;
            align-items: start;
          }
          
          .custom-header-cell-day {
            font-size: 10px;
            color: #71717A;
            text-transform: uppercase;
            font-weight: 700;
          }
            .custom-header-cell-date {
            font-size: 22px;
            font-weight: 400;
            color: #000000;
          }
          
          /* Day View Styles */
          .custom-day-header {
            padding: 10px;
            border-bottom: 1px solid #e5e5e5;
          }
          
          .rbc-time-view .rbc-time-header-cell .rbc-header {
            font-weight: bold;
            padding: 10px 0;
          }
          
          /* Improve the visibility of time slots */
          .rbc-time-view .rbc-time-content {
            border-top: 1px solid #e5e5e5;
          }
          
          .rbc-time-view .rbc-time-gutter {
            font-weight: 500;
          }
          
          /* Make day view events more visible */
          .rbc-day-slot .rbc-event {
            border-radius: 4px;
            border: none !important;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
        `}</style>
        </div>
      </div>
    </>
  );
};

// Custom event component
const EventComponent: React.FC<{ event: CalendarEvent; title: string }> = ({
  event,
  title,
}) => {
  return (
    <div className="h-full overflow-hidden">
      <div className="font-semibold text-xs">{title || event.title}</div>
      {event.resource && event.resource.desc && (
        <div className="text-xs opacity-80 pb-[5px]">{event.resource.desc}</div>
      )}

      {/* Show time in day view */}
      {/* <div className="text-xs font-medium mt-0.5">
        {moment(event.start).format('h:mm A')} - {moment(event.end).format('h:mm A')}
      </div> */}
    </div>
  );
};

// Custom header cell component for Week view
const CustomHeaderCell: React.FC<{
  date: Date;
  localizer: DateLocalizer;
}> = ({ date, localizer }) => {
  const dayFormat = "ddd";
  const dateFormat = "D";
  const isToday: boolean = moment(date).isSame(moment(), "day");

  return (
    <div
      className={`custom-header-cell ${isToday ? "bg-blue-50" : "bg-white"}`}
    >
      <div className="custom-header-cell-day">
        {localizer.format(date, dayFormat).toUpperCase()}
      </div>
      <div className="custom-header-cell-date">
        {localizer.format(date, dateFormat)}
      </div>
    </div>
  );
};

// Custom header cell component for Month view
interface CustomMonthHeaderProps {
  date: Date;
  label: string;
  isRTL?: boolean;
}

const CustomMonthHeader: React.FC<CustomMonthHeaderProps> = ({
  date,
  label,
}) => {
  const isToday: boolean = moment(date).isSame(moment(), "day");

  return (
    <div className={`flex justify-center ${isToday ? "bg-blue-50" : ""}`}>
      <span className="rounded-full flex items-center justify-center w-7 h-7 font-semibold text-sm">
        {label}
      </span>
    </div>
  );
};

// Custom header cell component for Day view
const CustomDayHeader: React.FC<{
  date: Date;
  localizer: DateLocalizer;
}> = ({ date, localizer }) => {
  const dayFormat = "dddd";
  const dateFormat = "MMMM D, YYYY";
  const isToday: boolean = moment(date).isSame(moment(), "day");

  return (
    <div
      className={`custom-day-header p-3 ${isToday ? "bg-blue-50" : "bg-white"}`}
    >
      <div className="text-lg font-bold">
        {localizer.format(date, dayFormat)}
      </div>
      <div className="text-md text-gray-500">
        {localizer.format(date, dateFormat)}
      </div>
    </div>
  );
};

// Custom Year View component to mimic Google Calendar
interface YearViewProps {
  date: Date;
  localizer: DateLocalizer;
  events: CalendarEvent[];
  onNavigate: (date: Date) => void;
  isRTL: boolean;
}

interface YearViewDay {
  day: number | null;
  date: string | null;
  isToday?: boolean;
  events?: CalendarEvent[];
}

const YearView: React.FC<YearViewProps> = ({
  date,
  localizer,
  events,
  onNavigate,
  isRTL,
}) => {
  const currentYear = moment(date).year();
  const months = Array.from({ length: 12 }, (_, i) =>
    moment().year(currentYear).month(i)
  );
  // Function to generate the days for each month
  const generateMonthDays = (month: Moment): YearViewDay[] => {
    const daysInMonth = month.daysInMonth();
    const startOfMonth = month.clone().startOf("month");
    const firstDayOfWeek = startOfMonth.day(); // 0 for Sunday

    const days: YearViewDay[] = [];
    // Add empty placeholders for days before the 1st of the month
    for (let i = 0; i < firstDayOfWeek; i++) {
      days.push({ day: null, date: null, events: [] });
    }

    // Add the actual days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const currentDate = month.clone().date(i);
      const dateStr = currentDate.format("YYYY-MM-DD");
      // Find events for this day
      const dayEvents = events.filter((event) => {
        const eventStartDate = moment(event.start).format("YYYY-MM-DD");
        const eventEndDate = moment(event.end).format("YYYY-MM-DD");

        // Check if event starts or ends on this date, or spans over this date
        return (
          eventStartDate === dateStr ||
          eventEndDate === dateStr ||
          moment(dateStr).isBetween(eventStartDate, eventEndDate, null, "[]")
        );
      });

      const isToday = currentDate.isSame(moment(), "day");

      days.push({
        day: i,
        date: dateStr,
        isToday,
        events: dayEvents.length > 0 ? dayEvents.slice(0, 4) : [],
      });
    }

    return days;
  }; // Handle month click to navigate to month view
  const handleMonthClick = (month: Moment) => {
    // When clicking on a month header, we set the date to the 1st of that month
    const firstDayOfMonth = month.clone().startOf("month").toDate();
    onNavigate(firstDayOfMonth);
  };
  return (
    <div className={`year-view p-4 ${isRTL ? "rtl" : "ltr"}`}>
      <h2 className="text-2xl font-semibold text-center mb-6">{currentYear}</h2>

      <div className="grid grid-cols-3 gap-6 lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2">
        {months.map((month, index) => (
          <div
            key={index}
            className="month-container border rounded-lg shadow-sm bg-white overflow-hidden hover:shadow-md cursor-pointer"
            onClick={() => handleMonthClick(month)}
          >
            <div className="month-header p-2 bg-gray-100 text-center font-semibold">
              {localizer.format(month.toDate(), "MMMM")}
            </div>

            <div className="month-days grid grid-cols-7 text-xs">
              {/* Day headers: Sun, Mon, etc. */}
              {["S", "M", "T", "W", "T", "F", "S"].map((dayName, i) => (
                <div
                  key={i}
                  className="day-header p-1 text-center text-gray-500"
                >
                  {dayName}
                </div>
              ))}
              {/* Actual days */}
              {generateMonthDays(month).map((day, i) => (
                <div
                  key={i}
                  className={`day-cell p-1 text-center ${
                    !day.day ? "text-gray-300" : ""
                  } 
                             ${
                               day.isToday
                                 ? "bg-blue-100 text-blue-700 font-bold"
                                 : ""
                             }
                             ${
                               day.events && day.events.length > 0
                                 ? "has-events"
                                 : ""
                             }
                             ${
                               day.day ? "cursor-pointer hover:bg-gray-100" : ""
                             }`}
                  onClick={(e) => {
                    // Only handle click for valid days
                    if (day.day && day.date) {
                      e.stopPropagation(); // Prevent triggering the month click
                      const dayDate = new Date(day.date);
                      onNavigate(dayDate);
                    }
                  }}
                >
                  {" "}
                  {day.day}
                  {day.events && day.events.length > 0 && (
                    <div className="flex justify-center mt-0.5 space-x-0.5">
                      <div className="event-dot h-1.5 w-1.5 rounded-full bg-blue-500"></div>
                      {day.events.length > 1 && (
                        <div className="event-dot h-1.5 w-1.5 rounded-full bg-green-500"></div>
                      )}
                      {day.events.length > 2 && (
                        <div className="event-dot h-1.5 w-1.5 rounded-full bg-red-500"></div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyCalendar;
