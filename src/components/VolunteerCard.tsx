import React, { useEffect, useRef, useState } from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../components/Inputs/Button";
import { useLanguage } from "../context/LanguageContext";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { Link, useNavigate } from "react-router-dom";
import { formatDateRange } from "../helpers/HelperFunctions";
import {
  VolunteerOpportunityData,
  LearnServeOpportunityData,
} from "../lib/Types/commonTypes";
import {
  useGetOpportunitiesListQuery,
  useGetLearnServeOpportunitiesListQuery,
} from "../services/authService";
import dateicn from "../assets/homepage/dateicn.svg";
import timeicn from "../assets/homepage/timeicn.svg";
import health from "../assets/homepage/health.svg";
import learn_type from "../assets/homepage/learn_type.svg";
import age from "../assets/voluneteerevent/age.svg";
import locations from "../assets/homepage/locations.svg";
import online from "../assets/voluneteerevent/online.svg";
import person from "../assets/homepage/person.svg";
import person_organized from "../assets/homepage/person_icon_organized.svg";
import person_volunteer from "../assets/homepage/person_icon_blue.svg";
import urgent from "../assets/voluneteerevent/urgent.svg";
import person_disability_card from "../assets/voluneteerevent/person_disability_card.svg";
import relief from "../assets/voluneteerevent/relief.svg";
import card_delete_icon from "../assets/voluneteerevent/card_delete_icon.svg";
import card_delete_icon_organized from "../assets/voluneteerevent/card_delete_icon_organized.svg";
import card_delete_icon_volunteer from "../assets/voluneteerevent/card_delete_icon_blue.svg";
import { Modal } from "./Modal";
import DeleteOpportunityModal from "../pages/Opportunities/Modal/DeleteOpportunityModal";
import Loader from "./UI/Loader";
import { AllOpportunitiesFiltersData } from "../pages/Opportunities/AllOpportuniteFilterModal";

interface VolunteerCardProps {
  isOpportunity?: boolean;
  isLearnServe?: boolean;
  currentUser?: any;
  filters?: AllOpportunitiesFiltersData;
  searchQuery?: string;
  onNavigationVisibilityChange?: (isVisible: boolean) => void;
  buttonText?: string; // Optional override for button text
  is_homepage?: boolean; // Optional prop to indicate if it's on the homepage
}

const responsive = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 1200 }, items: 3 },
  desktop: { breakpoint: { max: 1200, min: 800 }, items: 2 },
  tablet: { breakpoint: { max: 800, min: 464 }, items: 1 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
};

