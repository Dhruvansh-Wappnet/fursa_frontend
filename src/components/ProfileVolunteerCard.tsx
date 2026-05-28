import React, { useEffect, useState, useRef, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/LanguageContext";
import { useGetAllOpportunitiesQuery, useGetUserOpportunitiesQuery } from "../services/authService";
import { Button } from "./Inputs/Button";
import Loader from "./UI/Loader";
import moment from "moment";
import InfiniteScroll from "react-infinite-scroll-component";
import card_delete_icon_organized from "../assets/voluneteerevent/card_delete_icon_organized.svg";
import card_delete_icon_volunteer from "../assets/voluneteerevent/card_delete_icon_blue.svg";
import { Modal } from "./Modal";
import DeleteOpportunityModal from "../pages/Opportunities/Modal/DeleteOpportunityModal";

// Import images
import dateicn from "../assets/homepage/dateicn.svg";
import timeicn from "../assets/homepage/timeicn.svg";
import health from "../assets/homepage/health.svg";
import locations from "../assets/homepage/locations.svg";
import online from "../assets/voluneteerevent/online.svg";
import urgent from "../assets/voluneteerevent/urgent.svg";
import person_disability_card from "../assets/voluneteerevent/person_disability_card.svg";
import relief from "../assets/voluneteerevent/relief.svg";
// import person from "../assets/homepage/person.svg";
import person_volunteer from "../assets/homepage/person_icon_blue.svg";
import person_organized from "../assets/homepage/person_icon_organized.svg";
import age from "../assets/voluneteerevent/age.svg";
import learn_type from "../assets/homepage/learn_type.svg";
import { FiltersData } from "../pages/Profile/VolunteerProfile/FilterForm";
import { formatDateRange } from "../helpers/HelperFunctions";
import {
  LearnServeOpportunityData,
  VolunteerOpportunityData,
} from "../lib/Types/commonTypes";

interface ProfileVolunteerCardProps {
  buttonText?: string;
  filter_type: "registered" | "organized" | "attendee" | "sponsored";
  filters?: FiltersData;
  searchQuery?: string;
  currentUser?: any; // Add current user property
  isPublicProfile?: boolean; // Add isPublicProfile prop
  user_id?: string; // Add user_id prop for public profile
  type?: "registered" | "organized" | "attendee" | "sponsored"; // Add type prop
  useNewApi?: boolean; // Flag to determine which API to use
}

const ProfileVolunteerCard: React.FC<ProfileVolunteerCardProps> = ({
  buttonText,
  filter_type,
  filters,
  searchQuery = "",
  currentUser,
  isPublicProfile = false, // Add isPublicProfile prop
  user_id, // Add user_id prop for public profile
  type,
  useNewApi = false, // Default to false (use old API)
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [opportunities, setOpportunities] = useState<
    (VolunteerOpportunityData | LearnServeOpportunityData)[]
  >([]);
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    opportunityId?: string;
    opportunityTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });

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

  // Use new API only when explicitly told to (for volunteer profile's registered/organized tabs)
  const isNewApiTab = useNewApi && (filter_type === "registered" || filter_type === "organized");

  const { data: newData, isLoading: newIsLoading, isFetching: newIsFetching, refetch: newRefetch } = useGetUserOpportunitiesQuery(
    {
      filter_type: filter_type as "registered" | "organized",
      search: searchQuery,
      start_date: filters?.startDate
        ? moment(filters.startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: filters?.endDate
        ? moment(filters.endDate).format("YYYY-MM-DD")
        : undefined,
      opportunity_type: filters?.opportunity_type as "volunteer" | "learn" | undefined,
      opportunity_status: filters?.opportunity_status,
      tags: filters?.tags,
      user_id: isPublicProfile ? user_id : undefined,
      page: currentPage,
      limit: limit,
    },
    { skip: !isNewApiTab, refetchOnMountOrArgChange: true }
  );

  const { data: oldData, isLoading: oldIsLoading, isFetching: oldIsFetching, refetch: oldRefetch } = useGetAllOpportunitiesQuery(
    {
      filter_type: filter_type === "registered" ? "volunteer" : filter_type,
      search: searchQuery,
      start_date: filters?.startDate
        ? moment(filters.startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: filters?.endDate
        ? moment(filters.endDate).format("YYYY-MM-DD")
        : undefined,
      opportunity_type: filters?.opportunity_type || filters?.category,
      status: filters?.opportunity_status || filters?.status,
      tags: filters?.tags,
      user_id: isPublicProfile ? user_id : undefined,
      page: currentPage,
      limit: limit,
    },
    { skip: isNewApiTab, refetchOnMountOrArgChange: true }
  );

  // Use the appropriate data based on the tab
  const data = isNewApiTab ? newData : oldData;
  const isLoading = isNewApiTab ? newIsLoading : oldIsLoading;
  const isFetching = isNewApiTab ? newIsFetching : oldIsFetching;
  const refetch = isNewApiTab ? newRefetch : oldRefetch;

  // Handle filter changes
  useEffect(() => {
    if (!isFirstRender.current) {
      const filtersChanged =
        JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);
      const searchChanged = prevSearchQueryRef.current !== searchQuery;
      if (filtersChanged || searchChanged) {
        setCurrentPage(1);
        setOpportunities([]);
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
        setOpportunities(data.data);
      } else {
        setOpportunities((prev) => [...prev, ...data.data]);
      }

      if (data?.meta?.pagination) {
        setHasMore(currentPage < data.meta.pagination.total_pages);
      } else {
        // Fallback if no meta
        setHasMore(data.data.length === limit);
      }
    } else if (currentPage === 1 && !isLoading && !isFetching && !data?.data) {
      setOpportunities([]);
    }
  }, [data, isFetching, currentPage, limit]);

  const loadMore = () => {
    if (!isFetching && hasMore) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const getStatusStyles = (status: string, opportunity_type: string) => {
    switch (status?.toLowerCase()) {
      case "inprogress":
        return "bg-primary-505 text-primary-5 ";
      case "completed":
        const typeClasses: Record<
          Exclude<ProfileVolunteerCardProps["type"], undefined>,
          string
        > = {
          registered:
            opportunity_type === "volunteer_opportunity"
              ? "bg-primary-802 text-white"
              : "bg-primary-803 text-white",
          organized:
            opportunity_type === "volunteer_opportunity"
              ? "bg-primary-802 text-white"
              : "bg-primary-803 text-white",
          attendee: "bg-primary-803 text-white",
          sponsored:
            opportunity_type === "volunteer_opportunity"
              ? "bg-primary-802 text-white"
              : "bg-primary-803 text-white",
        };
        return typeClasses[type as keyof typeof typeClasses] ?? "";
      case "upcoming":
        return "bg-primary-10 text-white";
      default:
        return "";
    }
  };

  const getBgClassByType = (
    type: Exclude<ProfileVolunteerCardProps["type"], undefined>,
    opportunity_type: string
  ) => {
    // if (status !== "completed") return "bg-primary-802";

    const map: Record<
      Exclude<ProfileVolunteerCardProps["type"], undefined>,
      string
    > = {
      registered:
        opportunity_type === "volunteer_opportunity"
          ? "bg-primary-802"
          : "bg-primary-803",
      organized:
        opportunity_type === "volunteer_opportunity"
          ? "bg-primary-802"
          : "bg-primary-803",
      attendee: "bg-primary-803",
      sponsored:
        opportunity_type === "volunteer_opportunity"
          ? "bg-primary-802"
          : "bg-primary-803",
    };

    return type ? map[type] || "bg-primary-802" : "bg-primary-802";
  };

  const getBorderClassByType = (
    type: Exclude<ProfileVolunteerCardProps["type"], undefined>,
    // status: string
    opportunity_type: string
  ) => {
    // if (status !== "completed") return "border-primary-802";

    const map: Record<
      Exclude<ProfileVolunteerCardProps["type"], undefined>,
      string
    > = {
      registered:
        opportunity_type === "volunteer_opportunity"
          ? "border-primary-802"
          : "border-primary-803",
      organized:
        opportunity_type === "volunteer_opportunity"
          ? "border-primary-802"
          : "border-primary-803",
      attendee: "border-primary-803",
      sponsored:
        opportunity_type === "volunteer_opportunity"
          ? "border-primary-802"
          : "border-primary-803",
    };

    return type ? map[type] || "border-primary-802" : "border-primary-802";
  };

  const getDeleteIconByType = (
    type: ProfileVolunteerCardProps["type"],
    // status: string
    opportunity_type: string
  ) => {
    // if (status === "completed") {
    const iconMap: Record<
      Exclude<ProfileVolunteerCardProps["type"], undefined>,
      string
    > = {
      registered:
        opportunity_type === "volunteer_opportunity"
          ? card_delete_icon_volunteer
          : card_delete_icon_organized,
      organized:
        opportunity_type === "volunteer_opportunity"
          ? card_delete_icon_volunteer
          : card_delete_icon_organized,
      attendee: card_delete_icon_organized,
      sponsored:
        opportunity_type === "volunteer_opportunity"
          ? card_delete_icon_volunteer
          : card_delete_icon_organized, // fallback or you can customize
    };
    return type
      ? iconMap[type] || card_delete_icon_volunteer
      : card_delete_icon_volunteer;
    // }

    // default if not completed
    // return card_delete_icon_volunteer;
  };

  const getPersonIconByType = (
    type: ProfileVolunteerCardProps["type"],
    // status: string
    opportunity_type: string
  ) => {
    // if (status === "completed") {
    const iconMap: Record<
      Exclude<ProfileVolunteerCardProps["type"], undefined>,
      string
    > = {
      registered:
        opportunity_type === "volunteer_opportunity"
          ? person_volunteer
          : person_organized,
      organized:
        opportunity_type === "volunteer_opportunity"
          ? person_volunteer
          : person_organized,
      attendee: person_organized,
      sponsored:
        opportunity_type === "volunteer_opportunity"
          ? person_volunteer
          : person_organized, // fallback or customize
    };
    return type ? iconMap[type] || person_volunteer : person_volunteer;
    // }

    // default if not completed
    // return person_volunteer;
  };

  // Function to determine button text based on conditions
  const getButtonText = (
    item: VolunteerOpportunityData | LearnServeOpportunityData
  ) => {
    // 1. If a custom buttonText prop is provided, use it.
    if (buttonText) return buttonText;

    // 2. If item is undefined, default to "Register".
    if (!item) return t("COMMON.REGISTER");

    // 3. If the current user is the creator:
    if (currentUser && item.created_by?.id === currentUser.id) {
      // If opportunity is completed, show "Repost"
      if (
        item.opportunity_status === "inprogress" ||
        item.opportunity_status === "completed" ||
        moment().isAfter(moment(item.start_date).startOf("day"))
      ) {
        return t("COMMON.REPOST");
      }
      return t("COMMON.EDIT_TEXT");
    }

    const dueDate = moment(item.due_date);
    const today = moment();

    // 4. If the user is already registered:
    if (
      currentUser &&
      item.all_registered_user &&
      Array.isArray(item.all_registered_user)
    ) {
      const isRegistered = item.all_registered_user.some(
        (user) => user.id === currentUser.id
      );
      if (isRegistered) {
        // If registered and opportunity is completed, show "Closed"
        if (dueDate.isBefore(today, "day")) {
          return t("COMMON.CLOSED");
        }
        return t("COMMON.UNREGISTER");
      }
    }

    // 5. If the due date has passed, show "Closed"
    if (dueDate.isBefore(today, "day")) {
      return t("COMMON.CLOSED");
    }

    // 6. If the opportunity is full, show "Full"
    const isVolunteerOpp = "registered_volunteers_count" in item;
    const registeredCount = isVolunteerOpp
      ? (item as VolunteerOpportunityData).registered_volunteers_count
      : (item as LearnServeOpportunityData).registered_volunteers_count;

    if (registeredCount >= item.participants_needed) {
      return t("COMMON.FULL");
    }

    // 7. If the user is an organization, show "View"
    if (currentUser && currentUser.user_type === "organization") {
      return t("COMMON.VIEW");
    }

    // 8. Default: "Register"
    return t("COMMON.REGISTER");
  };

  const hasNoOpportunities = !opportunities || opportunities.length === 0;

  return (
    <div className="">
      {deleteModalInfo.isOpen && (
        <Modal
          title={t("COMMON.DELETE_OPPORTUNITY")}
          open={deleteModalInfo.isOpen}
          onClose={() => setDeleteModalInfo({ isOpen: false })}
          size="small"
          position="default"
        >
          <DeleteOpportunityModal
            opportunityId={deleteModalInfo.opportunityId!}
            type={(() => {
              const opp = opportunities.find(
                (o) => String(o.id) === deleteModalInfo.opportunityId
              );
              if (
                opp &&
                (opp as any).opportunity_type === "learn_serve_opportunity"
              ) {
                return "learnserve";
              }
              return "volunteer";
            })()}
            setOpenModal={() => setDeleteModalInfo({ isOpen: false })}
            refetch={() => {
              refetch();
            }}
            opportunityTitle={deleteModalInfo.opportunityTitle}
          />
        </Modal>
      )}

      {hasNoOpportunities && !isLoading && !isFetching ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_VOLUNTEER_OPPORTUNITIES_AVAILABLE")}
        </div>
      ) : (
        <InfiniteScroll
          dataLength={opportunities.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<Loader />}
          endMessage={
            opportunities.length > 0 ? (
              <p className="text-center py-4 text-secondary-102">
                {t("COMMON.NO_MORE_OPPORTUNITIES")}
              </p>
            ) : null
          }
          className="overflow-hidden pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px] cross-class-visible"
        >
          <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
            {opportunities.map(
              (item: VolunteerOpportunityData | LearnServeOpportunityData) => (
                <div key={item.id} className="mobilescreen:pb-6">
                  <div className="relative">
                    <Link
                      to={
                        item.opportunity_type === "volunteer_opportunity"
                          ? `/volunteer-event-detail/${item.id}`
                          : `/learn-share-event-detail/${item.id}`
                      }
                      key={item.id}
                    >
                      {currentUser &&
                        item.created_by?.id === currentUser.id &&
                        (item.opportunity_status !== "completed" && item.opportunity_status !== "inprogress") && (
                          <div className="absolute -left-3 -top-3 z-10">
                            <img
                              src={getDeleteIconByType(
                                type,
                                item?.opportunity_type
                              )}
                              alt="Delete"
                              className="w-[27px] h-[27px] cursor-pointer"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDeleteModalInfo({
                                  isOpen: true,
                                  opportunityId: String(item.id),
                                  opportunityTitle: {
                                    title_en: (item as any).title_en,
                                    title_ar: (item as any).title_ar,
                                  },
                                });
                              }}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            />
                          </div>
                        )}
                      <img
                        src={item?.opportunity_images?.[0]?.image}
                        alt={
                          item[
                          selectedLanguage == "ar" ? "title_ar" : "title_en"
                          ]
                        }
                        className="w-full h-[300px] border border-[#484848] border-b-0 rounded-t-[20px] object-cover"
                      />
                      {/* Status Icons */}
                      {(("is_supports_disabled" in item &&
                        item.is_supports_disabled) ||
                        ("is_urgent" in item && item.is_urgent) ||
                        ("is_relief" in item && item.is_relief)) && (
                          <div className="absolute top-0 right-0 pr-4 pt-4 flex flex-col gap-2">
                            {"is_urgent" in item && item.is_urgent && (
                              <div className="w-8 h-8">
                                <img
                                  src={urgent}
                                  alt="Urgent"
                                  className="w-full h-full"
                                />
                              </div>
                            )}
                            {"is_supports_disabled" in item &&
                              item.is_supports_disabled && (
                                <div className="w-8 h-8">
                                  <img
                                    src={person_disability_card}
                                    alt="Supports Disabilities"
                                    className="w-full h-full"
                                  />
                                </div>
                              )}
                            {"is_relief" in item && item.is_relief && (
                              <div className="w-8 h-8">
                                <img
                                  src={relief}
                                  alt="Relief"
                                  className="w-full h-full"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      <div
                        dir=""
                        className="grid grid-cols-2 text-sm text-gray-600 bg-[#000000B2]/70 absolute w-full bottom-0 h-[39px] items-center"
                      >
                        <span className="flex miniscreen3:text-[12px] xs3:text-[10px] laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs2:text-[11px]">
                          <img
                            src={dateicn}
                            alt="Date Icon"
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                          />
                          {formatDateRange(
                            item.start_date,
                            item.end_date,
                            selectedLanguage,
                            t
                          )}
                        </span>

                        <div className="h-[60%] w-[1px] bg-white absolute left-1/2 top-[8px]"></div>

                        <span className="text-white miniscreen3:text-[12px] xs3:text-[10px] laptopitms:text-xs flex justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs2:text-[11px]">
                          <img
                            src={timeicn}
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                            alt="Time Icon"
                          />
                          {moment(item.start_time, "HH:mm:ss").format("hh:mm")}{" "}
                          {moment(item.start_time, "HH:mm:ss").format("a") ===
                            "am"
                            ? t("COMMON.AM")
                            : t("COMMON.PM")}{" "}
                          - {moment(item.end_time, "HH:mm:ss").format("hh:mm")}{" "}
                          {moment(item.end_time, "HH:mm:ss").format("a") ===
                            "am"
                            ? t("COMMON.AM")
                            : t("COMMON.PM")}
                        </span>
                      </div>
                    </Link>
                  </div>
                  <div
                    className={`boxshadows 2xl:px-7 2xl:px-5 px-3 xss:px-3 rounded-b-[20px] border ${getBorderClassByType(
                      type as Exclude<
                        ProfileVolunteerCardProps["type"],
                        undefined | "sponsored"
                      >,
                      item?.opportunity_type
                    )} pb-10 relative bg-[#F7F7F7]`}
                  >
                    <Link
                      to={
                        item.opportunity_type === "volunteer_opportunity"
                          ? `/volunteer-event-detail/${item.id}`
                          : `/learn-share-event-detail/${item.id}`
                      }
                      key={item.id}
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="2xl:text-[25px] text-lg text-secondary-100 2xl:pb-7 pb-3 font-bold pt-[19px] truncate whitespace-nowrap overflow-hidden">
                          {(() => {
                            const title =
                              item[
                              selectedLanguage == "ar"
                                ? "title_ar"
                                : "title_en"
                              ];
                            return title.length > 10
                              ? `${title.substring(0, 10)}...`
                              : title;
                          })()}
                        </h3>
                        {/* Hide status when using new API for the "organized" tab in volunteer profile */}
                        {!(useNewApi && filter_type === "organized") &&
                          item.opportunity_status && (
                            <span
                              className={`px-4 py-1 rounded-full text-sm font-medium ${getStatusStyles(
                                item.opportunity_status,
                                item.opportunity_type
                              )}`}
                            >
                              {item.opportunity_status === "inprogress"
                                ? t("COMMON.IN_PROGRESS")
                                : item.opportunity_status === "completed"
                                  ? t("COMMON.FINISHED")
                                  : t("COMMON.UPCOMING")}
                            </span>
                          )}
                      </div>

                      <div className="">
                        <div className="grid grid-cols-2 extrasmall:flex-col justify-between pb-[22px]">
                          <p className="flex items-center text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            {item.opportunity_type ===
                              "learn_serve_opportunity" ? (
                              <>
                                <img
                                  src={learn_type}
                                  className="w-5 h-5 object-contain"
                                  alt="Learning Type"
                                />
                                <span className="line-clamp-1">
                                  {
                                    (() => {
                                      const val = (item as LearnServeOpportunityData)
                                        .learning_type_display?.[
                                          selectedLanguage == "ar" ? "value_ar" : "value_en"
                                        ] ?? "";
                                      return val.length > 12 ? val.slice(0, 12) + ".." : val;
                                    })()
                                  }
                                </span>
                              </>
                            ) : (
                              <>
                                <img
                                  src={age}
                                  className="w-5 h-5 object-contain"
                                  alt="Age"
                                />
                                {(item as VolunteerOpportunityData)?.from_age}
                                {(item as VolunteerOpportunityData)?.to_age ? (
                                  <>
                                    <span className="text-secondary-102">
                                      {" "}
                                      -{" "}
                                    </span>
                                    {(item as VolunteerOpportunityData)?.to_age}
                                  </>
                                ) : (
                                  <span className="text-secondary-102">
                                    {" "}
                                    +{" "}
                                  </span>
                                )}
                              </>
                            )}
                          </p>
                          <p className="flex items-center text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            <img
                              src={
                                (item as LearnServeOpportunityData).format ===
                                  "ONLINE" ||
                                  ((item as LearnServeOpportunityData)
                                    .format_display &&
                                    ((
                                      item as LearnServeOpportunityData
                                    ).format_display.value_en.toLowerCase() ===
                                      "online" ||
                                      (
                                        item as LearnServeOpportunityData
                                      ).format_display.value_ar.toLowerCase() ===
                                      "عن بعد"))
                                  ? online
                                  : locations
                              }
                              className="w-5 h-5 object-contain"
                              alt="Location"
                            />
                            <div className="flex-1 overflow-hidden">
                              <p className="line-clamp-1 text-ellipsis overflow-hidden">
                                {(() => {
                                  const isOnline = (item as LearnServeOpportunityData)
                                    .format === "ONLINE" ||
                                    ((item as LearnServeOpportunityData)
                                      .format_display &&
                                      ((
                                        item as LearnServeOpportunityData
                                      ).format_display.value_en.toLowerCase() ===
                                        "online" ||
                                        (
                                          item as LearnServeOpportunityData
                                        ).format_display.value_ar.toLowerCase() ===
                                        "عن بعد"));

                                  if (isOnline) {
                                    return t("COMMON.ONLINE");
                                  }

                                  // For learn and serve in-person opportunities
                                  if (item.opportunity_type === "learn_serve_opportunity") {
                                    return t("COMMON.IN_PERSON");
                                  }

                                  // For volunteer opportunities, show location
                                  const locationText = item[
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
                          </p>
                        </div>

                        <div className="grid grid-cols-2 extrasmall:flex-col justify-between text-secondary-102 text-lg">
                          <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            <img
                              src={getPersonIconByType(
                                type,
                                item?.opportunity_type
                              )}
                              className="w-5 h-5 object-contain"
                              alt="Spots"
                            />
                            {`${(item as VolunteerOpportunityData)
                              .registered_volunteers_count
                              }/${item.participants_needed}`}
                          </p>
                          <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            <img
                              src={health}
                              className="w-5 h-5 object-contain"
                              alt="Category"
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
                                  // Redirect based on opportunity type
                                  if (item.opportunity_type === "learn_serve_opportunity") {
                                    // Navigate to learn-and-serve-list with tag filter
                                    navigate(`/learn-and-share-list?tags=${encodeURIComponent(interestValue)}`);
                                  } else {
                                    // Navigate to volunteer-opportunities-list with tag filter
                                    navigate(`/volunteer-opportunities-list?tags=${encodeURIComponent(interestValue)}`);
                                  }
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
                      </div>
                    </Link>
                  </div>

                  <Button
                    className={`${getBgClassByType(
                      type as Exclude<
                        ProfileVolunteerCardProps["type"],
                        undefined | "sponsored"
                      >,
                      item?.opportunity_type
                    )} relative mx-auto flex justify-center bottom-[25px]`}
                    variant="primary"
                    size="xss"
                    onClick={() =>
                      navigate(
                        item.opportunity_type === "volunteer_opportunity"
                          ? `/volunteer-event-detail/${item.id}`
                          : `/learn-share-event-detail/${item.id}`
                      )
                    }
                  >
                    {getButtonText(item)}
                  </Button>
                </div>
              )
            )}
          </div>
        </InfiniteScroll>
      )}
    </div>
  );
};

export default ProfileVolunteerCard;
