import React, { useEffect, useState, useCallback } from "react";

import "react-multi-carousel/lib/styles.css";

import { Button } from "../../../components/Inputs/Button";
import dateicn from "../../../assets/homepage/dateicn.svg";
import timeicn from "../../../assets/homepage/timeicn.svg";
import health from "../../../assets/homepage/health.svg";
import locations from "../../../assets/homepage/locations.svg";
// import person from "../../../assets/homepage/person.svg";
// import person_event from "../../../assets/homepage/person_event.svg";
import learn_type from "../../../assets/homepage/learn_type.svg";
import Loader from "../../../components/UI/Loader";
import { useLanguage } from "../../../context/LanguageContext";
import { useTranslation } from "react-i18next";
import {
  useGetAllEventsQuery,
  useGetDropdownChoicesQuery,
} from "../../../services/authService";
import { Link } from "react-router-dom";
import moment from "moment";
import "moment/locale/ar";
import { formatDateRange } from "../../../helpers/HelperFunctions";
import { EventData } from "../../../lib/Types/commonTypes";
import { Eye } from "lucide-react";
import card_delete_icon from "../../../assets/voluneteerevent/card_delete_icon.svg";
import card_delete_icon_orange from "../../../assets/voluneteerevent/card_delete_icon_orange.svg";
import { Modal } from "../../../components/Modal";
import DeleteEventModal from "../Modal/DeleteEventModal";
import { RootState } from "../../../store/store";
import { useSelector } from "react-redux";
import { AllEventsFiltersData } from "../AllEventFilterModal";
import InfiniteScroll from "react-infinite-scroll-component";

interface EventCardProps {
  filters?: AllEventsFiltersData;
  searchQuery?: string; // Add searchQuery prop
  event_type: string;
  is_homepage?: boolean;
}

