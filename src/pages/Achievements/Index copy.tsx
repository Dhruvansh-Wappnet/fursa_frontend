import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
// Register ChartJS components

import img2 from "../../assets/achivments/i1.svg";
import dummyimg from "../../assets/profile/female_profile.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import dummyimg4 from "../../assets/profile/male_profile.svg";

import DonutChart from "./DonutChart";
import Barchart from "./Barchart";

// Import badge components
import BronzeBadge from "../../components/Icons/BronzeBadge";
import GoldBadge from "../../components/Icons/GoldBadge";
import SilverBadge from "../../components/Icons/SilverBadge";
import SuperGoldBadge from "../../components/Icons/SuperGoldBadge";
import Lock from "../../components/Icons/Lock";

// Badge component selection helper
const getBadgeComponent = (badge_info?: { name?: string }, className?: string) => {
  if (!badge_info || !badge_info.name) return <BronzeBadge className={className} />;
  switch (badge_info.name) {
    case "Gold Badge":
      return <GoldBadge className={className} />;
    case "Silver Badge":
      return <SilverBadge className={className} />;
    case "Super Gold Badge":
      return <SuperGoldBadge className={className} />;
    case "Bronze Badge":
      return <BronzeBadge className={className} />;
    default:
      return <BronzeBadge className={className} />;
  }
};
import {
  useGetAchievementsChartDataQuery,
  useGetAchievementsTeamsDataQuery,
} from "../../services/authService";
import moment from "moment";
import Loader from "../../components/UI/Loader";
import { Link } from "react-router-dom";
import { getDefaultProfileImage } from "../../helpers/HelperFunctions";

export type LeaderboardType = "individuals" | "teams" | "companies";

