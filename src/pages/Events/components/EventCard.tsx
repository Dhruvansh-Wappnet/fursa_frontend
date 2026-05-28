import React, { useEffect, useRef, useState } from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { Button } from "../../../components/Inputs/Button";
import dateicn from "../../../assets/homepage/dateicn.svg";
import timeicn from "../../../assets/homepage/timeicn.svg";
import health from "../../../assets/homepage/health.svg";
import locations from "../../../assets/homepage/locations.svg";
import learn_type from "../../../assets/homepage/learn_type.svg";
import { useLanguage } from "../../../context/LanguageContext";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { Link } from "react-router-dom";
import { formatDateRange } from "../../../helpers/HelperFunctions";
import { EventData } from "../../../lib/Types/commonTypes";
import card_delete_icon from "../../../assets/voluneteerevent/card_delete_icon.svg";
import card_delete_icon_orange from "../../../assets/voluneteerevent/card_delete_icon_orange.svg";
import { Modal } from "../../../components/Modal";
import DeleteEventModal from "../Modal/DeleteEventModal";

interface EventCardProps {
  events: EventData[] | undefined; // Explicitly allow undefined
  onNavigationVisibilityChange?: (isVisible: boolean) => void;
  is_homepage?: boolean;
  currentUser?: any;
  refetch?: () => void;
}

const responsive = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 1200 }, items: 3 },
  desktop: { breakpoint: { max: 1200, min: 800 }, items: 2 },
  tablet: { breakpoint: { max: 800, min: 464 }, items: 1 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
};