const VolunteerCard: React.FC<VolunteerCardProps> = ({
  isOpportunity,
  isLearnServe,
  currentUser,
  filters,
  searchQuery,
  onNavigationVisibilityChange,
  buttonText,
  is_homepage = false,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [maxVisibleItems, setMaxVisibleItems] = useState(3);
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    opportunityId?: string;
    opportunityTitle?: { title_en: string; title_ar: string };
  }>({ isOpen: false });
  const carouselRef = useRef<Carousel>(null);
  const navigate = useNavigate();

  const queryParamsForOpportunity = {
    page: 1,
    limit: 6,
    search: searchQuery,
    start_date: filters?.startDate
      ? moment(filters.startDate).format("YYYY-MM-DD")
      : undefined,
    end_date: filters?.endDate
      ? moment(filters.endDate).format("YYYY-MM-DD") // Fixed typo: was "YYY-MM-DD"
      : undefined,
    tags: filters?.tags,
    location: filters?.location,
    gender: filters?.gender,
    min_age: typeof filters?.age?.[0] === "number" ? filters.age[0] : undefined,
    max_age: typeof filters?.age?.[1] === "number" ? filters.age[1] : undefined,
    opportunity_nationality: filters?.opportunity_nationality,
    type: filters?.type,
    is_relief: filters?.isRelief,
    is_urgent: filters?.isUrgent,
    is_supports_disabled: filters?.isSpecialNeed,
    match_my_interest: filters?.matchMyInterest,
    status: filters?.status,
  };

  const queryParamsForLearnServe = {
    page: 1,
    limit: 6,
    search: searchQuery,
    start_date: filters?.startDate
      ? moment(filters.startDate).format("YYYY-MM-DD")
      : undefined,
    end_date: filters?.endDate
      ? moment(filters.endDate).format("YYYY-MM-DD") // Fixed typo: was "YYY-MM-DD"
      : undefined,
    tags: filters?.tags,
    location: filters?.location,
    gender: filters?.gender,
    min_age: typeof filters?.age?.[0] === "number" ? filters.age[0] : undefined,
    max_age: typeof filters?.age?.[1] === "number" ? filters.age[1] : undefined,
    opportunity_nationality: filters?.opportunity_nationality,
    type: filters?.type,
    in_person: filters?.isInPerson,
    online: filters?.isOnline,
    match_my_interest: filters?.matchMyInterest,
    status: filters?.status,
  };

  const {
    data: opportunityData,
    isLoading: opportunityLoading,
    refetch: refetchVolunteer,
  } = useGetOpportunitiesListQuery(
    isOpportunity && !isLearnServe ? queryParamsForOpportunity : undefined,
    { skip: !isOpportunity || isLearnServe, refetchOnMountOrArgChange: true }
  );

  const {
    data: learnServeData,
    isLoading: learnServeLoading,
    refetch: refetchLearnServe,
  } = useGetLearnServeOpportunitiesListQuery(
    isLearnServe ? queryParamsForLearnServe : undefined,
    { skip: !isLearnServe, refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    isLearnServe ? refetchLearnServe() : refetchVolunteer();
  }, [filters, searchQuery]);

  const data = isLearnServe ? learnServeData?.data : opportunityData?.data;

  // Reset carousel when data changes (filters/search)
  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.goToSlide(0);
      setCurrentSlide(0);
    }
  }, [data, filters, searchQuery]);

  useEffect(() => {
    setTotalItems(data?.length || 0);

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
  }, [data]);

  useEffect(() => {
    const isNavigationVisible = data?.length > maxVisibleItems;
    onNavigationVisibilityChange?.(isNavigationVisible);
  }, [data?.length, maxVisibleItems, onNavigationVisibilityChange]);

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

  const getButtonText = (
    item: VolunteerOpportunityData | LearnServeOpportunityData
  ) => {
    if (buttonText) return buttonText;
    if (!item) return t("COMMON.REGISTER");

    if (currentUser && item.created_by?.id === currentUser.id) {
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

    if (
      currentUser &&
      item.all_registered_user &&
      Array.isArray(item.all_registered_user)
    ) {
      const isRegistered = item.all_registered_user.some(
        (user) => user.id === currentUser.id
      );
      if (isRegistered) {
        if (dueDate.isBefore(today, "day")) {
          return t("COMMON.CLOSED");
        }
        return t("COMMON.UNREGISTER");
      }
    }

    if (dueDate.isBefore(today, "day")) {
      return t("COMMON.CLOSED");
    }

    const isVolunteerOpp = "registered_volunteers_count" in item;
    const registeredCount = isVolunteerOpp
      ? (item as VolunteerOpportunityData).registered_volunteers_count
      : (item as LearnServeOpportunityData).registered_volunteers_count;

    if (registeredCount >= item.participants_needed) {
      return t("COMMON.FULL");
    }

    if (currentUser && currentUser.user_type === "organization") {
      return t("COMMON.VIEW");
    }

    return t("COMMON.REGISTER");
  };

  const shouldShowDeleteIcon = (
    item: {
      created_by?: { id?: string | number };
      opportunity_status?: string;
    },
    currentUser?: { id: string | number }
  ) => {
    if (item.opportunity_status === "completed" || item.opportunity_status === "inprogress") {
      return false;
    }
    return !!(
      currentUser &&
      item.created_by &&
      item.created_by.id !== undefined &&
      item.created_by.id === currentUser.id
    );
  };

  if (
    (isLearnServe && learnServeLoading) ||
    (!isLearnServe && opportunityLoading)
  ) {
    return <Loader />;
  }

  const hasNoOpportunities = !data || data?.length === 0;

  const getFormattedDateRange = (item: any) => {
    return formatDateRange(item.start_date, item.end_date, selectedLanguage, t);
  };

  return (
    <div className="relative">
      {/* Delete Opportunity Modal */}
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
            refetch={isLearnServe ? refetchLearnServe : refetchVolunteer}
            opportunityTitle={deleteModalInfo.opportunityTitle}
          />
        </Modal>
      )}
      {hasNoOpportunities ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {isLearnServe
            ? t("COMMON.NO_LEARN_SERVE_OPPORTUNITIES_AVAILABLE")
            : t("COMMON.NO_VOLUNTEER_OPPORTUNITIES_AVAILABLE")}
        </div>
      ) : (
        <>
          <Carousel
            rtl={selectedLanguage === "ar"}
            ref={carouselRef}
            responsive={responsive}
            infinite={false}
            showDots={data?.length > maxVisibleItems}
            autoPlay={false}
            autoPlaySpeed={3000}
            arrows={false}
            containerClass={`overflow-hidden pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px] ${is_homepage
              ? isLearnServe
                ? "custom-learn-colour"
                : "custom-volunteer-colour"
              : ""
              }`}
            afterChange={(_, { currentSlide }) => {
              const maxSlideIndex = Math.max(0, totalItems - maxVisibleItems);
              setCurrentSlide(Math.min(currentSlide, maxSlideIndex));
            }}
            // Force re-render when data changes
            key={`carousel-${data?.length}-${JSON.stringify(
              filters
            )}-${searchQuery}`}
          >
            {data?.map(
              (
                item: VolunteerOpportunityData | LearnServeOpportunityData,
                index: number
              ) => (
                <div
                  key={`${isLearnServe ? "learn" : "volunteer"}-${item.id
                    }-${index}`} // Fixed: Unique key combining type, id, and index
                  className="2xl:px-5 px-3  mobilescreen:px-[13px] mb-[5px] mobilescreen:pb-8"
                >
                  <Link
                    to={
                      isLearnServe
                        ? `/learn-share-event-detail/${item.id}`
                        : `/volunteer-event-detail/${item.id}`
                    }
                  >
                    <div className="relative">
                      {/* Delete Icon */}
                      {shouldShowDeleteIcon(item, currentUser) && (
                        <div className="absolute -left-3  -top-3 z-10">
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
                      {/* Main Image */}
                      <img
                        src={item?.opportunity_images[0]?.image}
                        alt={
                          item[
                          selectedLanguage === "ar" ? "title_ar" : "title_en"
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
                      {/* Date and Time Overlay */}
                      <div
                        dir=""
                        className="grid grid-cols-2 text-sm text-gray-600 bg-[#000000B2]/70 absolute w-full bottom-0 h-[39px] items-center"
                      >
                        <span className="flex miniscreen3:text-[12px] smallscreen:text-[10px] laptopitms:text-xs text-white justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs:text-xs">
                          <img
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                            src={dateicn}
                            alt="Date Icon"
                          />
                          {getFormattedDateRange(item)}
                        </span>
                        <div className="h-[60%] w-[1px] bg-white absolute left-1/2 top-[8px]"></div>
                        <span className="text-white miniscreen3:text-[12px] smallscreen:text-[10px] laptopitms:text-xs flex justify-center gap-2 items-center 2xl:text-base laptopmain:text-sm md:text-sm miniscreen1:text-[13px] xs:text-xs">
                          <img
                            src={timeicn}
                            className="smallscreen:w-3 2xl:w-5 2xl:h-5 w-4 h-4"
                            alt="Time Icon"
                          />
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
                    </div>
                  </Link>
                  {/* Card Content */}
                  <Link
                    to={
                      isLearnServe
                        ? `/learn-share-event-detail/${item.id}`
                        : `/volunteer-event-detail/${item.id}`
                    }
                  >
                    <div
                      className={`boxshadowsitm 2xl:px-7 2xl:px-5 px-3 xss:px-3 rounded-b-[20px] border border-t-0 pb-10 relative bg-[#F7F7F7] ${isLearnServe && is_homepage
                        ? "border-primary-803"
                        : isOpportunity && is_homepage
                          ? "border-primary-802"
                          : "border-primary-5"
                        }`}
                    >
                      <h3 className="2xl:text-[25px] text-lg text-secondary-100 2xl:pb-7 pb-3 font-bold pt-[19px] truncate whitespace-nowrap overflow-hidden">
                        {
                          item[
                          selectedLanguage === "ar" ? "title_ar" : "title_en"
                          ]
                        }
                      </h3>
                      <div className="">
                        <div className="grid grid-cols-2 extrasmall:flex-col justify-between pb-[22px]">
                          <p className="flex items-center text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base gap-2 leading-tight">
                            <img
                              src={
                                isLearnServe && "learning_type_display" in item
                                  ? learn_type
                                  : age
                              }
                              className="w-5 h-5 object-contain"
                              alt={
                                isLearnServe && "learning_type_display" in item
                                  ? "Learning Type"
                                  : "Age"
                              }
                            />
                            <span className="line-clamp-1">
                              {isLearnServe &&
                                "learning_type_display" in item ? (
                                (() => {
                                  const val = item.learning_type_display?.[
                                    selectedLanguage === "ar" ? "value_ar" : "value_en"
                                  ] ?? "";
                                  return val.length > 12 ? val.slice(0, 12) + ".." : val;
                                })()
                              ) : (
                                <>
                                  {item?.from_age}
                                  {item?.to_age ? (
                                    <>
                                      <span className="text-secondary-102">
                                        {" "}
                                        -{" "}
                                      </span>
                                      {item?.to_age}
                                    </>
                                  ) : (
                                    <span className="text-secondary-102">
                                      {" "}
                                      +{" "}
                                    </span>
                                  )}
                                </>
                              )}
                            </span>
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
                                  const isOnline = ("format" in item &&
                                      item.format === "ONLINE") ||
                                      ("format_display" in item &&
                                        item.format_display &&
                                        (item.format_display.value_en?.toLowerCase() ===
                                          "online" ||
                                          item.format_display.value_ar?.toLowerCase() ===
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
                          <p className="flex items-center text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base gap-2 leading-tight">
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
                            {`${item.registered_volunteers_count}/${item.participants_needed}`}
                          </p>
                          <p className="flex items-center text-secondary-102 2xl:text-lg lg:text-base text-sm xss:text-base gap-2 leading-tight">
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
                    </div>
                  </Link>
                  {/* Button */}
                  <Button
                    className={`${isLearnServe && is_homepage
                      ? "bg-primary-803"
                      : isOpportunity && is_homepage
                        ? "bg-primary-802"
                        : "bg-primary-5"
                      } relative mx-auto flex justify-center bottom-[25px]`}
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
                    <span className="leading-tight">{getButtonText(item)}</span>
                  </Button>
                </div>
              )
            )}
          </Carousel>
          {data?.length > maxVisibleItems && (
            <div className="flex justify-center mobilescreen:hidden">
              <button
                onClick={selectedLanguage === "ar" ? goToNext : goToPrevious}
                disabled={
                  selectedLanguage === "ar"
                    ? currentSlide >= totalItems - maxVisibleItems
                    : currentSlide === 0
                }
                className={`${isLearnServe && is_homepage
                  ? "bg-primary-803 hover:bg-[#70b4c27d]"
                  : isOpportunity && is_homepage
                    ? "bg-primary-802 hover:bg-secondary-106"
                    : "bg-primary-5 hover:bg-secondary-103"
                  } text-white p-3 rounded-full shadow-lg transition absolute left-[-60px] 2xl:left-[-75px] xl:left-[-50px] laptop:left-[-75px] lg:left-[-50px] md:left-[-45px] top-1/2 -translate-y-1/2 disabled:opacity-50 disabled:cursor-not-allowed`}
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
                className={`${isLearnServe && is_homepage
                  ? "bg-primary-803 hover:bg-[#70b4c27d]"
                  : isOpportunity && is_homepage
                    ? "bg-primary-802 hover:bg-secondary-106"
                    : "bg-primary-5 hover:bg-secondary-103"
                  } text-white p-3 rounded-full shadow-lg transition absolute right-[-50px] 2xl:right-[-75px] xl:right-[-50px] laptop:right-[-75px] lg:right-[-50px] md:right-[-45px] top-1/2 -translate-y-1/2 disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default VolunteerCard;
