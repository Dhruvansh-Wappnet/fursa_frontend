import { useEffect, useRef, useState, useCallback } from "react";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/UI/Tabs";
import Searchbar from "../../../components/Inputs/Searchbar";
import { useTranslation } from "react-i18next";
import { Modal } from "../../../components/Modal";
import { Button } from "../../../components/Inputs/Button";
import FilterForm, { FiltersData } from "./FilterForm";
import { useLanguage } from "../../../context/LanguageContext";
import ProfileVolunteerCard from "../../../components/ProfileVolunteerCard";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import ProfileEventCard from "../../Events/components/ProfileEventCard";
import InfiniteScroll from "react-infinite-scroll-component";
import { useGetUserCertificatesQuery } from "../../../services/authService";
import { FiDownload, FiShare2 } from "react-icons/fi";
import { toast } from "sonner";
import Loader from "../../../components/UI/Loader";

function DescriptionTabs({
  isPublicProfile = false, // Default to false if not provided
  user_id,
}: {
  isPublicProfile?: boolean;
  user_id?: string;
}) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();

  // Set default value based on isPublicProfile
  const defaultTabValue = !isPublicProfile ? "opportunity" : "opportunity";

  return (
    <>
      <Tabs
        defaultValue={defaultTabValue}
        dir={selectedLanguage === "en" ? "ltr" : "rtl"}
      >
        <div className="flex 2xl:px-5 px-3 mobilescreen:px-[13px]">
          <TabsList className="bg-transparent p-0 h-auto gap-[38px] xss:gap-2">
            {/* {!isPublicProfile && (
              <TabsTrigger
                value="my-events"
                className="xsl:w-[150px] xss:w-[88px] inline-flex items-center justify-center whitespace-nowrap xs:px-1 rounded-sm  text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground  relative px-6  2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-[#fff] border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-medium data-[state=inactive]:bg-[#D2D8F6] 
                     before:content-[''] before:absolute before:top-[96%] xss:px-2 data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]"
              >
                <span className="2xl:text-[30px] xs:text-xs lg:text-[20px] md:text-[18px] font-bold text-primary-5">
                  {t("COMMON.REGISTERED")}
                </span>
              </TabsTrigger>
            )} */}
            <TabsTrigger
              value="opportunity"
              className="xsl:w-[150px] xss:w-[110px] inline-flex items-center justify-center whitespace-nowrap xs:px-1 rounded-sm  text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground  relative px-6  2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-[#fff] border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-medium data-[state=inactive]:bg-[#D2D8F6] 
                     before:content-[''] before:absolute before:top-[96%] xss:px-2 data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]"
            >
              <span className="2xl:text-[30px] xs:text-xs lg:text-[20px] md:text-[18px] font-bold text-primary-5">
                {/* {!isPublicProfile ? t("COMMON.MY_OPPORTUNITY") : t("COMMON.OPPORTUNITIES")} */}
                {t("COMMON.OPPORTUNITIES-")}
              </span>
            </TabsTrigger>

            <TabsTrigger
              value="certificates"
              className="xsl:w-[150px] xss:w-[110px] inline-flex items-center justify-center whitespace-nowrap xs:px-1 rounded-sm  text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground  relative px-6  2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-[#fff] border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-medium data-[state=inactive]:bg-[#D2D8F6] 
                     before:content-[''] before:absolute before:top-[96%] xss:px-2 data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]"
            >
              <span className="2xl:text-[30px] xs:text-xs lg:text-[20px] md:text-[18px] font-bold text-primary-5">
                {t("COMMON.CERTIFICATES")}
              </span>
            </TabsTrigger>
            {/* {!isPublicProfile && (
              <TabsTrigger
                value="my-events"
                className="xsl:w-[150px] xss:w-[88px] inline-flex items-center justify-center whitespace-nowrap xs:px-1 rounded-sm  text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground  relative px-6  2xl:py-5 lg:py-3 md:py-3 py-3 xss:py-3 laptopmain:py-5 rounded-t-[20px] rounded-b-[0px] data-[state=active]:bg-[#fff] border-t border-l border-r data-[state=active]:border-t data-[state=active]:border-l data-[state=active]:border-r data-[state=active]:border-primary-5 data-[state=inactive]:border-primary-5 data-[state=active]:text-primary-5 data-[state=active]:font-medium data-[state=inactive]:bg-[#D2D8F6] 
                     before:content-[''] before:absolute before:top-[96%] xss:px-2 data-[state=active]:before:top-[99%] before:left-0 before:w-full before:h-[3px] before:bg-[#D2D8F6] before:hidden data-[state=active]:before:block data-[state=active]:before:bg-[#fff]"
              >
                <span className="2xl:text-[30px] xs:text-xs lg:text-[20px] md:text-[18px] font-bold text-primary-5">
                  {t("COMMON.BOOKED_EVENTS")}
                </span>
              </TabsTrigger>
            )} */}
          </TabsList>
        </div>

        <TabsContent
          value="opportunity"
          className="mt-0 border-t border-primary-5 2xl:pt-16 laptopmain:pt-8 lg:pt-5 pt-5 md:pt-5 lg:pb-[50px] md:pb-[20px] pb-[20px]"
        >
          <OpportunityTabs
            isPublicProfile={isPublicProfile}
            user_id={user_id}
          />
        </TabsContent>

        <TabsContent
          value="certificates"
          className="mt-0 border-t border-primary-5 2xl:pt-16 laptopmain:pt-8 lg:pt-5 pt-5 md:pt-5 lg:pb-[50px] md:pb-[20px] pb-[20px]"
        >
          <CertificateTabs user_id={user_id} />
        </TabsContent>
        <TabsContent
          value="my-events"
          className="mt-0 border-t border-primary-5 2xl:pt-16 laptopmain:pt-8 lg:pt-5 pt-5 md:pt-5 lg:pb-[50px] md:pb-[20px] pb-[20px]"
        >
          <MyEventsTabs isPublicProfile={isPublicProfile} user_id={user_id} />
        </TabsContent>
      </Tabs>
    </>
  );
}