const EventCard: React.FC<EventCardProps> = ({
  events,
  onNavigationVisibilityChange,
  is_homepage = false,
  currentUser,
  refetch,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [maxVisibleItems, setMaxVisibleItems] = useState(3);
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    eventId?: string;
    eventTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });

  useEffect(() => {
    // Only update totalItems if events is defined and an array
    if (Array.isArray(events)) {
      setTotalItems(events.length);
    } else {
      setTotalItems(0);
    }

    const updateMaxVisibleItems = () => {
      if (window.innerWidth >= 1200) {
        setMaxVisibleItems(responsive.superLargeDesktop.items);
      } else if (window.innerWidth >= 800) {
        setMaxVisibleItems(responsive.desktop.items);
      } else {
        setMaxVisibleItems(responsive.tablet.items);
      }
    };

    updateMaxVisibleItems();
    window.addEventListener("resize", updateMaxVisibleItems);
    return () => window.removeEventListener("resize", updateMaxVisibleItems);
  }, [events]);

  useEffect(() => {
    const isNavigationVisible =
      Array.isArray(events) && events.length > maxVisibleItems;
    onNavigationVisibilityChange?.(isNavigationVisible);
  }, [events, maxVisibleItems]);

  const carouselRef = useRef<Carousel>(null);
  const goToPrevious = () => {
    if (carouselRef.current && currentSlide > 0) {
      carouselRef.current.previous(1);
      setCurrentSlide((prev) => Math.max(prev - 1, 0));
    }
  };
  const goToNext = () => {
    const maxSlideIndex = Math.max(0, totalItems - maxVisibleItems);
    if (carouselRef.current && currentSlide < maxSlideIndex) {
      carouselRef.current.next(1);
      setCurrentSlide((prev) => Math.min(prev + 1, maxSlideIndex));
    }
  };

  // Check if events is invalid or empty
  const hasNoEvents = !Array.isArray(events) || events.length === 0;

  // Function to determine button text based on conditions
  const getButtonText = (item: EventData) => {
    if (!currentUser) {
      return item.registration_required
        ? t("COMMON.REGISTER")
        : t("COMMON.DETAILS");
    }
    if (item.created_by?.id === currentUser.id) {
      return item.event_status === "completed" ||
        item.event_status === "inprogress"
        ? t("COMMON.REPOST")
        : t("COMMON.EDIT_TEXT");
    }
    if (currentUser.user_type === "organization") {
      return t("COMMON.VIEW");
    }
    const dueDate = moment(item.due_date);
    const today = moment();
    if (dueDate.isBefore(today, "day")) {
      return t("COMMON.CLOSED");
    }
    if (item.registration_required) {
      const registeredCount = Number(item.registered_volunteers_count) || 0;
      return registeredCount >= item.participants_needed
        ? t("COMMON.FULL")
        : t("COMMON.REGISTER");
    }
    return t("COMMON.DETAILS");
  };

  // Ensure carousel only renders with valid events
  if (hasNoEvents) {
    return (
      <div className="text-center py-8 text-secondary-102 text-lg font-medium">
        {t("COMMON.NO_EVENTS_AVAILABLE")}
      </div>
    );
  }

  return (
    <div>
      {deleteModalInfo.isOpen && (
        <Modal
          title={t("COMMON.DELETE_EVENT")}
          open={deleteModalInfo.isOpen}
          onClose={() => setDeleteModalInfo({ isOpen: false })}
          size="small"
          position="default"
        >
          <DeleteEventModal
            eventId={deleteModalInfo.eventId!}
            setOpenModal={() => setDeleteModalInfo({ isOpen: false })}
            refetch={refetch ?? (() => { })}
            eventTitle={deleteModalInfo.eventTitle}
          />
        </Modal>
      )}
      <Carousel
        rtl={selectedLanguage === "en" ? false : true}
        ref={carouselRef}
        responsive={responsive}
        infinite={false}
        showDots={events.length > maxVisibleItems} // Only show dots if necessary
        autoPlay={false}
        autoPlaySpeed={3000}
        arrows={false}
        containerClass={`overflow-hidden pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px] ${is_homepage ? "custom-event-colour" : ""
          }`}
        afterChange={(_, { currentSlide }) => setCurrentSlide(currentSlide)}
      >
        {events.map((item: EventData) => (
          <div
            className="2xl:px-5 px-3  mobilescreen:px-[13px] mb-[5px] mobilescreen:pb-11"
            key={item.id}
          >
            <div className="border-[#484848] relative rounded-t-[20px] border-t-[1px] border-l-[1px] border-r-[1px]">
              <Link to={`/event-details/${item.id}`} key={item.id}>
                {currentUser &&
                  item.created_by?.id === currentUser.id &&
                  (item.event_status !== "completed" && item.event_status !== "inprogress") && (
                    <div className="absolute -left-3 -top-3 z-10">
                      <img
                        src={
                          is_homepage
                            ? card_delete_icon_orange
                            : card_delete_icon
                        }
                        alt="Delete"
                        className={`w-[27px] h-[27px] cursor-pointer`}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setDeleteModalInfo({
                            isOpen: true,
                            eventId: item.id,
                            eventTitle: {
                              title_en: item.title_en,
                              title_ar: item.title_ar,
                            },
                          });
                        }}
                      />
                    </div>
                  )}
                <img
                  src={item?.event_images[0]?.image}
                  alt={
                    item[selectedLanguage === "ar" ? "title_ar" : "title_en"]
                  }
                  className="w-full h-[300px] object-cover rounded-t-[20px]"
                />
                {(() => {
                  const isPaid =
                    item?.participation_type_display?.value_en === "Paid Event";
                  return (
                    <div className="absolute top-0 right-0 pr-4 pt-4">
                      <div
                        className={`inline-flex h-[30px] items-center justify-center px-4 font-bold rounded-[5px] ${isPaid
                          ? "bg-primary-100/85 text-white"
                          : "bg-primary-5/85 text-white"
                          }`}
                      >
                        <span
                          className={`${selectedLanguage === "ar"
                            ? isPaid
                              ? "relative bottom-[2px]"
                              : "relative bottom-[3px]"
                            : ""
                            }`}
                        >
                          {isPaid ? t("COMMON.PAID") : t("COMMON.FREE")}
                        </span>
                      </div>
                    </div>
                  );
                })()}
                <div className="grid grid-cols-2 text-sm text-gray-600 bg-[#000000B2]/70 absolute w-full bottom-0 h-[39px] items-center">
                  <span className="flex miniscreen3:text-[12px] smallscreen:text-[10px] laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs:text-xs">
                    <img
                      className="smallscreen:text-[12px] 2xl:w-5 2xl:h-5 w-4 h-4"
                      src={dateicn}
                      alt="Date Icon"
                    />
                    {formatDateRange(
                      item.start_date,
                      item.end_date,
                      selectedLanguage,
                      t
                    )}
                  </span>
                  <div className="h-[60%] w-[1px] bg-white absolute left-1/2 top-[8px]"></div>
                  <span className="text-white miniscreen3:text-[12px] smallscreen:text-[10px] laptopitms:text-xs flex justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs:text-xs">
                    <img
                      src={timeicn}
                      className="smallscreen:text-[12px] 2xl:w-5 2xl:h-5 w-4 h-4"
                      alt="Time Icon"
                    />
                    {moment(item.start_time, "HH:mm:ss").format("hh:mm")}{" "}
                    {moment(item.start_time, "HH:mm:ss").format("a") === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}{" "}
                    - {moment(item.end_time, "HH:mm:ss").format("hh:mm")}{" "}
                    {moment(item.end_time, "HH:mm:ss").format("a") === "am"
                      ? t("COMMON.AM")
                      : t("COMMON.PM")}
                  </span>
                </div>
              </Link>
            </div>
            <div
              className={`${is_homepage ? "border-primary-801" : "border-primary-5"
                } border-b-[1px] border-l-[1px] border-r-[1px] rounded-b-[20px] relative bg-[#fff] px-4 pb-4 eventshadhow mb-[10px]`}
            >
              <Link to={`/event-details/${item.id}`} key={item.id}>
                <div className="flex items-center justify-between pt-2 pb-[10px]">
                  <h3 className="2xl:text-[25px] text-[18px] text-secondary-100 font-bold line-clamp-1">
                    {item[selectedLanguage === "ar" ? "title_ar" : "title_en"]}
                  </h3>
                  <div className="flex items-center gap-[10px]">
                    <div className="flex items-center gap-[10px] text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base">
                      <Eye
                        className={`w-5 h-5 xss:w-5 xss:h-5 ${is_homepage ? "text-primary-801" : "text-primary-5"
                          }`}
                      />
                      <p>{item?.view_count}</p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="flex items-center text-secondary-102 gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base pb-4">
                      {is_homepage ? (
                        <img
                          className="w-5 h-5 xss:w-5 xss:h-5"
                          src={learn_type}
                        />
                      ) : (
                        <img className="w-5 h-5 xss:w-5 xss:h-5" src={learn_type} />
                      )}
                      {
                        item?.event_type_display?.[
                        selectedLanguage == "ar" ? "value_ar" : "value_en"
                        ]
                      }
                    </p>
                    <div className="flex overflow-hidden gap-[15px] pb-4 items-center">
                      <img
                        className="w-5 h-5 xss:w-5 xss:h-5"
                        src={locations}
                        alt="Location"
                      />
                      <p className="text-secondary-102 gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base-sm line-clamp-1">
                        {(() => {
                          const locationText =
                            item[
                            selectedLanguage === "ar"
                              ? "location_ar"
                              : "location_en"
                            ] || t("COMMON.LOADING_LOCATION");

                          // Truncate to fixed length (12 characters) like the reference
                          return typeof locationText === "string" &&
                            locationText.length > 12
                            ? locationText.slice(0, 12).concat("...")
                            : locationText;
                        })()}
                      </p>
                    </div>
                    <p className="flex items-center text-secondary-102 gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base-sm">
                      <img className="w-5 h-5 xss:w-5 xss:h-5" src={health} />
                      <p
                        className="line-clamp-1 text-ellipsis overflow-hidden cursor-pointer hover:text-primary-5 hover:underline transition-colors"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const interestValue =
                            item?.interest_display?.[0]?.[
                            selectedLanguage === "ar"
                              ? "value_ar"
                              : "value_en"
                            ];
                          if (interestValue) {
                            window.location.href = `/events-and-activities?tags=${encodeURIComponent(
                              interestValue
                            )}`;
                          }
                        }}
                      >
                        {item?.interest_display?.[0]?.[
                          selectedLanguage === "ar" ? "value_ar" : "value_en"
                        ] ?? t("COMMON.NO_DATA")}
                      </p>
                    </p>
                  </div>
                  <div>
                    <Button
                      className=""
                      variant={is_homepage ? "orange" : "secondarys"}
                      size="xss"
                    >
                      <span className="leading-tight">
                        {getButtonText(item)}
                      </span>
                    </Button>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        ))}
      </Carousel>
      {events.length > maxVisibleItems && (
        <div className="flex justify-center mobilescreen:hidden">
          <button
            onClick={selectedLanguage === "ar" ? goToNext : goToPrevious}
            disabled={
              selectedLanguage === "ar"
                ? currentSlide >= totalItems - maxVisibleItems
                : currentSlide === 0
            }
            className={`${is_homepage
              ? "bg-primary-801 hover:bg-secondary-104 top-[50%]"
              : "bg-primary-5 hover:bg-secondary-103 top-[63%]"
              } text-white p-3 rounded-full shadow-lg transition absolute left-[-60px] 2xl:left-[-75px] xl:left-[-50px] laptop:left-[-75px] lg:left-[-50px] md:left-[-45px] mobilescreen:top-auto mobilescreen:left-auto mobilescreen:relative disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            onClick={selectedLanguage === "ar" ? goToPrevious : goToNext}
            disabled={
              selectedLanguage === "ar"
                ? currentSlide === 0
                : currentSlide >= totalItems - maxVisibleItems
            }
            className={`${is_homepage
              ? "bg-primary-801 hover:bg-secondary-104 top-[50%]"
              : "bg-primary-5 hover:bg-secondary-103 top-[63%]"
              } text-white p-3 rounded-full shadow-lg transition absolute right-[-50px] 2xl:right-[-75px] xl:right-[-50px] laptop:right-[-75px] lg:right-[-50px] md:right-[-45px] mobilescreen:top-auto mobilescreen:right-auto mobilescreen:relative disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
};

export default EventCard;
