import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import Searchbar from "../../components/Inputs/Searchbar";
import { Button } from "../../components/Inputs/Button";
import { TiPlus } from "react-icons/ti";
import Title from "../../components/Title";
import Sponsors from "../Homepage/Sponsors";
import OpportunityTypeModal from "./OpportunityTypeModal";
import OpportunitiesListCard from "../../components/OpportunitiesListCard";
import { Modal } from "../../components/Modal";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import OpportuniteFilterModal, {
  AllOpportunitiesFiltersData,
} from "./AllOpportuniteFilterModal";

// Create a type for the filter object that matches what the card component expects

function LearnServeList() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [opportunityModalOpen, setOpportunityModalOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);

  // Get tags from URL parameters if available
  const tagsFromUrl = searchParams.get("tags");

  // Initialize with the correct filter structure
  const [filters, setFilters] = useState<AllOpportunitiesFiltersData>({
    startDate: "",
    endDate: "",
    tags: tagsFromUrl ? [tagsFromUrl] : [],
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

  // Create an ID for the scroll target
  const scrollToTopId = "learn-serve-list-top";

  // Add effect to scroll to top element when page changes
  useEffect(() => {
    // Add event listener for custom event from OpportunitiesListCard
    const handlePageChange = () => {
      const topElement = document.getElementById(scrollToTopId);
      if (topElement) {
        topElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    window.addEventListener("learn-serve-page-change", handlePageChange);

    return () => {
      window.removeEventListener("learn-serve-page-change", handlePageChange);
    };
  }, []);

  // Update filters when URL parameters change
  useEffect(() => {
    const tagsFromUrl = searchParams.get("tags");
    if (tagsFromUrl) {
      setFilters((prev) => ({
        ...prev,
        tags: [tagsFromUrl],
      }));
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleOpportunityTypeSelect = (_type: "volunteer" | "learn-serve") => {
    setOpportunityModalOpen(false);
  };

  const handleApplyFilters = (newFilters: AllOpportunitiesFiltersData) => {
    // Convert the form values to the expected filter format
    setFilters(newFilters); // Update filters state
    setOpen(false);
  };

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
              className="xss:w-full"
              onClick={() => {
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
              className="xss:w-full"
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
          showVolunteerFields={false}
        />
      </Modal>

      <OpportunityTypeModal
        open={opportunityModalOpen}
        onClose={() => setOpportunityModalOpen(false)}
        onSelect={handleOpportunityTypeSelect}
      />
      <div className="border-t border-[#000] opp-itm-shadow">
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] py-[40px] mx-auto 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] relative">
          {/* secarch bar */}
          <div id={scrollToTopId}></div>
          <div className="flex justify-between items-center mobilescreen:flex-col mobilescreen:gap-5">
            <div className="w-[668px]  mobilescreen:w-[100%]">
              <Searchbar
                onFilterClick={() => setOpen(true)}
                onSearchChange={(value) => setSearchQuery(value)}
              />
            </div>
            {user && user?.is_verified == true && user?.is_banned != true && user?.user_type == "organization" && (
              <Link
                className="w-[200px] mobilescreen:w-[100%]  xss:rounded-[20px] h-[60px] 2xl:h-[60px] 2xl:w-[280px] lg:w-[250px] md:w-[380px] rounded-[30px]  mediumscreen1:w-[260px] font-bold text-base bg-primary-5 text-white flex items-center justify-center gap-2"
                to="/learn-and-share-form"
              >
                <TiPlus /> {t("COMMON.CREATE.AN.OPPORTUNITIES")}
              </Link>
            )}
          </div>

          {/* opportinity component call */}
          <div className="2xl:pt-[70px] laptopmain:pt-[50px] laptop:pt-[40px] pt-[40px] dotlist-white horizontal_scroll">
            <h1 className="flex">
              <Title
                text={t("COMMON.LEARN_SHARE")}
                variant="cyan"
                className="setpadding !mb-7"
              />
            </h1>
            <OpportunitiesListCard
              buttonText={undefined}
              isLearnServe={true}
              filters={filters}
              searchQuery={debouncedSearch}
              currentUser={user}
              is_homepage={true}
            />
          </div>
        </div>
      </div>
      {/* forsa sponser */}
      <div className="border-secondary-100/20 border-t 2xl:pt-[70px]  pt-[40px] laptopmain:pt-[50px] laptop:pt-[40px] lg:pt-[40px] mobilescreen:pt-[40px]">
        <Sponsors />
      </div>
    </>
  );
}

export default LearnServeList;