const EventListCard: React.FC<EventCardProps> = ({
  filters,
  searchQuery = "",
  event_type,
  is_homepage = false,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [currentPage, setCurrentPage] = useState(1);
  const [allEvents, setAllEvents] = useState<EventData[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const { user } = useSelector((state: RootState) => state.auth);
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    eventId?: string;
    eventTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });

  // Calculate optimal limit based on grid columns
  const calculateOptimalLimit = useCallback((cols: number): number => {
    // Set max items per page based on column count for complete rows
    if (cols === 1) return 9; // 9 rows of 1
    if (cols === 2) return 8; // 4 rows of 2
    if (cols === 3) return 9; // 3 rows of 3
    return 9; // Default max
  }, []);

  // State to track current grid columns and limit
  const [_gridColumns, setGridColumns] = useState(1);
  const [limit, setLimit] = useState(calculateOptimalLimit(1));

  // Update grid columns and limit based on window width
  const updateGridColumns = useCallback(() => {
    const width = window.innerWidth;
    let cols = 1; // Default mobile (grid-cols-1)

    // Match the grid columns from the CSS classes in the component
    if (width >= 1280 || width >= 1200)
      cols = 3; // 2xl, xl, laptopitms breakpoints (grid-cols-3)
    else if (width >= 768)
      cols = 2; // md and miniscreen4 breakpoints (grid-cols-2)
    else cols = 1; // Default mobile (grid-cols-1)

    setGridColumns(cols);
    setLimit(calculateOptimalLimit(cols));
  }, [calculateOptimalLimit]);
  // const [addresses, setAddresses] = useState<Record<string, string>>({});

  const { data: eventTypeData, isLoading: eventTypeLoading } =
    useGetDropdownChoicesQuery("event_type", {
      skip: !selectedLanguage,
    });

  // Only find eventTypeId if event_type is provided and data is loaded
  const eventTypeId = event_type && eventTypeData?.data
    ? eventTypeData?.data?.find(
      (type: { id: string; value_en: string }) => type.value_en === event_type
    )?.id
    : undefined;

  // Skip query only if we're waiting for eventTypeData when event_type is specified
  const shouldSkipQuery = !!(event_type && !eventTypeData);

  // Determine which event_type to use: from filters or from prop
  const finalEventType = filters?.type || eventTypeId;

  // Use the appropriate query based on isLearnServe
  const {
    data: eventData,
    isLoading: eventLoading,
    isFetching,
    refetch,
  } = useGetAllEventsQuery(
    {
      page: currentPage,
      limit,
      search: searchQuery,
      start_date: filters?.startDate
        ? moment(filters.startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: filters?.endDate
        ? moment(filters.endDate).format("YYYY-MM-DD")
        : undefined,
      tags: filters?.tags,
      event_type: finalEventType,
      location: filters?.location,
      gender: filters?.gender,
      min_age:
        typeof filters?.age?.[0] === "number" ? filters.age[0] : undefined,
      max_age:
        typeof filters?.age?.[1] === "number" ? filters.age[1] : undefined,
      participation_type: filters?.participation_type || undefined,
      match_my_interest: filters?.matchMyInterest || undefined,
      status: filters?.status,
    },
    {
      refetchOnMountOrArgChange: true,
      skip: shouldSkipQuery,
    }
  );

  useEffect(() => {
    if (filters || searchQuery !== undefined) {
      setCurrentPage(1);
      setAllEvents([]);
      setHasMore(true);
    }
  }, [filters, searchQuery]);

  useEffect(() => {
    if (eventData && !isFetching) {
      if (currentPage === 1) {
        setAllEvents(eventData.data || []);
      } else {
        setAllEvents((prev) => [...prev, ...(eventData.data || [])]);
      }
      setHasMore(currentPage < (eventData?.meta?.pagination?.total_pages || 1));
    }
  }, [eventData, isFetching, currentPage]);

  // Effect to handle window resize and initial setup
  useEffect(() => {
    // Initial setup
    updateGridColumns();

    // Add resize listener
    window.addEventListener("resize", updateGridColumns);

    // Cleanup
    return () => {
      window.removeEventListener("resize", updateGridColumns);
    };
  }, [updateGridColumns]);

  // Function to load more data
  const loadMore = () => {
    if (hasMore && !isFetching) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  // Function to determine button text based on conditions
  const getButtonText = (item: EventData) => {
    // If user is not logged in
    if (!user) {
      if (item.registration_required) {
        return t("COMMON.REGISTER");
      } else {
        return t("COMMON.DETAILS");
      }
    }

    // If user is the creator
    if (item.created_by?.id === user.id) {
      if (
        item.event_status === "completed" ||
        item.event_status === "inprogress"
      ) {
        return t("COMMON.REPOST");
      }
      return t("COMMON.EDIT_TEXT");
    }

    // If user is an organization
    if (user.user_type === "organization") {
      return t("COMMON.VIEW");
    }

    // If due date is passed
    const dueDate = moment(item.due_date);
    const today = moment();
    if (dueDate.isBefore(today, "day")) {
      return t("COMMON.CLOSED");
    }

    // If registration is required and event is full
    if (item.registration_required) {
      const registeredCount = Number(item.registered_volunteers_count) || 0;
      if (registeredCount >= item.participants_needed) {
        return t("COMMON.FULL");
      }
      return t("COMMON.REGISTER");
    }

    // For volunteer user, if registration is not required
    return t("COMMON.DETAILS");
  };

  // Show loader only when actually loading, not when event_type is empty
  if (eventLoading || (event_type && eventTypeLoading)) {
    return <Loader />;
  }

  const hasNoEvents = allEvents.length === 0;

  return (
    <>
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
      {hasNoEvents ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_EVENTS_AVAILABLE")}
        </div>
      ) : (
        <InfiniteScroll
          dataLength={allEvents.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<Loader />}
          endMessage={
            <p className="text-center py-4 text-secondary-102">
              {t("COMMON.NO_MORE_EVENTS")}
            </p>
          }
        >
          <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
            {allEvents.map((item: EventData) => (
              <div className="mb-[5px]" key={item.id}>
                <div className="relative">
                  <Link to={`/event-details/${item.id}`} key={item.id}>
                    {user &&
                      item.created_by?.id === user.id &&
                      (item.event_status !== "completed" && item.event_status !== "inprogress") && (
                        <div className="absolute -left-3 -top-3 z-10">
                          <img
                            src={
                              is_homepage
                                ? card_delete_icon_orange
                                : card_delete_icon
                            }
                            alt="Delete"
                            className="w-[27px] h-[27px] cursor-pointer"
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
                        item[
                        selectedLanguage === "ar" ? "title_ar" : "title_en"
                        ]
                      }
                      className="w-full h-[300px] border border-[#484848] border-b-0 rounded-t-[20px] 
                  object-cover"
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
                    <div
                      dir=""
                      className=" grid grid-cols-2  text-sm text-gray-600 bg-[#000000B2]/70 absolute w-full bottom-0 h-[39px]  items-center"
                    >
                      <span className="flex miniscreen3:text-[12px] smallscreen:text-[10px]  laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm  miniscreen1:text-[13px] xs:text-xs">
                        <img
                          className=" smallscreen:text-[12px] 2xl:w-5 2xl:h-5 w-4 h-4"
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
                          className=" smallscreen:text-[12px] 2xl:w-5 2xl:h-5 w-4 h-4"
                          alt="Time Icon"
                        />
                        {item.start_time && item.end_time ? (
                          <>
                            {moment(item.start_time, "HH:mm:ss").format(
                              "hh:mm"
                            )}{" "}
                            {moment(item.start_time, "HH:mm:ss").format("a") ===
                              "am"
                              ? t("COMMON.AM")
                              : t("COMMON.PM")}{" "}
                            -{" "}
                            {moment(item.end_time, "HH:mm:ss").format("hh:mm")}{" "}
                            {moment(item.end_time, "HH:mm:ss").format("a") ===
                              "am"
                              ? t("COMMON.AM")
                              : t("COMMON.PM")}
                          </>
                        ) : item.start_time ? (
                          <>
                            {moment(item.start_time, "HH:mm:ss").format(
                              "hh:mm"
                            )}{" "}
                            {moment(item.start_time, "HH:mm:ss").format("a") ===
                              "am"
                              ? t("COMMON.AM")
                              : t("COMMON.PM")}
                          </>
                        ) : item.end_time ? (
                          <>
                            {moment(item.end_time, "HH:mm:ss").format("hh:mm")}{" "}
                            {moment(item.end_time, "HH:mm:ss").format("a") ===
                              "am"
                              ? t("COMMON.AM")
                              : t("COMMON.PM")}
                          </>
                        ) : null}
                      </span>
                    </div>
                  </Link>
                </div>
                <div
                  className={`${is_homepage ? "border-primary-801" : "border-primary-5"
                    } rounded-b-[20px] border border-t-0 relative bg-[#fff] px-4 pb-4 eventshadhow mb-[10px]`}
                >
                  <Link to={`/event-details/${item.id}`} key={item.id}>
                    <div className="flex items-center justify-between pt-2 pb-[10px]">
                      <h3 className="2xl:text-[25px] text-[18px] text-secondary-100 font-bold line-clamp-1">
                        {
                          item[
                          selectedLanguage === "ar" ? "title_ar" : "title_en"
                          ]
                        }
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
                          />
                          <p className="  text-secondary-102 gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base-sm line-clamp-1">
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
                        <p className="flex items-center text-secondary-102  gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base-sm">
                          <img
                            className="w-5 h-5 xss:w-5 xss:h-5"
                            src={health}
                          />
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
                              selectedLanguage === "ar"
                                ? "value_ar"
                                : "value_en"
                            ] ?? ""}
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
          </div>
        </InfiniteScroll>
      )}
    </>
  );
};

export default EventListCard;
