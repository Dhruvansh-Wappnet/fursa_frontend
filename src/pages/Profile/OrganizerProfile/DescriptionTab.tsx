import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../../context/LanguageContext";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/UI/Tabs";
// import certifiateimg from "../../../assets/profile/certificates.png";
import Searchbar from "../../../components/Inputs/Searchbar";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Inputs/Button";
import ProfileVolunteerCard from "../../../components/ProfileVolunteerCard";
import FilterForm, { FiltersData } from "../VolunteerProfile/FilterForm";
import ProfileEventCard from "../../Events/components/ProfileEventCard";
function DescriptionTabs({
  isVolunteerTeam = false,
  isPublicProfile = false,
  user_id,
}: {
  isVolunteerTeam: boolean;
  isPublicProfile?: boolean;
  user_id?: string;
}) {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  // const certificates = [
  //   certifiateimg,
  //   certifiateimg,
  //   certifiateimg,
  //   certifiateimg,
  //   certifiateimg,
  //   certifiateimg,
  // ];
  return (
    <>
      {" "}
      <Tabs
        defaultValue="opportunity"
        dir={selectedLanguage === "en" ? "ltr" : "rtl"}
      >
        <div className="flex 2xl:px-5 px-3 mobilescreen:px-[13px]">
          <TabsList className="bg-transparent p-0 h-auto gap-[38px] xs:gap-3">
            {/* First Tab - Always Shows the After Line */}

            <TabsTrigger
              value="opportunity"
              className="xsl:w-[150px] xss:w-[110px] relative px-6 xs:px-2 2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-white border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l  data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-bold data-[state=inactive]:bg-[#D2D8F6] 
    
                            before:content-[''] before:absolute before:top-[96%] data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]
                            
                            after:content-[''] after:absolute after:w-[16px]  after:bg-primary-5 after:left-[-16px] rtl:after:left-[0] rtl:after:right-[-16px]  after:bottom-[-1px] after:block"
            >
              <span className="2xl:text-[30px] lg:text-[20px] md:text-[18px] font-bold text-primary-5">
                {/* {!isPublicProfile ? t("COMMON.MY_OPPORTUNITY") : t("COMMON.OPPORTUNITY")} */}
                {t("COMMON.OPPORTUNITIES-")}
              </span>
            </TabsTrigger>
            <TabsTrigger
              value="event"
              className="xsl:w-[150px] xss:w-[110px] relative px-6 xs:px-2 2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-white border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l  data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-bold data-[state=inactive]:bg-[#D2D8F6] 
    
                            before:content-[''] before:absolute before:top-[96%] data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]
                            
                            after:content-[''] after:absolute after:w-[16px]  after:bg-primary-5 after:left-[-16px] rtl:after:left-[0] rtl:after:right-[-16px]  after:bottom-[-1px] after:block"
            >
              <span className="2xl:text-[30px] lg:text-[20px] md:text-[18px] font-bold text-primary-5">
              
                {t("COMMON.EVENTS-")}
              </span>
            </TabsTrigger>
            {/* Second Tab - Does Not Affect First Tab's "After" Element */}
          </TabsList>
        </div>

        <TabsContent
          value="opportunity"
          className="mt-0 border-t border-primary-5 2xl:pt-16 laptopmain:pt-8  lg:pt-5 pt-5 md:pt-5 lg:pb-[50px] md:pb-[20px] pb-[20px] "
        >
          <OpportunityTabs
            isVolunteerTeam={isVolunteerTeam}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
          />
        </TabsContent>

        <TabsContent
          value="event"
          className="mt-0 border-t border-primary-5 2xl:pt-16 laptopmain:pt-8  lg:pt-5 pt-5 md:pt-5 lg:pb-[50px] md:pb-[20px] pb-[20px] "
        >
          <MyEventsTabs
            isVolunteerTeam={isVolunteerTeam}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
          />
        </TabsContent>

        {/* <TabsContent
          value="certificates"
          className="mt-0 border-t border-primary-5 lg:pt-[50px] md:pt-[20px] pt-[20px] lg:pb-[50px] md:pb-[20px] pb-[20px]"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-5">
            {certificates.map((img, index) => (
              <div key={index} className="">
                <img
                  src={img}
                  alt={`Certificate ${index + 1}`}
                  className="w-full h-auto"
                />
              </div>
            ))}
          </div>
        </TabsContent> */}
      </Tabs>
    </>
  );
}

