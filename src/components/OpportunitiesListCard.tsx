import React, { useEffect, useRef, useState, useCallback } from "react";

import "react-multi-carousel/lib/styles.css";

import { Button } from "../components/Inputs/Button";
import dateicn from "../assets/homepage/dateicn.svg";
import timeicn from "../assets/homepage/timeicn.svg";
import health from "../assets/homepage/health.svg";
import hours from "../assets/homepage/hours.svg";
import learn_type from "../assets/homepage/learn_type.svg";
import treeplanting_img from "../assets/homepage/treeplanting.png";
import locations from "../assets/homepage/locations.svg";
import person from "../assets/homepage/person.svg";
import person_organized from "../assets/homepage/person_icon_organized.svg";
import person_volunteer from "../assets/homepage/person_icon_blue.svg";
import Loader from "./UI/Loader";
import { useLanguage } from "../context/LanguageContext";
import { useTranslation } from "react-i18next";
import {
  useGetLearnServeOpportunitiesListQuery,
  useGetOpportunitiesListQuery,
} from "../services/authService";
import { Link, useNavigate } from "react-router-dom";
import online from "../assets/voluneteerevent/online.svg";
import urgent from "../assets/voluneteerevent/urgent.svg";
import person_disability_card from "../assets/voluneteerevent/person_disability_card.svg";
import moment from "moment";
import "moment/locale/ar";
import { formatDateRange } from "../helpers/HelperFunctions";
import age from "../assets/voluneteerevent/age.svg";
import {
  LearnServeOpportunityData,
  VolunteerOpportunityData,
} from "../lib/Types/commonTypes";
import relief from "../assets/voluneteerevent/relief.svg";
import card_delete_icon from "../assets/voluneteerevent/card_delete_icon.svg";
import card_delete_icon_organized from "../assets/voluneteerevent/card_delete_icon_organized.svg";
import card_delete_icon_volunteer from "../assets/voluneteerevent/card_delete_icon_blue.svg";
import DeleteOpportunityModal from "../pages/Opportunities/Modal/DeleteOpportunityModal";
import { Modal } from "./Modal";

import { AllOpportunitiesFiltersData } from "../pages/Opportunities/AllOpportuniteFilterModal";
import InfiniteScroll from "react-infinite-scroll-component";
const volunteerData = [
  {
    id: 1,
    image: treeplanting_img,
    title: "Tree planting drive",
    date: "26-27 December",
    time: "10:00 AM - 2:00 PM",
    hours: "4 hrs/day",
    location: "Central park, green",
    spots: "15/20",
    category: "Health",
  },
  {
    id: 2,
    image: treeplanting_img,
    title: "Tree planting drive",
    date: "26-27 December",
    time: "10:00 AM - 2:00 PM",
    hours: "4 hrs/day",
    location: "Central park, green",
    spots: "15/20",
    category: "Health",
  },
  {
    id: 3,
    image: treeplanting_img,
    title: "Tree planting drive",
    date: "26-27 December",
    time: "10:00 AM - 2:00 PM",
    hours: "4 hrs/day",
    location: "Central park, green",
    spots: "15/20",
    category: "Health",
  },
];

interface VolunteerCardProps {
  buttonText?: string;
  isStatic?: boolean;
  isLearnServe?: boolean;
  isOpportunity?: boolean;
  currentUser?: any; // Add current user property
  filters?: AllOpportunitiesFiltersData; // Update to use AllOpportunitiesFiltersData
  searchQuery?: string; // Add searchQuery prop
  is_homepage?: boolean;
}

