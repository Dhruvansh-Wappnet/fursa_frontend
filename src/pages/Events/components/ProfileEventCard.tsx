import React, { useEffect, useState, useRef, useCallback } from "react";
import { Button } from "../../../components/Inputs/Button";
import dateicn from "../../../assets/homepage/dateicn.svg";
import timeicn from "../../../assets/homepage/timeicn.svg";
import health from "../../../assets/homepage/health.svg";
import locations from "../../../assets/homepage/locations.svg";
import learn_type from "../../../assets/homepage/learn_type.svg";
// import mutliuser from "../../../assets/homepage/person_event.svg";
import { useLanguage } from "../../../context/LanguageContext";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { Link } from "react-router-dom";
import { formatDateRange } from "../../../helpers/HelperFunctions";
import { EventData } from "../../../lib/Types/commonTypes";
import { useGetAllOpportunitiesQuery } from "../../../services/authService";
import Loader from "../../../components/UI/Loader";
import { FiltersData } from "../../../pages/Profile/VolunteerProfile/FilterForm";
import InfiniteScroll from "react-infinite-scroll-component";
import card_delete_icon_orange from "../../../assets/voluneteerevent/card_delete_icon_orange.svg";
import { Modal } from "../../../components/Modal";
import DeleteEventModal from "../Modal/DeleteEventModal";

interface ProfileEventCardProps {
  filter_type: "myevents" | "organized_events" | "sponsored_events";
  filters: FiltersData;
  searchQuery: string;
  currentUser: any; // Replace with proper user type
  isPublicProfile?: boolean; // Optional prop for public profile
  user_id?: string; // Optional prop for user ID
}

