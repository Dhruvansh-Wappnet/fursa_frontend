import { useEffect, useState } from "react";
import Searchbar from "../../../components/Inputs/Searchbar";
import Title from "../../../components/Title";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Carousel from "react-multi-carousel";
import { useLanguage } from "../../../context/LanguageContext";
import "react-multi-carousel/lib/styles.css";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Inputs/Button";
import MoreProfileFilterForm from "./MoreProfileFilterForm";
import { useGetAllProfilesQuery } from "../../../services/authService";
// import { useDispatch } from "react-redux";
// import { AppDispatch } from "../../../store/store";
import { UserProfile } from "../../../lib/Types/commonTypes";
import Loader from "../../../components/UI/Loader";
import dummyimg from "../../../assets/profile/female_profile.svg";
import dummyimg2 from "../../../assets/profile/org_profile.svg";
import dummyimg4 from "../../../assets/profile/male_profile.svg";
import { getDefaultProfileImage } from "../../../helpers/HelperFunctions";

const Index = () => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(() => searchParams.get("search") || "");
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  // const [page, setPage] = useState(1);

  const [navigationVisibility, setNavigationVisibility] = useState({
    volunteer: false,
    volunteer_team: false,
    organization: false,
  });

  const [filters, setFilters] = useState({
    name: searchParams.get("name") || "",
    nickname: searchParams.get("nickname") || "",
    user_type: searchParams.get("user_type") || "",
  });

  const queryParams = {
    page: 1,
    limit: 15, // Match the limit used in profile list pages
    search: debouncedSearch,
    name: filters.name,
    nickname: filters.nickname,
    user_type: filters.user_type,
  };
  const [open, setOpen] = useState(false);
  const {
    data: profileData,
    isLoading,
  } = useGetAllProfilesQuery(queryParams, {
    refetchOnMountOrArgChange: 30, // Cache for 30 seconds
  });

  const responsive = {
    superLargeDesktop: { breakpoint: { max: 4000, min: 1200 }, items: 5 },
    desktop: { breakpoint: { max: 1200, min: 991 }, items: 4 },
    tablet: { breakpoint: { max: 991, min: 464 }, items: 3 },
    mobile: { breakpoint: { max: 464, min: 420 }, items: 3 },
    mobilesmall: { breakpoint: { max: 420, min: 320 }, items: 2 },
  };
  const [maxVisibleItems, setMaxVisibleItems] = useState(5);

  // useEffect(() => {
  //     if (filters) {
  //       setPage(1); // Reset to first page when filters change
  //     }
  //   }, [filters, searchQuery]);

  //   useEffect(() => {
  //     refetch();
  //   }, [filters, searchQuery]);

  // Effect for updating maxVisibleItems based on window size
  useEffect(() => {
    const updateMaxVisibleItems = () => {
      if (window.innerWidth >= 1200) {
        setMaxVisibleItems(responsive.superLargeDesktop.items);
      } else if (window.innerWidth >= 991) {
        setMaxVisibleItems(responsive.desktop.items);
      } else if (window.innerWidth >= 464) {
        setMaxVisibleItems(responsive.tablet.items);
      } else if (window.innerWidth >= 420) {
        setMaxVisibleItems(responsive.mobile.items);
      } else {
        setMaxVisibleItems(responsive.mobilesmall.items);
      }
    };

    updateMaxVisibleItems();
    window.addEventListener("resize", updateMaxVisibleItems);
    return () => window.removeEventListener("resize", updateMaxVisibleItems);
  }, []); // Removed profileData from dependencies

  // Effect for updating navigationVisibility
  useEffect(() => {
    if (!profileData) return; // Guard clause to skip when profileData is undefined

    setNavigationVisibility({
      volunteer:
        (profileData?.meta?.pagination?.volunteer?.total || 0) >
        maxVisibleItems,
      volunteer_team:
        (profileData?.meta?.pagination?.volunteer_team?.total || 0) >
        maxVisibleItems,
      organization:
        (profileData?.meta?.pagination?.organization?.total || 0) >
        maxVisibleItems,
    });
  }, [
    profileData?.data?.volunteer?.length,
    profileData?.data?.volunteer_team?.length,
    profileData?.data?.organization?.length,
    maxVisibleItems,
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Sync search + filters back to URL so navigating back restores state
  useEffect(() => {
    const params: Record<string, string> = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (filters.name) params.name = filters.name;
    if (filters.nickname) params.nickname = filters.nickname;
    if (filters.user_type) params.user_type = filters.user_type;
    setSearchParams(params, { replace: true });
  }, [debouncedSearch, filters]);

  if (isLoading) {
    return <Loader />;
  }

  return (
    <div className="border-t border-[#000] opp-itm dotlist-white moreprofile">
      {/* Search Bar Section */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("COMMON.FILTER")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:w-full"
              onClick={() => {
                const form = document.querySelector("form") as HTMLFormElement;
                if (form) form.requestSubmit();
                setOpen(false);
              }}
              disabled={!isFilterDirty}
            >
              {t("COMMON.APPLY")}
            </Button>
            <Button
              variant="secondary"
              className="xss:w-full"
              size="medium"
              onClick={() => {
                setFilters({
                  name: "",
                  nickname: "",
                  user_type: "",
                });
                setClearFiltersKey((prev) => prev + 1);
              }}
            >
              {t("COMMON.CLEAR")}
            </Button>
          </div>
        }
      >
        <MoreProfileFilterForm
          key={clearFiltersKey}
          onApply={(values) => {
            setFilters(values);
            setOpen(false);
          }}
          initialValues={filters}
          onDirtyChange={setIsFilterDirty}
        />
      </Modal>

      <div className="flex justify-center 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] mx-auto relative 2xl:py-[70px] laptopmain:py-[50px] py-[40px]">
        <Searchbar
          value={searchQuery}
          onSearchChange={(value) => setSearchQuery(value)}
          onFilterClick={() => setOpen(true)}
        />
      </div>

      {/* Volunteer Profiles Section */}
      <section className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:pb-[70px] laptopmain:pb-[50px] laptop:pb-[40px] lg:pb-[40px] mx-auto relative ">
        <h1 className="flex 2xl:px-5 px-3 mobilescreen:px-[13px]">
          <Title text={t("COMMON.PROFILES")} variant="default" />
        </h1>

        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] flex justify-between items-center 2xl:mb-[50px] lg:mb-[30px] md:mb-[30px] mb-[30px]">
          <h2 className="2xl:text-[40px] laptop:text-[33px] laptopmain:text-[36px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-5 font-bold leading-none">
            {t("COMMON.VOLUNTEER--")}
          </h2>
          {navigationVisibility.volunteer && (
            <Link
              to={`/volunteer-profiles-list?search=${encodeURIComponent(debouncedSearch)}&name=${encodeURIComponent(filters.name)}&nickname=${encodeURIComponent(filters.nickname)}`}
              className="text-primary-5 font-bold text-base"
            >
              {t("COMMON.SHOW.ALL")}
            </Link>
          )}
        </div>

        {profileData?.data?.volunteer?.length == 0 ? (
          <div className="text-center py-8 text-secondary-102 text-lg font-medium">
            {t("COMMON.NO_PROFILES_AVAILABLE")}
          </div>
        ) : (
          <Carousel
            rtl={selectedLanguage === "ar"}
            responsive={responsive}
            showDots={profileData.data.length > maxVisibleItems} // Only show dots if necessary
            autoPlay={false}
            autoPlaySpeed={3000}
            arrows={false}
            draggable={false}
            containerClass="overflow-hidden"
            dotListClass="custom-dot-list-style"
          >
            {profileData?.data?.volunteer?.map((volunteer: UserProfile) => (
              <ProfileCard key={volunteer?.id} profile={volunteer} />
            ))}
          </Carousel>
        )}
      </section>

      {/* Volunteer Team Section */}
      <section className="bg-[#F0F0F0]">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] pt-[40px] mx-auto relative">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] flex justify-between items-center 2xl:mb-[50px] lg:mb-[30px] md:mb-[30px] mb-[30px]">
            <h2 className="2xl:text-[40px] laptop:text-[33px] laptopmain:text-[36px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-5 font-bold leading-none">
              {t("COMMON.VOLUNTEER.TEAM")}
            </h2>
            {navigationVisibility.volunteer_team && (
              <Link
                to={`/volunteer-team-profiles-list?search=${encodeURIComponent(debouncedSearch)}&name=${encodeURIComponent(filters.name)}&nickname=${encodeURIComponent(filters.nickname)}`}
                className="text-primary-5 font-bold text-base"
              >
                {t("COMMON.SHOW.ALL")}
              </Link>
            )}
          </div>
          {profileData?.data?.volunteer_team?.length == 0 ? (
            <div className="text-center py-8 text-secondary-102 text-lg font-medium">
              {t("COMMON.NO_PROFILES_AVAILABLE")}
            </div>
          ) : (
            <Carousel
              rtl={selectedLanguage === "ar"}
              responsive={responsive}
              showDots={profileData.data.length > maxVisibleItems} // Only show dots if necessary
              autoPlay={false}
              autoPlaySpeed={3000}
              arrows={false}
              draggable={false}
              containerClass="overflow-hidden"
              dotListClass="custom-dot-list-style"
            >
              {profileData?.data?.volunteer_team?.map(
                (volunteer: UserProfile) => (
                  <ProfileCard key={volunteer?.id} profile={volunteer} />
                )
              )}
            </Carousel> 
          )}
        </div>
      </section>

      {/* Organization Section */}
      <section>
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] pt-[40px] mx-auto relative">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] flex justify-between items-center 2xl:mb-[50px] lg:mb-[30px] md:mb-[30px] mb-[30px]">
            <h2 className="2xl:text-[40px] laptop:text-[33px] laptopmain:text-[36px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-5 font-bold leading-none">
              {t("COMMON.ORGANIZATION")}
            </h2>
            {navigationVisibility.organization && (
              <Link
                to={`/entities-profiles-list?search=${encodeURIComponent(debouncedSearch)}&name=${encodeURIComponent(filters.name)}&nickname=${encodeURIComponent(filters.nickname)}`}
                className="text-primary-5 font-bold text-base"
              >
                {t("COMMON.SHOW.ALL")}
              </Link>
            )}
          </div>

          {profileData?.data?.organization?.length == 0 ? (
            <div className="text-center py-8 text-secondary-102 text-lg font-medium">
              {t("COMMON.NO_PROFILES_AVAILABLE")}
            </div>
          ) : (
            <Carousel
              rtl={selectedLanguage === "ar"}
              responsive={responsive}
              showDots={profileData.data.length > maxVisibleItems} // Only show dots if necessary
              autoPlay={false}
              autoPlaySpeed={3000}
              arrows={false}
              draggable={false}
              containerClass="overflow-hidden"
              dotListClass="custom-dot-list-style"
            >
              {profileData?.data?.organization?.map(
                (volunteer: UserProfile) => (
                  <ProfileCard key={volunteer?.id} profile={volunteer} />
                )
              )}
            </Carousel>
          )}
        </div>
      </section>
    </div>
  );
};
export default Index;
// Profile Card Component
export const ProfileCard = ({ profile }: { profile: UserProfile }) => {
  // Use profile data from the list to determine URL directly
  const profileUrl =
    !profile?.is_public && profile?.user_details?.user_type === "volunteer"
      ? `/volunteer-private-profile/${profile?.user_details?.id}`
      : `/public-profile/${profile?.user_details?.id}`;

  return (
    <div className="flex flex-col items-center pb-8">
      <div className="flex justify-center items-center w-full h-full">
        <Link to={profileUrl}>
          <img
            className="lg:w-48 lg:h-48 md:w-32 md:h-32 mobilescreen:w-24 mobilescreen:h-24 object-cover rounded-full cursor-pointer border-2 border-primary-5 hover:opacity-90 transition-opacity"
            src={
              profile?.user_details?.profile_pic ||
              getDefaultProfileImage(
                profile?.user_details?.gender_display?.value_en,
                dummyimg4, // male image
                dummyimg, // female image
                dummyimg2 // default image
              )
            }
            alt={
              profile?.user_details?.first_name +
              " " +
              profile?.user_details?.last_name
            }
          />
        </Link>
      </div>
      <h3 className="text-center font-semibold 2xl:text-[25px] lg:text-lg mediumscreen:text-xl mobilescreen:text-sm text-lg text-secondary-100 pt-2">
        <Link
          to={profileUrl}
          className="cursor-pointer hover:underline"
        >
          {profile?.nickname || profile?.user_details?.first_name + " " + profile?.user_details?.last_name}
        </Link>
      </h3>
    </div>
  );
};
