import { useEffect, useState } from "react";

import { useTranslation } from "react-i18next";
import Searchbar from "../../components/Inputs/Searchbar";
import { Button } from "../../components/Inputs/Button";
import { TiPlus } from "react-icons/ti";

import Title from "../../components/Title";
import Sponsors from "../Homepage/Sponsors";

import { Modal } from "../../components/Modal";
import AllEventFilterModal, {
  AllEventsFiltersData,
} from "./AllEventFilterModal";
import { Link } from "react-router-dom";
import EventListCard from "./components/EventListCard";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

function SportsactivitiesList() {
  const { t } = useTranslation();

  const [open, setOpen] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const isOrganization = user?.user_type === "organization";
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);

  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<AllEventsFiltersData>({
    startDate: "",
    endDate: "",
    tags: [],
    location: "",
    gender: "",
    age: [null, null],
    type: "",
    participation_type: "",
    matchMyInterest: false,
    status: "",
  });

  const handleApplyFilters = (newFilters: AllEventsFiltersData) => {
    setFilters(newFilters); // Update filters state
    setOpen(false); // Close the modal
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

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
                  type: "",
                  participation_type: "",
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
        <AllEventFilterModal
          key={clearFiltersKey}
          onApply={handleApplyFilters}
          initialValues={filters}
          onDirtyChange={setIsFilterDirty}
          isInnerModal={true}
        />
      </Modal>
      {/* 
      <OpportunityTypeModal
        open={opportunityModalOpen}
        onClose={() => setOpportunityModalOpen(false)}
        onSelect={handleOpportunityTypeSelect}
      /> */}
      <div className="border-t border-[#000] opp-itm-shadow">
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px]  2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto 2xl:py-[70px]  py-[40px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] relative">
          {/* secarch bar */}

          <div className="flex justify-between items-center mobilescreen:flex-col mobilescreen:gap-5">
            <div className="w-[668px]  mobilescreen:w-[100%]">
              <Searchbar
                onSearchChange={(value) => setSearchQuery(value)}
                onFilterClick={() => setOpen(true)}
              />
            </div>
            {isOrganization &&
              user &&
              user?.is_verified == true &&
              user?.is_banned != true && (
                <Link
                  className="w-[200px] mobilescreen:w-[100%]  xss:rounded-[20px] h-[60px] 2xl:h-[60px] 2xl:w-[280px] lg:w-[250px] md:w-[380px] rounded-[30px]  mediumscreen1:w-[260px] font-bold text-base bg-primary-5 text-white flex items-center justify-center gap-2"
                  to="/event-form"
                >
                  {" "}
                  <TiPlus />
                  {t("COMMON.CREATE.EVENTS")}
                </Link>
              )}
          </div>
          {/* opportinity component call */}
          <div className="2xl:pt-[70px] laptopmain:pt-[50px] laptop:pt-[40px] pt-[40px] dotlist-white horizontal_scroll">
            <h1 className="flex">
              <Title
                text={t("COMMON.SPORTS.ACTTIVITIES")}
                variant="default"
                className="setpadding !mb-7"
              />
            </h1>
            <EventListCard
              event_type="Sports Activities"
              filters={filters}
              searchQuery={debouncedSearch}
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

export default SportsactivitiesList;
