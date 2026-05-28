import { useState } from "react";
import "react-multi-carousel/lib/styles.css";
import { useTranslation } from "react-i18next";
import Title from "../../components/Title";
import { Link } from "react-router-dom";
import { useGetAllEventsQuery } from "../../services/authService";
import EventCard from "../Events/components/EventCard";
import Loader from "../../components/UI/Loader";
import { RootState } from "../../store/store";
import { useSelector } from "react-redux";

const Events = () => {
  const { t } = useTranslation();

  const [navigationVisibility, setNavigationVisibility] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const {
    data: eventData,
    isLoading,
    refetch,
  } = useGetAllEventsQuery(
    {
      page: 1,
      limit: 6,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  if (isLoading) {
    return <Loader />;
  }
  return (
    <div className="border-b border-b-[#000000]/20">
      <div className="2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%]  py-[40px] mx-auto 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] mobilescreen:py-[40px] py-[40px] relative dotlist-white">
        <div className="2xl:px-5 px-3  mobilescreen:px-[13px] flex justify-between items-center">
          <h2 className="">
            <Title
              text={t("COMMON.EVENTS")}
              variant="orange"
              hasMargin={false}
            />
          </h2>

          {navigationVisibility && (
            <Link
              to="/events-and-activities"
              className="text-primary-801 font-bold lg:text-lg md:text-lg text-base 2xl:text-xl"
              aria-label={t("COMMON.SHOW_ALL_SEMINARS")}
            >
              {t("COMMON.SHOW.ALL")}
            </Link>
          )}
        </div>
        <EventCard
          events={eventData?.data || []}
          onNavigationVisibilityChange={(isVisible) =>
            setNavigationVisibility(isVisible)
          }
          is_homepage={true}
          currentUser={user}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default Events;