const ProfileEventCard: React.FC<ProfileEventCardProps> = ({
  filter_type,
  filters,
  searchQuery,
  currentUser,
  isPublicProfile = false, // Optional prop for public profile
  user_id,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [events, setEvents] = useState<EventData[]>([]);

  // Infinite scroll state
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Calculate optimal limit based on grid columns
  const calculateOptimalLimit = useCallback((cols: number): number => {
    // Set max items per page based on column count for complete rows
    if (cols === 1) return 9; // 9 rows of 1
    if (cols === 2) return 8; // 4 rows of 2
    if (cols === 3) return 9; // 3 rows of 3
    return 9; // Default max
  }, []);

  const [limit, setLimit] = useState(9);

  // Update grid columns and limit based on window width
  const updateGridColumns = useCallback(() => {
    const width = window.innerWidth;
    let cols = 1; // Default mobile (grid-cols-1)

    if (width >= 1280 || width >= 1200)
      cols = 3; // 2xl, xl, laptopitms breakpoints (grid-cols-3)
    else if (width >= 768) cols = 2; // md breakpoint (grid-cols-2)
    else cols = 1; // Default mobile (grid-cols-1)

    setLimit(calculateOptimalLimit(cols));
  }, [calculateOptimalLimit]);

  useEffect(() => {
    updateGridColumns();
    window.addEventListener("resize", updateGridColumns);
    return () => {
      window.removeEventListener("resize", updateGridColumns);
    };
  }, [updateGridColumns]);

  const prevFiltersRef = useRef(filters);
  const prevSearchQueryRef = useRef(searchQuery);
  const isFirstRender = useRef(true);

  const { data, isLoading, isFetching, refetch } = useGetAllOpportunitiesQuery(
    {
      filter_type,
      search: searchQuery,
      start_date: filters?.startDate
        ? moment(filters.startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: filters?.endDate
        ? moment(filters.endDate).format("YYYY-MM-DD")
        : undefined,
      opportunity_type: filters?.category,
      status: filters?.status,
      tags: filters?.tags,
      user_id: isPublicProfile ? user_id : undefined,
      page: currentPage,
      limit: limit,
    },
    { refetchOnMountOrArgChange: true }
  );

  // Handle filter changes
  useEffect(() => {
    if (!isFirstRender.current) {
      const filtersChanged =
        JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);
      const searchChanged = prevSearchQueryRef.current !== searchQuery;
      if (filtersChanged || searchChanged) {
        setCurrentPage(1);
        setEvents([]);
        setHasMore(true);
      }
    } else {
      isFirstRender.current = false;
    }
    prevFiltersRef.current = filters;
    prevSearchQueryRef.current = searchQuery;
  }, [filters, searchQuery]);

  // Handle data loading
  useEffect(() => {
    if (data?.data && !isFetching) {
      if (currentPage === 1) {
        setEvents(data.data);
      } else {
        setEvents((prev) => [...prev, ...data.data]);
      }

      if (data?.meta?.pagination) {
        setHasMore(currentPage < data.meta.pagination.total_pages);
      } else {
        // Fallback if no meta
        setHasMore(data.data.length === limit);
      }
    } else if (currentPage === 1 && !isLoading && !isFetching && !data?.data) {
      setEvents([]);
    }
  }, [data, isFetching, currentPage, limit]);

  const loadMore = () => {
    if (!isFetching && hasMore) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    eventId?: string;
    eventTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });

  const getStatusStyles = (status: string) => {
    switch (status?.toLowerCase()) {
      case "inprogress":
        return "bg-primary-505 text-primary-5 ";
      case "completed":
        return "bg-primary-10 text-white";
      case "upcoming":
        return "bg-primary-10 text-white";
      default:
        return "";
    }
  };

  // Function to determine button text based on conditions
  const getButtonText = (item: EventData) => {
    // If user is not logged in
    if (!currentUser) {
      if (item.registration_required) {
        return t("COMMON.REGISTER");
      } else {
        return t("COMMON.DETAILS");
      }
    }

    // If user is the creator
    if (item.created_by?.id === currentUser.id) {
      if (
        item.event_status === "completed" ||
        item.event_status === "inprogress"
      ) {
        return t("COMMON.REPOST");
      }
      return t("COMMON.EDIT_TEXT");
    }

    // If user is an organization
    if (currentUser.user_type === "organization") {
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

  const hasNoEvents = !events || events.length === 0;

  return (
    <div className="">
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
            refetch={() => {
              refetch();
            }}
            eventTitle={deleteModalInfo.eventTitle}
          />
        </Modal>
      )}

      {hasNoEvents && !isLoading && !isFetching ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_EVENTS_AVAILABLE")}
        </div>
      ) : (
        <InfiniteScroll
          dataLength={events.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<Loader />}
          endMessage={
            events.length > 0 ? (
              <p className="text-center py-4 text-secondary-102">
                {t("COMMON.NO_MORE_EVENTS")}
              </p>
            ) : null
          }
          className="overflow-hidden pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px] cross-class-visible"
        >
          <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
            {events.map((item: EventData) => (
              <div key={item.id} className="mobilescreen:pb-6">
                <Link to={`/event-details/${item.id}`} key={item.id}>
                  <div className=" border-[#484848] relative rounded-t-[20px] border-t-[1px] border-l-[1px] border-r-[1px]">
                    {currentUser &&
                      item.created_by?.id === currentUser.id &&
                      (item.event_status !== "completed" && item.event_status !== "inprogress") && (
                        <div className="absolute -left-3 -top-3 z-10">
                          <img
                            src={card_delete_icon_orange}
                            alt="Delete"
                            className="w-[27px] h-[27px] cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setDeleteModalInfo({
                                isOpen: true,
                                eventId: String(item.id),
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
                      className="w-full h-[300px] border border-[#484848] border-b-0 rounded-t-[20px] object-cover"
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
                        {moment(item.start_time, "HH:mm:ss").format("hh:mm")}{" "}
                        {moment(item.start_time, "HH:mm:ss").format("a") ===
                          "am"
                          ? t("COMMON.AM")
                          : t("COMMON.PM")}{" "}
                        - {moment(item.end_time, "HH:mm:ss").format("hh:mm")}{" "}
                        {moment(item.end_time, "HH:mm:ss").format("a") === "am"
                          ? t("COMMON.AM")
                          : t("COMMON.PM")}
                      </span>
                    </div>
                  </div>
                  <div className="border-primary-801 border-b-[1px] border-l-[1px] border-r-[1px] rounded-b-[20px] relative bg-[#fff] px-4 pb-4 eventshadhow mb-[10px]">
                    <div className="flex items-center justify-between pt-2 pb-[10px]">
                      <h3 className="2xl:text-[25px] text-[18px] text-secondary-100 font-bold line-clamp-1">
                        {(() => {
                          const title =
                            item[
                            selectedLanguage == "ar" ? "title_ar" : "title_en"
                            ] || "";
                          return title.length > 12
                            ? `${title.substring(0, 12)}...`
                            : title;
                        })()}
                      </h3>
                      {item?.event_status && (
                        <span
                          className={`px-4 py-1 rounded-full text-sm font-medium ${getStatusStyles(
                            item.event_status
                          )}`}
                        >
                          {item.event_status === "inprogress"
                            ? t("COMMON.IN_PROGRESS")
                            : item.event_status === "completed"
                              ? t("COMMON.FINISHED")
                              : t("COMMON.UPCOMING")}
                        </span>
                      )}
                      {/* <div className="flex items-center gap-[10px] text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base">
                                                <Eye className="w-5 h-5 xss:w-5 xss:h-5 text-primary-5 " />
                                                <p>{item?.view_count}</p>
                                            </div> */}
                    </div>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="flex items-center text-secondary-102  gap-[14px] 2xl:text-lg lg:text-base text-sm xss:text-base pb-4">
                          <img
                            className="w-5 h-5 xss:w-5 xss:h-5"
                            src={learn_type}
                          />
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
                        <Button className="" variant={"orange"} size="xss">
                          {getButtonText(item)}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </InfiniteScroll>
      )}
    </div>
  );
};

export default ProfileEventCard;