export interface LeaderboardItem {
  user_id?: string;
  organization_id?: string;
  name?: string;
  organization_name?: string;
  profile_pic?: string;
  total_hours?: number;
  executed_opportunities?: number;
  sponsored_count?: number;
  gender_display?: {
    id: number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  user_type?: "volunteer" | "organization";
  is_public?: boolean;
  badge_info?: {
    id: number;
    name: string;
  };
}

export interface LeaderboardPodiumProps {
  data: (LeaderboardItem | null)[];
  type: LeaderboardType;
  t: (key: string) => string;
}

export interface LeaderboardTableProps {
  data: LeaderboardItem[];
  type: LeaderboardType;
  startRank?: number;
  t: (key: string) => string;
}

export interface AchievementSectionProps {
  title: string;
  data: LeaderboardItem[];
  type: LeaderboardType;
  t: (key: string) => string;
}

export interface TableItem {
  user_id?: string;
  organization_id?: string;
  profile_pic?: string;
  name?: string;
  organization_name?: string;
  total_hours?: number;
  executed_opportunities?: number;
  sponsored_count?: number;
  gender_display?: {
    id: number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  user_type?: "volunteer" | "organization";
  is_public?: boolean;
  badge_info?: {
    id: number;
    name: string;
  };
}

export default function AchievementsPage() {
  const [_chartSize, setChartSize] = useState(375); // Default size
  useEffect(() => {
    const updateSize = () => {
      if (window.innerWidth >= 1440) {
        setChartSize(375); // Large screens
      } else if (window.innerWidth >= 1200) {
        setChartSize(300); // Medium screens
      } else if (window.innerWidth >= 1000) {
        setChartSize(300); // Medium screens
      } else if (window.innerWidth >= 768) {
        setChartSize(450); // Tablets
      } else {
        setChartSize(200); // Mobile screens
      }
    };

    updateSize(); // Set size on initial load
    window.addEventListener("resize", updateSize); // Update on resize

    return () => window.removeEventListener("resize", updateSize); // Cleanup
  }, []);
  const { t } = useTranslation();
  const { data: apiResponseForChart, isLoading: chartLoading } =
    useGetAchievementsChartDataQuery();

  const { data: apiResponseForTop, isLoading: topLoading } =
    useGetAchievementsTeamsDataQuery();
  const chartData = apiResponseForChart?.data;
  const topData = apiResponseForTop?.data;
  console.log("topData", topData);
  const totalVolunteerHours = chartData?.grand_total_hours;
  const vol_opp_completed = chartData?.volunteer_opportunities_completed;
  const learnserve_opp_completed =
    chartData?.learn_serve_opportunities_completed;
  const relief_trips = chartData?.relief_trips;

  return (
    <div className="w-full border-t border-[#000]">
      <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] md:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px]">
        {/* Area of volunteering section */}
        <section className="">
          <div className="grid lg:grid-cols-[65%_35%] md:grid-rows-[65%_35%] miniscreen2:block items-start lg:flex md:block md:justify-between w-full lg:mb-[93px] md:mb-[40px] mb-[40px]">
            {/* Event organization */}
            <div className="w-full lg:md:w-[65%] md:w-[100%] miniscreen2:w-full">
              <h2 className="2xl:text-[50px] lg:text-[40px] miniscreen2:mb-10 md:text-[40px] text-[40px] font-bold text-primary-5 lg:mb-[85px] md:mb-[40px] mb-[40px] 2xl:leading-[65px]   lg:leading-[50px] leading-[50px]">
                {t("ACHIEVEMENTS.AREA_VOLUNTEERING_TITLE")}
              </h2>
              <div className="relative flex items-center justify-center hidden mobilescreen:block xss:mb-[40px]">
                <DonutChart
                  totalVolunteerHours={totalVolunteerHours}
                  volOppCompleted={vol_opp_completed}
                  learnserveOppCompleted={learnserve_opp_completed}
                  reliefTrips={relief_trips}
                />
              </div>
              <div className="grid gap-[15px] lg:grid-cols-3 xss:grid-cols-1">
                <div className="bg-[#9F6DEE4D]/30 rounded-[20px] 2xl:p-5 p-5 laptopmain:p-2 lg:p-2 text-center w-full md:w-auto h-[137px] flex flex-col justify-center">
                  <div className="text-xl font-semibold text-[#9F6DEE] pb-3 h-[40px]">
                    {vol_opp_completed || 0}
                  </div>
                  <div className="2xl:h-[100px] laptop:h-[50px] laptopmain:h-[40px] lg:h-[50px] h-auto  2xl:text-base laptop:text-base laptopmain:text-sm text-[#9F6DEE] font-semibold flex items-start justify-center">
                    {t("ACHIEVEMENTS.VOL_OPP_COMPLETED")}
                  </div>
                </div>
                <div className="bg-[#7A92FF] rounded-[20px] 2xl:p-5 p-5 laptopmain:p-2 lg:p-2 text-center w-full md:w-auto h-[137px] flex flex-col justify-center">
                  <div className="text-xl text-[#29246D] font-semibold pb-3 h-[40px]">
                    {learnserve_opp_completed || 0}
                  </div>
                  <div className="2xl:h-[100px] laptop:h-[50px] laptopmain:h-[40px] lg:h-[50px] h-auto 2xl:text-base laptop:text-base laptopmain:text-sm text-[#29246D] font-semibold  flex items-start justify-center">
                    {t("ACHIEVEMENTS.LEARN_SERVE_COMPLETED")}
                  </div>
                </div>
                <div className="bg-[#D9EF61] rounded-[20px] 2xl:p-5 p-5 laptopmain:p-2 lg:p-2 text-center w-full md:w-auto h-[137px] flex flex-col justify-center">
                  <div className="text-xl text-[#4E5B08] font-semibold pb-3 h-[40px]">
                    {relief_trips || 0}
                  </div>
                  <div className="2xl:h-[100px] laptop:h-[50px] laptopmain:h-[40px] lg:h-[50px] h-auto 2xl:text-base laptop:text-base laptopmain:text-sm text-[#4E5B08] font-semibold  flex items-start justify-center">
                    {t("ACHIEVEMENTS.RELIEF_TRIP")}
                  </div>
                </div>
              </div>
            </div>