interface Certificate {
  registration_id: number;
  certificate_image: string;
  opportunity__title_en: string;
  opportunity__title_ar: string;
}

function CertificateTabs({ user_id }: { user_id?: string }) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const { user } = useSelector((state: RootState) => state.auth);
  const userId = user_id || user?.id?.toString();

  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [hasMore, setHasMore] = useState(true);

  // Calculate optimal limit based on grid columns
  const calculateOptimalLimit = useCallback((cols: number): number => {
    if (cols === 1) return 9;
    if (cols === 2) return 8;
    if (cols === 3) return 9;
    return 9;
  }, []);

  const [limit, setLimit] = useState(9);

  // Update grid columns and limit based on window width
  const updateGridColumns = useCallback(() => {
    const width = window.innerWidth;
    let cols = 1;

    if (width >= 1280 || width >= 1200) cols = 3;
    else if (width >= 768) cols = 2;
    else cols = 1;

    setLimit(calculateOptimalLimit(cols));
  }, [calculateOptimalLimit]);

  useEffect(() => {
    updateGridColumns();
    window.addEventListener("resize", updateGridColumns);
    return () => {
      window.removeEventListener("resize", updateGridColumns);
    };
  }, [updateGridColumns]);

  const { data: response, isLoading } = useGetUserCertificatesQuery(
    {
      user_id: userId,
    },
    {
      skip: !userId,
    }
  );

  const allCertificates: Certificate[] = response?.data || [];
  const [displayedCount, setDisplayedCount] = useState(limit);

  // Handle data loading - display certificates in batches for infinite scroll effect
  useEffect(() => {
    if (allCertificates.length > 0) {
      setCertificates(allCertificates.slice(0, displayedCount));
      setHasMore(displayedCount < allCertificates.length);
    } else {
      setCertificates([]);
      setHasMore(false);
    }
  }, [allCertificates, displayedCount, limit]);

  const loadMore = () => {
    if (hasMore) {
      setDisplayedCount((prev) => prev + limit);
    }
  };

  // Reset displayed count when limit changes (screen resize)
  useEffect(() => {
    setDisplayedCount(limit);
  }, [limit]);

  const handleImageClick = (imageUrl: string) => {
    // Open the image in a new tab/window
    window.open(imageUrl, "_blank");
  };
  // const handleDownloadImage = async (imageUrl: string, imageName: string = 'certificate') => {
  //   try {
  //     // Fetch the image as a blob
  //     const response = await fetch(imageUrl);
  //     if (!response.ok) throw new Error('Network response was not ok');

  //     const blob = await response.blob();

  //     // Create a blob URL
  //     const blobUrl = window.URL.createObjectURL(blob);

  //     // Create a temporary anchor element
  //     const link = document.createElement('a');
  //     link.href = blobUrl;
  //     link.download = `${imageName}_${new Date().getTime()}.jpg`;
  //     document.body.appendChild(link);
  //     link.click();

  //     // Clean up
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(blobUrl);

  //     toast.success(t("COMMON.TOAST.DOWNLOAD_IMAGE_SUCCESS") || "Image downloaded successfully");
  //   } catch (error) {
  //     console.error("Error downloading image:", error);
  //     toast.error(t("COMMON.TOAST.DOWNLOAD_IMAGE_FAILED") || "Failed to download image");
  //   }
  // };

  const handleDownloadCertificate = async (
    registrationId: number,
    certificateName: string = "certificate"
  ) => {
    try {
      // Trigger the API call to get the certificate file
      const response = await fetch(
        `${import.meta.env.VITE_APP_BACKEND_URL
        }/api/download-certificate/?registration_id=${registrationId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Token ${user.auth_token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch certificate: ${response.statusText}`);
      }

      // Get the filename from the Content-Disposition header, if available
      let filename = `${certificateName}_${Date.now()}.jpg`; // Default filename
      const contentDisposition = response.headers.get("Content-Disposition");
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/);
        if (match && match[1]) {
          filename = match[1]; // Use the filename from the backend
        }
      }

      // Convert the response to a blob
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);

      // Create a temporary anchor element to trigger download
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename; // Use the backend-provided filename or fallback
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Clean up the blob URL
      window.URL.revokeObjectURL(blobUrl);

      toast.success(
        t("COMMON.TOAST.DOWNLOAD_IMAGE_SUCCESS") ||
        "Certificate downloaded successfully"
      );
    } catch (err) {
      console.error("Certificate download error:", err);
      toast.error(
        t("COMMON.TOAST.DOWNLOAD_IMAGE_FAILED") ||
        "Failed to download certificate"
      );
    }
  };

  const handleShareToLinkedIn = (imageUrl: string, _title: string) => {
    try {
      const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        imageUrl
      )}`;
      window.open(linkedInShareUrl, "_blank");
      // toast.success(t("COMMON.TOAST.SHARE_SUCCESS") || "Opening LinkedIn sharing window");
    } catch (error) {
      console.error("Error sharing to LinkedIn:", error);
      toast.error(
        t("COMMON.TOAST.SHARE_FAILED") || "Failed to share to LinkedIn"
      );
    }
  };

  const hasNoCertificates = !certificates || certificates.length === 0;

  return (
    <div className="">
      {hasNoCertificates && !isLoading ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_CERTIFICATES_AVAILABLE")}
        </div>
      ) : (
        <InfiniteScroll
          dataLength={certificates.length}
          next={loadMore}
          hasMore={hasMore}
          loader={<Loader />}
          endMessage={
            certificates.length > 0 ? (
              <p className="text-center pb-2 pt-8 text-secondary-102">
                {t("COMMON.NO_MORE_CERTIFICATES") || "No more certificates"}
              </p>
            ) : null
          }
          className="overflow-hidden pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px]"
        >
          <div className="grid grid-cols-1 miniscreen4:grid-cols-2 2xl:grid-cols-3 xl:grid-cols-3 miniscreen:grid-cols-1 laptopitms:grid-cols-3 md:grid-cols-2 gap-[25px] mobilescreen:gap-0">
            {certificates.map((cert: Certificate, index: number) => (
              <div key={`${cert.registration_id}-${index}`} className="mobilescreen:pb-6">
                <div className="flex flex-col items-center">
                  <div className="relative w-full">
                    <img
                      src={cert.certificate_image}
                      alt={
                        selectedLanguage === "en"
                          ? cert.opportunity__title_en
                          : cert.opportunity__title_ar
                      }
                      className="w-full h-auto cursor-pointer rounded-lg shadow-md hover:shadow-xl transition-shadow"
                      onClick={() => handleImageClick(cert.certificate_image)}
                    />
                    {user && (
                      <div
                        className={`absolute top-2 ${selectedLanguage === "en" ? "right-2" : "left-2"} flex gap-2`}
                      >
                        <button
                          type="button"
                          className="w-8 h-8 flex items-center justify-center rounded-full border border-blue-400 bg-white text-blue-500 transition-all duration-200 shadow hover:bg-blue-100 hover:scale-110"
                          onClick={() =>
                            handleDownloadCertificate(
                              cert.registration_id,
                              `certificate_${index}`
                            )
                          }
                          title={t("COMMON.DOWNLOAD_CERTIFICATE")}
                        >
                          <FiDownload size={16} />
                        </button>
                        {user?.id?.toString() === userId && (
                          <button
                            type="button"
                            className="w-8 h-8 flex items-center justify-center rounded-full border border-blue-400 bg-white text-blue-500 transition-all duration-200 shadow hover:bg-blue-100 hover:scale-110"
                            onClick={() =>
                              handleShareToLinkedIn(
                                cert.certificate_image,
                                selectedLanguage === "en"
                                  ? cert.opportunity__title_en
                                  : cert.opportunity__title_ar
                              )
                            }
                            title={t("COMMON.SHARE_TO_LINKEDIN")}
                          >
                            <FiShare2 size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </InfiniteScroll>
      )}
    </div>
  );
}

function MyEventsTabs({
  isPublicProfile,
  user_id,
}: {
  isPublicProfile?: boolean;
  user_id?: string;
}) {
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
      <div className="flex justify-between items-center mobilescreen:block px-4">
        <div className="flex-grow"></div>
        <div className="orgsearch">
          <Searchbar
            onFilterClick={() => setOpen(true)}
            onSearchChange={(value) => setSearchQuery(value)}
          />
        </div>
      </div>
      <ProfileEventCard
        filter_type="myevents"
        filters={filters}
        searchQuery={debouncedSearch}
        currentUser={user}
        isPublicProfile={isPublicProfile}
        user_id={user_id}
      />
    </>
  );
}

function OpportunityTabs({
  isPublicProfile,
  user_id,
}: {
  isPublicProfile?: boolean;
  user_id?: string;
}) {
  const [open, setOpen] = useState(false);
  // Set default tab based on isPublicProfile - only organized tab when public profile is false
  const [activeTab, setActiveTab] = useState(!isPublicProfile ? "registered" : "organized");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { t } = useTranslation();
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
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
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getCardKey = (tabName: string) => {
    return `${tabName}-${debouncedSearch}-${JSON.stringify(filters)}`;
  };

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
          type={activeTab === "organized" || activeTab === "registered"}
          activeTab={activeTab}
        />
      </Modal>
      <div className="relative dotlist-white">
        <div className="flex justify-between items-center mobilescreen:block px-4">
          <div className="flex lg:gap-8 gap-4 mobilescreen:gap-5 mobilescreen:mb-5 mobilescreen:justify-center">
            {!isPublicProfile && (
              <button
                className={`pb-1 ${activeTab === "registered"
                    ? "text-primary-5 font-bold border-b-2 border-primary-5 text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs"
                    : "text-[#000000] text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs"
                  }`}
                onClick={() => setActiveTab("registered")}
              >
                {t("COMMON.REGISTERED")}
              </button>
            )}
            <button
              className={`pb-1 ${activeTab === "organized"
                  ? "text-primary-5 border-b-2 border-primary-5 font-bold text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs"
                  : "text-[#000000] text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs"
                }`}
              onClick={() => setActiveTab("organized")}
            >
              {t("COMMON.ATTENDED--")}
            </button>
            {/* {!isPublicProfile && (
              <button
                className={`pb-1 ${
                  activeTab === "attendee"
                    ? "text-primary-5 border-b-2 border-primary-5 text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs font-bold"
                    : "text-[#000000] text-[18px] 2xl:text-[25px] lg:text-[18px] md:text-[18px] xs:text-xs"
                }`}
                onClick={() => setActiveTab("attendee")}
              >
                {t("COMMON.ATTENDEE")}
              </button>
            )} */}
          </div>

          <div className="orgsearch">
            <Searchbar
              onFilterClick={() => setOpen(true)}
              onSearchChange={(value) => setSearchQuery(value)}
            />
          </div>
        </div>

        {activeTab === "registered" && (
          <ProfileVolunteerCard
            key={getCardKey("registered")}
            buttonText={undefined}
            filter_type="registered"
            filters={filters}
            searchQuery={debouncedSearch}
            currentUser={user}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
            type="registered"
            useNewApi={true}
          />
        )}

        {activeTab === "organized" && (
          <ProfileVolunteerCard
            key={getCardKey("organized")}
            buttonText={undefined}
            filter_type="organized"
            filters={filters}
            searchQuery={debouncedSearch}
            currentUser={user}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
            type="organized"
            useNewApi={true}
          />
        )}

        {activeTab === "attendee" && !isPublicProfile && (
          <ProfileVolunteerCard
            key={getCardKey("attendee")}
            buttonText={undefined}
            filter_type="attendee"
            filters={filters}
            searchQuery={debouncedSearch}
            currentUser={user}
            isPublicProfile={isPublicProfile}
            user_id={user_id}
            type="attendee"
          />
        )}
      </div>
    </>
  );
}

export default DescriptionTabs;