function MyEventsTabs({
  isVolunteerTeam,
  isPublicProfile = false,
  user_id,
}: {
  isVolunteerTeam: boolean;
  isPublicProfile?: boolean;
  user_id?: string;
}) {
  const [activeTab, setActiveTab] = useState("organized_events");
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const [filters, setFilters] = useState<FiltersData>({
    startDate: "",
    endDate: "",
    category: "",
    status: "",
    tags: [],
    opportunity_type: "",
    opportunity_status: "",
  });
  const formikRef = useRef<{ submitForm: () => Promise<void> } | null>(null);

  const handleApplyFilters = (newFilters: FiltersData) => {
    setFilters(newFilters);
    setOpen(false);
  };

  useEffect(() => {
    if (isVolunteerTeam && activeTab === "sponsored_events") {
      setActiveTab("organized_events");
    }
  }, [isVolunteerTeam, activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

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
          <div className="flex justify-center w-full gap-5 xss:flex-col">
            <Button
              variant="primary"
              size="medium"
              className="xss:w-full"
              onClick={async () => {
                if (formikRef.current) {
                  await formikRef.current.submitForm();
                }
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
                  category: "",
                  status: "",
                  tags: [],
                  opportunity_type: "",
                  opportunity_status: "",
                });
                setClearFiltersKey((prev) => prev + 1);
              }}
            >
              {t("COMMON.CLEAR")}
            </Button>
          </div>
        }
      >
        <FilterForm
          key={clearFiltersKey}
          formikRef={formikRef}
          onApply={handleApplyFilters}
          initialValues={filters}
          onDirtyChange={setIsFilterDirty}
          isEventFilter={true}
        />
      </Modal>
      <div className="relative dotlist-white ">
        <div className="flex justify-between items-center 2xl:px-5 px-3 mobilescreen:px-[13px] mobilescreen:block">
          <div className="flex gap-8 mobilescreen:gap-7 mobilescreen:mb-5 mobilescreen:justify-center">
            <button
              className={` pb-1 ${activeTab === "organized_events"
                ? "text-primary-5 border-b-2 border-primary-5  text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-bold"
                : "text-[#000000] text-[18px]  2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-normal"
                }`}
              onClick={() => setActiveTab("organized_events")}
            >
              {t("COMMON.ORGANIZED")}
            </button>
            {!isVolunteerTeam && (
              <button
                className={` pb-1 ${activeTab === "sponsored_events"
                  ? "text-primary-5 border-b-2 border-primary-5  text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-bold"
                  : "text-[#000000] text-[18px]  2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-normal"
                  }`}
                onClick={() => setActiveTab("sponsored_events")}
              >
                {t("COMMON.SPONSORED")}
              </button>
            )}
          </div>
          <Searchbar
            onFilterClick={() => setOpen(true)}
            onSearchChange={(value) => setSearchQuery(value)}
          />
        </div>
      </div>

      {activeTab === "organized_events" && (
        <ProfileEventCard
          filter_type="organized_events"
          filters={filters}
          searchQuery={debouncedSearch}
          currentUser={user}
          isPublicProfile={isPublicProfile}
          user_id={user_id}
        />
      )}
      {activeTab === "sponsored_events" && !isVolunteerTeam && (
        <ProfileEventCard
          filter_type="sponsored_events"
          filters={filters}
          searchQuery={debouncedSearch}
          currentUser={user}
          isPublicProfile={isPublicProfile}
          user_id={user_id}
        />
      )}
    </>
  );
}

function OpportunityTabs({
  isVolunteerTeam,
  isPublicProfile = false,
  user_id,
}: {
  isVolunteerTeam: boolean;
  isPublicProfile?: boolean;
  user_id?: string;
}) {
  const [activeTab, setActiveTab] = useState("organized");
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useSelector((state: RootState) => state.auth);
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const [filters, setFilters] = useState<FiltersData>({
    startDate: "",
    endDate: "",
    category: "",
    status: "",
    tags: [],
    opportunity_type: "",
    opportunity_status: "",
  });

  // If switching to organized tab when on sponsored tab and isVolunteerTeam becomes true
  useEffect(() => {
    if (isVolunteerTeam && activeTab === "sponsored") {
      setActiveTab("organized");
    }
  }, [isVolunteerTeam, activeTab]);

  const formikRef = useRef<{ submitForm: () => Promise<void> } | null>(null);

  const handleApplyFilters = (newFilters: FiltersData) => {
    setFilters(newFilters);
    setOpen(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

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
          <div className="flex justify-center w-full gap-5 xss:flex-col">
            <Button
              variant="primary"
              size="medium"
              className="xss:w-full"
              onClick={async () => {
                if (formikRef.current) {
                  await formikRef.current.submitForm();
                }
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
                  category: "",
                  status: "",
                  tags: [],
                  opportunity_type: "",
                  opportunity_status: "",
                });
                setClearFiltersKey((prev) => prev + 1);
              }}
            >
              {t("COMMON.CLEAR")}
            </Button>
          </div>
        }
      >
        <FilterForm
          key={clearFiltersKey}
          formikRef={formikRef}
          onApply={handleApplyFilters}
          initialValues={filters}
          onDirtyChange={setIsFilterDirty}
          isEventFilter={false}
          type={true}
        />
      </Modal>
      <div className="relative dotlist-white ">
        <div className="flex justify-between items-center 2xl:px-5 px-3 mobilescreen:px-[13px] mobilescreen:block">
          <div className="flex gap-8 mobilescreen:gap-7 mobilescreen:mb-5 mobilescreen:justify-center">
            <button
              className={` pb-1 ${activeTab === "organized"
                ? "text-primary-5 border-b-2 border-primary-5  text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-bold"
                : "text-[#000000] text-[18px]  2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-normal"
                }`}
              onClick={() => setActiveTab("organized")}
            >
              {t("COMMON.ORGANIZED")}
            </button>
            {!isVolunteerTeam && (
              <button
                className={` pb-1 ${activeTab === "sponsored"
                  ? "text-primary-5 border-b-2 border-primary-5  text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-bold"
                  : "text-[#000000] text-[18px]  2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-[13px] font-normal"
                  }`}
                onClick={() => setActiveTab("sponsored")}
              >
                {t("COMMON.SPONSORED")}
              </button>
            )}
          </div>

          <div className="orgsearch">
            <Searchbar
              onFilterClick={() => setOpen(true)}
              onSearchChange={(value) => setSearchQuery(value)}
            />
          </div>
        </div>

        {activeTab === "organized" && (
          <ProfileVolunteerCard
            buttonText={undefined}
            filter_type="organized"
            filters={filters}
            searchQuery={debouncedSearch}
            currentUser={user}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
            type="organized"
          />
        )}

        {activeTab === "sponsored" && !isVolunteerTeam && (
          <ProfileVolunteerCard
            buttonText={undefined}
            filter_type="sponsored"
            filters={filters}
            searchQuery={debouncedSearch}
            currentUser={user}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
            type="sponsored"
          />
        )}
      </div>
    </>
  );
}

export default DescriptionTabs;