            {/* Donut chart */}
            <div className="relative miniscreen2:justify-center miniscreen2:w-full miniscreen2:pt-5 w-full lg:w-[35%] md:w-[100%] flex items-center lg:justify-end md:justify-center justify-center mt-8 md:mt-0 lg:pt-0 md:pt-10">
              <div className="relative items-center justify-center flex mobilescreen:hidden">
                <DonutChart
                  totalVolunteerHours={totalVolunteerHours}
                  volOppCompleted={vol_opp_completed}
                  learnserveOppCompleted={learnserve_opp_completed}
                  reliefTrips={relief_trips}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Volunteer hours over the past years */}
        <div>
          {" "}
          {chartLoading ? (
            <Loader />
          ) : (
            <Barchart data={chartData?.yearly_hours} />
          )}
        </div>
        {/* Volunteer hours in 2024 */}
        {topLoading ? (
          <Loader />
        ) : (
          <>
            <AchievementSection
              title={`${t("COMMON.VOLUNTEER_HOUR_IN")}${" "}${moment().format(
                "YYYY"
              )}`}
              data={topData?.top_individuals}
              type="individuals"
              t={t}
            />
            {/* Top Volunteer Teams */}
            <AchievementSection
              title={`${t(
                "COMMON.ACTIVE_VOLUNTEER_TEAMS"
              )}${" "}${moment().format("YYYY")}`}
              data={topData?.top_volunteer_teams}
              type="teams"
              t={t}
            />
          </>
        )}