const OpportunitiesListCard: React.FC<VolunteerCardProps> = ({
  buttonText,
  isStatic = false,
  filters,
  searchQuery = "",
  isLearnServe = false,
  isOpportunity = false,
  currentUser,
  is_homepage = false,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    opportunityId?: string;
    opportunityTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });

  const prevFiltersRef = useRef(filters);
  const prevSearchQueryRef = useRef(searchQuery);
  const isFirstRender = useRef(true);
  const navigate = useNavigate();

  // For infinite scroll
  const [currentPage, setCurrentPage] = useState(1);
  const [allOpportunities, setAllOpportunities] = useState<
    (VolunteerOpportunityData | LearnServeOpportunityData)[]
  >([]);
  const [hasMore, setHasMore] = useState(true);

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
    else if (width >= 768) cols = 2; // md breakpoint (grid-cols-2)
    else cols = 1; // Default mobile (grid-cols-1)

    setGridColumns(cols);
    setLimit(calculateOptimalLimit(cols));
  }, [calculateOptimalLimit]);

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

  // Use the appropriate query based on isLearnServe
  const {
    data: opportunityData,
    isLoading: opportunityLoading,
    isFetching,
    refetch,
  } = isLearnServe
      ? useGetLearnServeOpportunitiesListQuery(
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
          location: filters?.location,
          gender: filters?.gender,
          min_age:
            typeof filters?.age?.[0] === "number" ? filters.age[0] : undefined,
          max_age:
            typeof filters?.age?.[1] === "number" ? filters.age[1] : undefined,
          opportunity_nationality: filters?.opportunity_nationality,
          type: filters?.type,
          in_person: filters?.isInPerson,
          online: filters?.isOnline,
          match_my_interest: filters?.matchMyInterest,
          status: filters?.status,
        },
        { refetchOnMountOrArgChange: true, skip: !hasMore }
      )
      : useGetOpportunitiesListQuery(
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
          location: filters?.location,
          gender: filters?.gender,
          min_age:
            typeof filters?.age?.[0] === "number" ? filters.age[0] : undefined,
          max_age:
            typeof filters?.age?.[1] === "number" ? filters.age[1] : undefined,

          opportunity_nationality: filters?.opportunity_nationality,
          type: filters?.type,
          is_relief: filters?.isRelief,
          is_urgent: filters?.isUrgent,
          is_supports_disabled: filters?.isSpecialNeed,
          match_my_interest: filters?.matchMyInterest,
          status: filters?.status,
        },
        {
          refetchOnMountOrArgChange: true,
          skip: !hasMore,
        }
      );

  useEffect(() => {
    if (!isFirstRender.current) {
      const filtersChanged =
        JSON.stringify(prevFiltersRef.current) !== JSON.stringify(filters);
      const searchChanged = prevSearchQueryRef.current !== searchQuery;
      if (filtersChanged || searchChanged) {
        setCurrentPage(1);
        setAllOpportunities([]);
        setHasMore(true);
      }
    } else {
      isFirstRender.current = false;
    }
    prevFiltersRef.current = filters;
    prevSearchQueryRef.current = searchQuery;
  }, [filters, searchQuery]);

  useEffect(() => {
    if (opportunityData && !isFetching) {
      if (currentPage === 1) {
        setAllOpportunities(opportunityData.data || []);
      } else {
        setAllOpportunities((prev) => [
          ...prev,
          ...(opportunityData.data || []),
        ]);
      }
      setHasMore(
        currentPage < (opportunityData?.meta?.pagination?.total_pages || 1)
      );
    }
  }, [opportunityData, isFetching, currentPage]);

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

  if (opportunityLoading) {
    return <Loader />;
  }

  const hasNoOpportunities = allOpportunities.length === 0;

  return (
    <>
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
            type={isLearnServe ? "learnserve" : "volunteer"}
            setOpenModal={() => setDeleteModalInfo({ isOpen: false })}
            refetch={refetch}
            opportunityTitle={deleteModalInfo.opportunityTitle}
          />
        </Modal>
      )}
      {hasNoOpportunities ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {isLearnServe
            ? t("COMMON.NO_LEARN_SERVE_OPPORTUNITIES_AVAILABLE")
            : t("COMMON.NO_OPPORTUNITIES_AVAILABLE")}
        </div>
      ) : isStatic ? (
        <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
          {volunteerData?.map((item) => (
            <>
              <div key={item.id} className="">
                <div className="relative">
                  <img
                    src={item?.image}
                    alt={item.title}
                    className="w-full h-[300px] border border-[#484848] border-b-0 rounded-t-[20px] 
                            object-cover"
                  />

                  <div
                    dir=""
                    className=" grid grid-cols-2  text-sm text-gray-600 bg-[#484848] absolute w-full bottom-0 h-[39px]  items-center"
                  >
                    <span className="flex miniscreen3:text-[12px]  smallscreen:text-[12px]  laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm  miniscreen1:text-[13px] xs:text-xs">
                      <img
                        className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                        src={dateicn}
                        alt="Date Icon"
                      />{" "}
                      {item.date}
                    </span>

                    <div className="h-[60%] w-[1px] bg-white absolute left-1/2 top-[8px]"></div>

                    <span className="flex miniscreen3:text-[12px] smallscreen:text-[12px]  laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm  miniscreen1:text-[13px] xs:text-xs">
                      <img
                        src={timeicn}
                        className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                        alt="Time Icon"
                      />{" "}
                      {item.time}
                    </span>
                  </div>
                </div>
                <div className="learnserve-boxshaow lg:min-h-[230px] md:min-h-[200px] min-h-[200px] 2xl:px-7 2xl:px-5 px-3 xss:px-3  rounded-b-[20px] border border-primary-5 pb-10 relative bg-[#F7F7F7] min-h-[230px]">
                  <h3 className="2xl:text-[25px] text-lg text-secondary-100 2xl:pb-7 pb-3 font-bold pt-[19px]">
                    {item.title}
                  </h3>
                  <div className="">
                    <div className="grid grid-cols-2 extrasmall:flex-col justify-between pb-[22px]">
                      <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                        <img
                          src={hours}
                          className="w-5 h-5 object-contain"
                          alt="Hours"
                        />
                        {item.hours}
                      </p>
                      <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                        <img
                          src={locations}
                          className="w-5 h-5 object-contain"
                          alt="Location"
                        />
                        <div className="flex-1 overflow-hidden">
                          <p className="line-clamp-1 text-ellipsis overflow-hidden">
                            {item.location}
                          </p>
                        </div>
                      </p>
                    </div>
                    <div className="grid grid-cols-2 extrasmall:flex-col justify-between text-secondary-102 text-lg">
                      {/* <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                        <img
                          src={person}
                          className="w-5 h-5 object-contain"
                          alt="Spots"
                        />
                        {item.spots}
                      </p> */}
                      <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                        <img
                          src={health}
                          className="w-5 h-5 object-contain"
                          alt="Category"
                        />
                        {item.category}
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  className="bg-primary-5 relative mx-auto flex justify-center border-0 bottom-[25px]"
                  variant="primary"
                  size="xss"
                >
                  {buttonText || t("COMMON.REGISTER")}
                </Button>
              </div>
            </>
          ))}
        </div>
      ) : (
        <InfiniteScroll
          dataLength={allOpportunities.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<Loader />}
          endMessage={
            <p className="text-center py-4 text-secondary-102">
              {t("COMMON.NO_MORE_OPPORTUNITIES")}
            </p>
          }
        >
          <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
            {allOpportunities.map(
              (item: VolunteerOpportunityData | LearnServeOpportunityData) => (
                <div key={item.id} className="relative">
                  {currentUser &&
                    item.created_by?.id === currentUser.id &&
                    (item.opportunity_status !== "completed" && item.opportunity_status !== "inprogress") && (
                      <div className="absolute -left-3 -top-3 z-10">
                        <img
                          src={
                            isLearnServe && is_homepage
                              ? card_delete_icon_organized
                              : isOpportunity && is_homepage
                                ? card_delete_icon_volunteer
                                : card_delete_icon
                          }
                          alt="Delete"
                          className="w-[27px] h-[27px] cursor-pointer"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setDeleteModalInfo({
                              isOpen: true,
                              opportunityId: String(item.id),
                              opportunityTitle: {
                                title_en: item.title_en,
                                title_ar: item.title_ar,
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
                  <div className="relative">
                    <Link
                      to={
                        isLearnServe
                          ? `/learn-share-event-detail/${item.id}`
                          : `/volunteer-event-detail/${item.id}`
                      }
                      key={item.id}
                    >
                      <img
                        src={item?.opportunity_images[0]?.image}
                        alt={
                          item[
                          selectedLanguage == "ar" ? "title_ar" : "title_en"
                          ]
                        }
                        className="w-full h-[300px] border border-[#484848] border-b-0 rounded-t-[20px] 
                        object-cover"
                      />
                      {/* Status badges display */}
                      {(("is_supports_disabled" in item &&
                        typeof item.is_supports_disabled === "boolean") ||
                        ("is_urgent" in item &&
                          typeof item.is_urgent === "boolean") ||
                        ("is_relief" in item &&
                          typeof item.is_relief === "boolean")) && (
                          <div className="absolute top-0 right-0 pr-4 pt-4 flex flex-col gap-2">
                            {"is_urgent" in item &&
                              typeof item.is_urgent === "boolean" &&
                              item.is_urgent === true && (
                                <div className="w-8 h-8">
                                  <img
                                    src={urgent}
                                    alt="Urgent"
                                    className="w-full h-full"
                                  />
                                </div>
                              )}
                            {"is_supports_disabled" in item &&
                              typeof item.is_supports_disabled === "boolean" &&
                              item.is_supports_disabled === true && (
                                <div className="w-8 h-8">
                                  <img
                                    src={person_disability_card}
                                    alt="Supports Disabilities"
                                    className="w-full h-full"
                                  />
                                </div>
                              )}
                            {"is_relief" in item &&
                              typeof item.is_relief === "boolean" &&
                              item.is_relief === true && (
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
                        className=" grid grid-cols-2  text-sm text-gray-600 bg-[#000000B2]/70 absolute w-full bottom-0 h-[39px]  items-center"
                      >
                        <span className="flex miniscreen3:text-[12px]  smallscreen:text-[12px]  laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm  miniscreen1:text-[13px] xs:text-xs">
                          <img
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                            src={dateicn}
                            alt="Date Icon"
                          />{" "}
                          {formatDateRange(
                            item.start_date,
                            item.end_date,
                            selectedLanguage,
                            t
                          )}
                        </span>

                        <div className="h-[60%] w-[1px] bg-white absolute left-1/2 top-[8px]"></div>

                        <span className="flex miniscreen3:text-[12px] smallscreen:text-[12px]  laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm  miniscreen1:text-[13px] xs:text-xs">
                          <img
                            src={timeicn}
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                            alt="Time Icon"
                          />{" "}
                          {item.start_time && item.end_time ? (
                            <>
                              {moment(item.start_time, "HH:mm:ss").format(
                                "hh:mm"
                              )}{" "}
                              {moment(item.start_time, "HH:mm:ss").format(
                                "a"
                              ) === "am"
                                ? t("COMMON.AM")
                                : t("COMMON.PM")}{" "}
                              -{" "}
                              {moment(item.end_time, "HH:mm:ss").format(
                                "hh:mm"
                              )}{" "}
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
                              {moment(item.start_time, "HH:mm:ss").format(
                                "a"
                              ) === "am"
                                ? t("COMMON.AM")
                                : t("COMMON.PM")}
                            </>
                          ) : item.end_time ? (
                            <>
                              {moment(item.end_time, "HH:mm:ss").format(
                                "hh:mm"
                              )}{" "}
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
                    className={`learnserve-boxshaow 2xl:px-7 2xl:px-5 px-3 xss:px-3 rounded-b-[20px] border pb-10 relative bg-[#F7F7F7] ${isLearnServe && is_homepage
                      ? "border-primary-803"
                      : isOpportunity && is_homepage
                        ? "border-primary-802"
                        : "border-primary-5"
                      }`}
                  >
                    <Link
                      to={
                        isLearnServe
                          ? `/learn-share-event-detail/${item.id}`
                          : `/volunteer-event-detail/${item.id}`
                      }
                      key={item.id}
                    >
                      <h3 className="2xl:text-[25px] text-lg text-secondary-100 2xl:pb-7 pb-3 font-bold pt-[19px] truncate whitespace-nowrap overflow-hidden">
                        {
                          item[
                          selectedLanguage == "ar" ? "title_ar" : "title_en"
                          ]
                        }
                      </h3>
                      <div className="">
                        <div className="grid grid-cols-2 extrasmall:flex-col justify-between pb-[22px]">
                          <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            {isLearnServe ? (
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
                                  alt="Hours"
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
                          <p className="flex items-center text-secondary-102 2xl:text-lg laptopmain:text-base lg:text-base text-sm xss:text-base gap-2 leading-tight">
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
                                  if (isLearnServe) {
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
                              src={
                                isLearnServe && is_homepage
                                  ? person_organized
                                  : isOpportunity && is_homepage
                                    ? person_volunteer
                                    : person
                              }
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
                              alt={t("COMMON.CATEGORY")}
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
                                  if (isLearnServe) {
                                    // Navigate to learn-and-serve-list with tag filter
                                    navigate(
                                      `/learn-and-share-list?tags=${encodeURIComponent(
                                        interestValue
                                      )}`
                                    );
                                  } else {
                                    // Navigate to volunteer-opportunities-list with tag filter
                                    navigate(
                                      `/volunteer-opportunities-list?tags=${encodeURIComponent(
                                        interestValue
                                      )}`
                                    );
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
                    className={`${isLearnServe && is_homepage
                      ? "bg-primary-803"
                      : isOpportunity && is_homepage
                        ? "bg-primary-802"
                        : "bg-primary-5"
                      } relative mx-auto flex justify-center border-0 bottom-[25px]`}
                    variant="primary"
                    size="xss"
                    onClick={() =>
                      navigate(
                        isLearnServe
                          ? `/learn-share-event-detail/${item.id}`
                          : `/volunteer-event-detail/${item.id}`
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
    </>
  );
};

export default OpportunitiesListCard;
