import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Searchbar from "../../components/Inputs/Searchbar";
import { Button } from "../../components/Inputs/Button";
import { TiPlus } from "react-icons/ti";
import VolunteerCard from "../../components/VolunteerCard";
import Title from "../../components/Title";
import Sponsors from "../Homepage/Sponsors";
import OpportunityTypeModal from "./OpportunityTypeModal";
import { Link } from "react-router-dom";
import { Modal } from "../../components/Modal";
import OpportuniteFilterModal, {
  AllOpportunitiesFiltersData,
} from "./AllOpportuniteFilterModal";
import VolunteerForm from "./VolunteerForm";
import { useNavigate } from "react-router-dom";
import {
  useGetOpportunitiesListQuery,
  useGetLearnServeOpportunitiesListQuery,
} from "../../services/authService";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import moment from "moment";

function Index() {
  const { t } = useTranslation();
  const [opportunityModalOpen, setOpportunityModalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<
    "volunteer" | "learn-serve" | null
  >(null);
  const [open, setOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const [filters, setFilters] = useState<AllOpportunitiesFiltersData>({
    startDate: "",
    endDate: "",
    tags: [],
    location: "",
    gender: "",
    age: [null, null],
    opportunity_nationality: "",
    type: "",
    isRelief: false,
    isUrgent: false,
    isSpecialNeed: false,
    isInPerson: false,
    isOnline: false,
    matchMyInterest: false,
    status: "",
  });

  const navigate = useNavigate();

  // Add this query to check if there's opportunity data
  const { data: opportunityData, refetch: opportinityRefetch } =
    useGetOpportunitiesListQuery(
      {
        page: 1,
        limit: 6,
        search: debouncedSearch,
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
      }, // Empty params to get first page
      {
        refetchOnMountOrArgChange: true,
      }
    );

  // Add this query to check if there's learn serve data
  const { data: learnServeData, refetch: learnserveRefetch } =
    useGetLearnServeOpportunitiesListQuery(
      {
        page: 1,
        limit: 6,
        search: debouncedSearch,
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
      }, // Empty params to get first page
      {
        refetchOnMountOrArgChange: true,
      }
    );

  const handleOpportunityTypeSelect = (type: "volunteer" | "learn-serve") => {
    setSelectedType(type);
    setOpportunityModalOpen(false);
    if (type === "volunteer") {
      navigate("/volunteer-form"); // Redirect to Volunteer Form page
    } else if (type === "learn-serve") {
      navigate("/learn-and-share-form"); // Redirect to Volunteer Form page
    }
  };

  const handleApplyFilters = (newFilters: AllOpportunitiesFiltersData) => {
    setFilters(newFilters); // Update filters state
    setOpen(false); // Close the modal
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Check if opportunity data exists and has items
  const hasOpportunityData =
    opportunityData?.data && opportunityData?.data?.length > 0;

  // Check if learn serve data exists and has items
  const hasLearnServeData =
    learnServeData?.data && learnServeData?.data?.length > 0;

  useEffect(() => {
    opportinityRefetch();
    learnserveRefetch();
  }, [filters, debouncedSearch]);

  return (
    <>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("COMMON.FILTER")}
        size="md"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={() => {
                // Trigger form submission manually if needed, or rely on modal's onSubmit
                const form = document.querySelector("form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={!isFilterDirty}
            >
              {t("COMMON.APPLY")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => {
                setFilters({
                  startDate: "",
                  endDate: "",
                  tags: [],
                  location: "",
                  gender: "",
                  age: [null, null],
                  opportunity_nationality: "",
                  type: "",
                  isRelief: false,
                  isUrgent: false,
                  isSpecialNeed: false,
                  isInPerson: false,
                  isOnline: false,
                  matchMyInterest: false,
                  status: "",
                });
                setClearFiltersKey((prev) => prev + 1);
              }}
            >
              {t("COMMON.CLEAR")}
            </Button>
          </div>
        }
      >
        <OpportuniteFilterModal
          key={clearFiltersKey}
          onApply={handleApplyFilters}
          initialValues={filters}
          onDirtyChange={setIsFilterDirty}
          showLearnServeFields={true}
          showVolunteerFields={true}
        />
      </Modal>

      <OpportunityTypeModal
        open={opportunityModalOpen}
        onClose={() => setOpportunityModalOpen(false)}
        onSelect={handleOpportunityTypeSelect}
      />

      <div className="border-t border-[#000] opp-itm opp-itm-shadow">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px]  mx-auto relative ">
          {/* Search bar */}
          <div className="flex justify-between items-center mobilescreen:flex-col mobilescreen:gap-5 2xl:px-5 px-3 mobilescreen:px-[13px]">
            <div className="w-[668px]  mobilescreen:w-[100%]">
              <Searchbar
                onFilterClick={() => setOpen(true)}
                onSearchChange={(value) => setSearchQuery(value)}
              />
            </div>
            {/* if user is authenticated */}
            {user && user?.is_verified == true && user?.is_banned != true && user?.user_type == "organization" && (
              <Button
                variant="primary"
                onClick={() => setOpportunityModalOpen(true)}
                className="w-[200px] mobilescreen:w-[100%]  xss:rounded-[20px] h-[60px] 2xl:h-[60px] 2xl:w-[280px] lg:w-[250px] md:w-[400px] rounded-[30px]  mediumscreen1:w-[300px]"
              >
                <TiPlus />
                {t("COMMON.CREATE.AN.OPPORTUNITIES")}
              </Button>
            )}
          </div>

          {/* Show Volunteer Form if Volunteer is selected */}
          {selectedType === "volunteer" && <VolunteerForm />}

          {/* Opportunity Section */}
          <div className="pt-[40px] dotlist-white">
            <h1 className="flex 2xl:px-5 px-3 mobilescreen:px-[13px] ">
              <Title text={t("COMMON.OPPORTUNITIES")} variant="default" />
            </h1>

            <div className="2xl:px-5 px-3 mobilescreen:px-[13px] flex justify-between items-center">
              <h2 className="2xl:text-[40px] laptopmain:text-[36px] lg:text-[32px] md:text-[30px] text-[24px]  text-primary-802 font-bold leading-none">
                {t("COMMON.VOLUNTEER")}
              </h2>
              {hasOpportunityData && (
                <Link
                  to="/volunteer-opportunities-list"
                  className="text-primary-802 font-bold text-base"
                >
                  {t("COMMON.SHOW.ALL")}
                </Link>
              )}
            </div>

            <VolunteerCard
              buttonText={undefined}
              isOpportunity
              currentUser={user}
              filters={filters}
              searchQuery={debouncedSearch}
              is_homepage={true}
            />
          </div>
        </div>
      </div>

      {/* Learn & Serve Section */}
      <div className="py-[40px] bg-[#F0F0F0] opp-itm-shadow">
        <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  mx-auto relative dotlist-white">
          <div className="2xl:px-5 px-3 mobilescreen:px-[13px] flex justify-between items-center">
            <h2 className="2xl:text-[40px] laptopmain:text-[36px] lg:text-[32px] md:text-[30px] text-[24px] text-primary-803 font-bold">
              {t("COMMON.LEARN.SERVE")}
            </h2>
            {hasLearnServeData && (
              <Link
                to="/learn-and-share-list"
                className="text-primary-803 font-bold text-base"
              >
                {t("COMMON.SHOW.ALL")}
              </Link>
            )}
          </div>

          <VolunteerCard
            buttonText={undefined}
            isLearnServe
            currentUser={user}
            filters={filters}
            searchQuery={debouncedSearch}
            is_homepage={true}
          />
        </div>
      </div>

      {/* Sponsors Section */}
      <div className="2xl:pt-[70px] laptopmain:pt-[40px] lg:pt-[40px] md:pt-[40px] pt-[40px]">
        <Sponsors />
      </div>
    </>
  );
}

export default Index;