        {/* Top Companies and Government */}
        <AchievementSection
          title={`${t(
            "COMMON.ORGANIZATION.MADE.DIFFERENCE"
          )}${" "}${moment().format("YYYY")}`}
          data={topData?.top_companies_and_government}
          type="companies"
          t={t}
        />
      </div>
    </div>
  );
}
const LeaderboardPodium: React.FC<LeaderboardPodiumProps> = ({
  data,
  type,
  t,
}) => {
  // Get top 3 items, fill empty positions if needed
  const getTopThree = () => {
    const topThree = [...(data || [])].slice(0, 3);
    // Ensure we have exactly 3 positions (fill with null for empty positions)
    while (topThree.length < 3) {
      topThree.push(null);
    }
    return topThree;
  };
  const { i18n } = useTranslation();

  const topThree = getTopThree();

  // Reorder for podium display: [2nd, 1st, 3rd]
  const podiumOrder = [topThree[1], topThree[0], topThree[2]];

  const getPodiumConfig = (position: 0 | 1 | 2) => {
    const configs = {
      0: {
        // 2nd place (left)
        bg: "bg-[#D9EF61]",
        border: "border-[#d9ef61]",
        rank: "2",
        height: "lg:h-[395px] xsl:h-[200px] md:h-[300px] xss:h-[92px]",
        topOffset: "lg:top-[-65%] xsl:top-[-80%] md:top-[-65%] xss:top-[-155%]",
        textColor: "text-primary-5",
      },
      1: {
        // 1st place (center)
        bg: "bg-[#29246D]",
        border: "border-[#29246D]",
        rank: "1",
        height: "lg:h-[508px] xsl:h-[350px] md:h-[450px] xss:h-[125px]",
        topOffset: "lg:top-[-50%] md:top-[-45%] xsl:top-[-45%] xss:top-[-116%]",
        textColor: "text-primary-505",
      },
      2: {
        // 3rd place (right)
        bg: "bg-[#70B4C2]",
        border: "border-[#70B4C2]",
        rank: "3",
        height: "lg:h-[395px] xsl:h-[200px] md:h-[300px] xss:h-[92px]",
        topOffset:
          "lg:top-[-65%] xsl:top-[-80%] md:top-[-65%] xss:top-[-155%] ",
        textColor: "text-white",
      },
    } as const;
    return configs[position];
  };

  const getDisplayValue = (item: {
    total_hours?: number;
    executed_opportunities?: number;
    sponsored_count?: number;
  }) => {
    if (!item) return "0";
    switch (type) {
      case "individuals":
        return item.total_hours || 0;
      case "teams":
        return item.executed_opportunities || 0;
      case "companies":
        return item.sponsored_count || 0;
      default:
        return "0";
    }
  };

  const getDisplayLabel = () => {
    switch (type) {
      case "individuals":
        return t("ACHIEVEMENTS.VOLUNTEER_HOUR");
      case "teams":
        return t("COMMON.OPPORTUNITY");
      case "companies":
        return t("COMMON.SPONSORED_OPPORTUNITIES");
      default:
        return "";
    }
  };
  const getProfileImage = (item: {
    profile_pic?: string;
    gender_display?: { value_en: string };
  }) => {
    if (!item) return null;

    // For top_individuals, use gender-based default images
    if (type === "individuals" && !item.profile_pic) {
      return getDefaultProfileImage(
        item.gender_display?.value_en,
        dummyimg4, // male image
        dummyimg, // female image
        dummyimg2 // default image
      );
    }
    // For teams and companies, use organization default image
    else if ((type === "teams" || type === "companies") && !item.profile_pic) {
      return dummyimg2;
    }

    return item.profile_pic || null;
  };

  const getName = (item: {
    nickname?: string;
    name?: string;
    organization_name?: string;
  }) => {
    if (!item) return t("COMMON.NO_DATA");
    return (
      item.nickname ||
      item.name ||
      item.organization_name ||
      t("COMMON.NO_DATA")
    );
  };
  const renderProfileImage = (
    item: {
      nickname?: string;
      organization_name?: string;
      profile_pic?: string;
      gender_display?: { value_en: string };
    },
    config: { border: string }
  ) => {
    const profilePic = getProfileImage(item);
    if (profilePic) {
      return (
        <img
          src={profilePic}
          alt={getName(item)}
          className={`object-cover border ${config.border} rounded-[100px] p-[3px] xss:w-20 xss:h-20 xsl:w-24 xsl:h-24 lg:w-[142px] lg:h-[142px] md:w-24 md:h-24 mobilescreen:w-18 mobilescreen:h-18`}
        />
      );
    } else {
      // Default placeholder for missing profile pic
      return (
        <div
          className={`p-[3px] lg:w-[150px] lg:h-[150px] md:w-[110px] md:h-[110px] xsl:w-[80px] xsl:h-[80px] xss:w-[40px] xss:h-[40px] border ${config.border} rounded-[100px]`}
        >
          <div
            className={`flex flex-cols items-center justify-center object-cover bg-primary-5 lg:w-[142px] lg:h-[142px] md:h-[102px] md:w-[102px] w-[100px] h-[100px] xss:w-[33px] xsl:w-[72px] xsl:h-[72px] xss:h-[33px] m-auto rounded-[100px]`}
          >
            <p className="text-base font-bold mobilescreen:text-[5px]">
              {getName(item).charAt(0).toUpperCase()}
            </p>
          </div>
        </div>
      );
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 text-lg">{t("COMMON.NO_DATA_AVAILABLE")}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 items-end gap-0 mb-4 lg:pt-[290px] xsl:pt-[200px] md:pt-[210px] xss:pt-[180px]">
      {podiumOrder?.map((item: LeaderboardItem | null, index) => {
        const config = getPodiumConfig(index as 0 | 1 | 2);
        const displayValue = item ? getDisplayValue(item) : 0;
        const name = item ? getName(item) : t("COMMON.NO_DATA");

        return (
          <div
            key={index}
            className={`${config.bg} relative rounded-t-[30px] ${config.height} text-white border border-gray-100 flex items-center justify-between`}
          >
            {/* Profile Section */}
            {item && name !== t("COMMON.NO_DATA") ? (
              <Link
                to={
                  item?.user_type === "volunteer" && !item?.is_public
                    ? `/volunteer-private-profile/${item?.user_id}`
                    : `/public-profile/${
                        item?.user_id || item?.organization_id
                      }`
                }
              >
                <div
                  className={`overflow-hidden absolute ${config.topOffset} flex justify-center mx-auto w-full pb-[100px]`}
                >
                  <div className="relative flex justify-center flex-col items-center">
                    {item && (
                      <div className="i01 relative">
                        {renderProfileImage(item, config)}
                        {item && (
                          <div className="i0 absolute right-0 rtl:left-0 rtl:right-auto bottom-0 h-[40px] xss:h-[30px]">
                            {item?.user_type === "volunteer" && !item?.is_public ? (
                              <Lock className="h-[40px] xss:h-[30px]" />
                            ) : (
                              getBadgeComponent(item?.badge_info, "h-[40px] xss:h-[30px]")
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    <h3 className="text-center text-secondary-100 2xl:text-xl lg:text-lg md:text-base font-bold pt-4 xss:text-xs xsl:text-sm text-center">
                      {name}
                    </h3>
                  </div>
                </div>
              </Link>
            ) : (
              <div
                className={`overflow-hidden absolute ${config.topOffset} flex justify-center mx-auto w-full pb-[100px]`}
              >
                <div className="relative flex justify-center flex-col items-center">
                  {item && <div>{renderProfileImage(item, config)}</div>}
                  {item && (
                    <div className="i1 absolute right-[20px] rtl:right-auto rtl:left-[20px] rtl:xsl:!right-[80px] bottom-[45px] xss:bottom-[35px] xsmalldev:bottom-[50px] xss:w-[11px] xss:h-[11px] xsl:w-5 xsl:h-5 xsl:right-[20px] xss:right-[37px] lg:w-12 lg:-h-12 md:w-8 md:h-8 w-8 h-8">
                      {item?.user_type === "volunteer" && !item?.is_public ? (
                        <Lock className="xss:w-[11px] xss:h-[11px] xsl:w-5 xsl:h-5 lg:w-12 lg:h-12 md:w-8 md:h-8 w-8 h-8" />
                      ) : (
                        getBadgeComponent(item?.badge_info, "xss:w-[11px] xss:h-[11px] xsl:w-5 xsl:h-5 lg:w-12 lg:h-12 md:w-8 md:h-8 w-8 h-8")
                      )}
                    </div>
                  )}
                  <h3 className="text-center text-secondary-100 2xl:text-xl lg:text-lg md:text-base font-bold pt-4 xss:text-xs xsl:text-sm text-center">
                    {name}
                  </h3>
                </div>
              </div>
            )}

            {/* Rank Badge */}
            <div className="flex items-center justify-center font-bold absolute md:top-[-40px] lg:top-[-40px] xsl:top-[-20px] xss:top-[-10px] w-full">
              <span
                className={`lg:w-[177px] xsl:w-[100px] xsl:h-[40px] md:w-[150px] xss:w-[42px] xss:h-[19px] lg:h-[76px] md:h-[76px] bg-[#E7E5FF] border ${config.border} rounded-[40px] text-[#29246D] text-center flex justify-center flex-col font-bold lg:text-[40px] md:text-[40px] xss:text-xs`}
              >
                <p
                  className={`relative ${
                    i18n.language === "ar" ? "top-[0px]" : "top-0"
                  }`}
                >
                  {config.rank}
                </p>
              </span>
            </div>

            {/* Stats Section */}
            <div className="flex flex-col justify-center mx-auto 2xl:gap-12 lg:gap-6 xss:gap-2">
              <h3
                className={`${config.textColor} font-bold 2xl:text-[70px] xsl:text-[50px] lg:text-[40px] md:text-[40px] xss:text-base text-center`}
              >
                {displayValue}
              </h3>
              <p
                className={`2xl:text-[40px] lg:text-[24px] md:text-2xl xsl:text-lg ${config.textColor} xss:text-xs text-center`}
                style={{ lineHeight: "normal" }}
              >
                {getDisplayLabel()}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Reusable Table Component
const LeaderboardTable: React.FC<LeaderboardTableProps> = ({
  data,
  type,
  startRank = 4,
  t,
}) => {
  if (!data || data.length <= 3) {
    return null; // No table needed if 3 or fewer items
  }

  const tableData = data.slice(3); // Skip first 3 (podium items)

  const getDisplayValue = (item: {
    total_hours?: number;
    executed_opportunities?: number;
    sponsored_count?: number;
  }) => {
    switch (type) {
      case "individuals":
        return `${item.total_hours || 0} ${t("ACHIEVEMENTS.HOURS")}`;
      case "teams":
        return `${item.executed_opportunities || 0} ${t("COMMON.OPPORTUNITY")}`;
      case "companies":
        return `${item.sponsored_count || 0} ${t(
          "COMMON.SPONSORED_OPPORTUNITIES"
        )}`;
      default:
        return "0";
    }
  };

  const getName = (item: {
    nickname?: string;
    name?: string;
    organization_name?: string;
  }) => {
    return (
      item.nickname ||
      item.name ||
      item.organization_name ||
      t("COMMON.NO_DATA")
    );
  };
  const getProfileImage = (item: {
    profile_pic?: string;
    gender_display?: { value_en: string };
  }) => {
    // For top_individuals, use gender-based default images
    if (type === "individuals" && !item.profile_pic) {
      return getDefaultProfileImage(
        item.gender_display?.value_en,
        dummyimg4, // male image
        dummyimg, // female image
        dummyimg2 // default image
      );
    }
    // For teams and companies, use organization default image
    else if ((type === "teams" || type === "companies") && !item.profile_pic) {
      return dummyimg2;
    }

    return item.profile_pic || img2; // fallback to default image
  };

  return (
    <div className="overflow-x-auto mobilescreen:pr-0">
      <table className="table-auto w-full border-separate border-spacing-y-4">
        <tbody>
          {tableData.map((item: TableItem, index) => (
            <tr key={item.user_id || item.organization_id || index}>
              {getName(item) !== t("COMMON.NO_DATA") ? (
                <Link
                  to={
                    item?.user_type === "volunteer" && !item?.is_public
                      ? `/volunteer-private-profile/${item?.user_id}`
                      : `/public-profile/${
                          item?.user_id || item?.organization_id
                        }`
                  }
                >
                  <td className="flex items-center justify-between py-4 mobilescreen:py-2 px-7 mobilescreen:px-3 rounded-[15px] border border-[#A6A6A6] h-[95px] w-full">
                    {/* Rank + Name */}
                    <div className="flex items-center overflow-hidden max-w-full">
                      <span className="text-[#696969] text-xl font-bold min-w-[1.5rem]">
                        {startRank + index}
                      </span>
                      <div className="ml-[49px] mobilescreen:ml-2 mobilescreen:mr-2 mr-[13px]">
                        <img
                          src={getProfileImage(item)}
                          alt={getName(item)}
                          className="w-12 h-12 object-cover xss:w-[34px] xss:h-[34px] rounded-full overflow-hidden"
                          onError={(
                            e: React.SyntheticEvent<HTMLImageElement, Event>
                          ) => {
                            (e.target as HTMLImageElement).src = img2;
                          }}
                        />
                      </div>
                      {/* Truncate container */}
                      <div className="xs:truncate xs:overflow-hidden xs:max-w-[60px] max-w-none">
                        <span className="text-[#696969] text-xl xss:text-xs font-medium xss:truncate xss:whitespace-nowrap xss:overflow-hidden truncate-none block">
                          {getName(item)}
                        </span>
                      </div>
                    </div>
                    {/* Value & Badge */}
                    <div className="flex items-center gap-[13px] rounded-[10px] text-sm font-medium bg-[#E7E5FF] px-3 xss:gap-[10px]  h-[60px] xss:h-[45px] justify-center">
                      <span className="text-lg">
                        <div className="w-10 xss:w-5 xss:h-5 h-10">
                          {item?.user_type === "volunteer" && !item?.is_public ? (
                            <Lock className="w-10 xss:w-5 xss:h-5 h-10" />
                          ) : (
                            getBadgeComponent(item?.badge_info, "w-10 xss:w-5 xss:h-5 h-10")
                          )}
                        </div>
                      </span>
                      <span className="text-[#988FA0] font-bold lg:text-lg md:text-lg xss:text-xs ">
                        {getDisplayValue(item)}
                      </span>
                    </div>
                  </td>
                </Link>
              ) : (
                <td className="flex items-center justify-between py-4 mobilescreen:py-2 px-7 mobilescreen:px-[13px] rounded-[15px] border border-[#A6A6A6] h-[95px] w-full">
                  {/* Rank + Name */}
                  <div className="flex items-center overflow-hidden max-w-full">
                    <span className="text-[#696969] text-xl font-bold min-w-[1.5rem]">
                      {startRank + index}
                    </span>
                    <div className="ml-[49px] mobilescreen:ml-2 mobilescreen:mr-2 mr-[13px]">
                      <img
                        src={getProfileImage(item)}
                        alt={getName(item)}
                        className="w-12 h-12 object-cover xss:w-[34px] xss:h-[34px] rounded-full overflow-hidden"
                        onError={(
                          e: React.SyntheticEvent<HTMLImageElement, Event>
                        ) => {
                          (e.target as HTMLImageElement).src = img2;
                        }}
                      />
                    </div>
                    {/* Truncate container */}
                    <div className="xs:truncate xs:overflow-hidden xs:max-w-[60px] max-w-none">
                      <span className="text-[#696969] text-xl xss:text-xs font-medium xss:truncate xss:whitespace-nowrap xss:overflow-hidden truncate-none block">
                        {getName(item)}
                      </span>
                    </div>
                  </div>
                  {/* Value & Badge */}
                  <div className="flex items-center gap-[13px] rounded-[10px] text-sm font-medium bg-[#E7E5FF] px-3 xss:gap-[10px]  h-[60px] xss:h-[45px] justify-center">
                    <span className="text-lg">
                      <div className="w-10 xss:w-5 xss:h-5 h-10">
                        {item?.user_type === "volunteer" && !item?.is_public ? (
                          <Lock className="w-10 xss:w-5 xss:h-5 h-10" />
                        ) : (
                          getBadgeComponent(item?.badge_info, "w-10 xss:w-5 xss:h-5 h-10")
                        )}
                      </div>
                    </span>
                    <span className="text-[#988FA0] font-bold lg:text-lg md:text-lg xss:text-xs  ">
                      {getDisplayValue(item)}
                    </span>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Main Section Component
const AchievementSection: React.FC<AchievementSectionProps> = ({
  title,
  data,
  type,
  t,
}) => {
  return (
    <section className="2xl:mt-[70px] laptopmain:mt-[50px] mt-[40px]">
      <h2 className="2xl:text-[50px] lg:text-[40px] md:text-[40px] text-[40px] xss:text-2xl font-bold text-primary-5">
        {title}
      </h2>

      {/* DonutChart - if needed */}
      {/* {totalValue && (
        <div className="relative miniscreen2:justify-center miniscreen2:w-full miniscreen2:pt-5 w-full lg:w-[35%] md:w-[100%] flex items-center lg:justify-end md:justify-center justify-center mt-0 md:mt-0 lg:pt-0 md:pt-10">
          <div className="relative hidden items-center justify-center xss:block">
            <DonutChart
              totalVolunteerHours={String(totalValue)}
              volOppCompleted={vol_opp_completed}
              learnserveOppCompleted={learnserve_opp_completed}
              reliefTrips={relief_trips}
            />
          </div>
        </div>
      )} */}

      {/* Podium */}
      <LeaderboardPodium data={data} type={type} t={t} />

      {/* Table */}
      <LeaderboardTable data={data} type={type} t={t} />
    </section>
  );
};
