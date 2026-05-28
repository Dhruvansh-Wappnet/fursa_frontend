import { useTranslation } from "react-i18next";
import VolunteerCard from "../../components/VolunteerCard";
import Title from "../../components/Title";
import { Link } from "react-router-dom";
import { useGetLearnServeOpportunitiesListQuery } from "../../services/authService";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
// import { ChevronLeft, ChevronRight } from "lucide-react";
// import Carousel from "react-multi-carousel";
// import "react-multi-carousel/lib/styles.css";
// import moment from "moment";
// import Button from "../../components/UI/Button";
// import Loader from "../../components/UI/Loader";
// import Modal from "../../components/Modal";
// import DeleteOpportunityModal from "./DeleteOpportunityModal";

/* const responsive = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 1200 }, items: 3 },
  desktop: { breakpoint: { max: 1200, min: 800 }, items: 2 },
  tablet: { breakpoint: { max: 800, min: 464 }, items: 1 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
}; */

/* interface OpportunityItem {
  id: string;
  opportunity_images: Array<{ image: string }>;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  participants_needed: number;
  registered_participants_count: number;
  format: string;
  format_display?: { value_en: string; value_ar: string };
  learning_type_display?: { value_en: string; value_ar: string };
  latitude?: string;
  longitude?: string;
  [key: string]: any;
} */

const LearnServe = () => {
  const { t } = useTranslation();
  const { user } = useSelector((state: RootState) => state.auth);
  const { data: learnServeData } = useGetLearnServeOpportunitiesListQuery(
    {
      page: 1,
      limit: 6,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  // Check if there are no opportunities
  const hasNoOpportunities =
    !learnServeData?.data || learnServeData.data.length === 0;

  /* const [currentSlide, setCurrentSlide] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [deleteModalInfo, setDeleteModalInfo] = useState<{
    isOpen: boolean;
    opportunityId?: string;
    opportunityTitle?: { title_en: string; title_ar: string };
  }>({
    isOpen: false,
  });
  const [visibleItems, setVisibleItems] = useState(1);
  const carouselRef = useRef<Carousel>(null);

  // Function to determine visible items based on window width
  const updateVisibleItems = () => {
    const width = window.innerWidth;
    if (width >= 1200) {
      setVisibleItems(3); // superLargeDesktop
    } else if (width >= 800) {
      setVisibleItems(2); // desktop
    } else {
      setVisibleItems(1); // tablet and mobile
    }
  };

  // Update visible items on mount and window resize
  useEffect(() => {
    updateVisibleItems();
    window.addEventListener("resize", updateVisibleItems);
    return () => window.removeEventListener("resize", updateVisibleItems);
  }, []);

  // Add getButtonText function
  const getButtonText = (item: any) => {
    // If user is the creator
    if (user && item.created_by?.id === user.id) {
      if (
        item.opportunity_status === "completed" ||
        item.opportunity_status === "inprogress"
      ) {
        return t("COMMON.REPOST");
      }
      return t("COMMON.EDIT_TEXT");
    }

    // Check if user is already registered
    if (user && item.all_registered_user?.some((u: any) => u.id === user.id)) {
      const isRegistered = item.all_registered_user.some(
        (user: any) => user.id === user.id
      );
      if (isRegistered) {
        if (item.opportunity_status === "completed") {
          return t("COMMON.CLOSED");
        }
        return t("COMMON.UNREGISTER");
      }
    }

    // Check if due date has passed
    if (moment(item.due_date).isBefore(moment())) {
      return t("COMMON.CLOSED");
    }

    // Check if opportunity is full
    if (item.registered_participants_count >= item.participants_needed) {
      return t("COMMON.FULL");
    }

    // Check if user is an organization
    if (user?.user_type === "organization") {
      return t("COMMON.VIEW");
    }

    // Default case
    return t("COMMON.REGISTER");
  };

  // Fetch addresses for the opportunities when data is available
  useEffect(() => {
    if (learnServeData?.data) {
      setTotalItems(learnServeData.data.length);
    }
  }, [learnServeData]);

  const goToPrevious = () => {
    if (carouselRef.current && currentSlide > 0) {
      carouselRef.current.previous(1);
      setCurrentSlide((prev) => prev - 1);
    }
  };

  const goToNext = () => {
    if (carouselRef.current && currentSlide < totalItems - 1) {
      carouselRef.current.next(1);
      setCurrentSlide((prev) => prev + 1);
    }
  }; */

  return (
    <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative 2xl:py-[70px] laptopmain:py-[50px] py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] dotlist-white">
      <div className="px-[17px] flex mobilescreen:px-[13px] justify-between items-center">
        <h2>
          <Title
            text={t("COMMON.LEARN_SHARE")}
            variant="cyan"
            hasMargin={false}
          />
        </h2>
        {!hasNoOpportunities && (
          <Link
            to="/learn-and-share-list"
            className="text-primary-803 font-bold lg:text-lg md:text-lg text-base 2xl:text-xl"
          >
            {t("COMMON.SHOW.ALL")}
          </Link>
        )}
      </div>

      {/* New simplified version */}
      <VolunteerCard
        buttonText={undefined}
        isLearnServe
        currentUser={user}
        is_homepage={true}
      />

      {/* Original carousel version - commented out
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
            type="learnserve"
            setOpenModal={() => setDeleteModalInfo({ isOpen: false })}
            refetch={refetch}
            opportunityTitle={deleteModalInfo.opportunityTitle}
          />
        </Modal>
      )}

      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader />
        </div>
      ) : !hasLearnServeOpportunities ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_LEARN_SERVE_OPPORTUNITIES_AVAILABLE")}
        </div>
      ) : (
        <>
          <Carousel
            rtl={selectedLanguage === "en" ? false : true}
            ref={carouselRef}
            responsive={responsive}
            infinite={false}
            showDots={true}
            autoPlay={false}
            arrows={false}
            keyBoardControl
            customTransition="transform 500ms ease-in-out"
            containerClass="carousel-container pt-[25px] 2xl:pt-[50px] laptop:pt-[40px] lg:pt-[24px] md:pt-[30px]"
            itemClass=""
            afterChange={(_, { currentSlide }) => {
              setCurrentSlide(currentSlide);
            }}
          >
            {learnServeData.data.map((item: OpportunityItem) => (
              // ... rest of the carousel item code
            ))}
          </Carousel>
          {totalItems > visibleItems && (
            <div className="flex justify-center mobilescreen:hidden">
              <button onClick={goToPrevious} disabled={currentSlide === 0}>
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={goToNext}
                disabled={currentSlide >= totalItems - 1}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </>
      )} */}
    </div>
  );
};

export default LearnServe;
