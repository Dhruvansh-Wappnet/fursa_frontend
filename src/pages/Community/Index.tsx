import ForsaCommunity from "./ForsaCommunity";
import Post from "./Post";
import AddBanner from "./AddBanner";
import { useTranslation } from "react-i18next";
import InnerPost, { PostData } from "./InnerPost";
import { useGetCommunityPostQuery } from "../../services/authService";
import Loader from "../../components/UI/Loader";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { CommunityFiltersData } from "./Modal/CommunityFilterModal";
import moment from "moment";

function Index() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [openfilter, setOpenfilter] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [filters, setFilters] = useState<CommunityFiltersData>({
    name: "",
    startDate: "",
    endDate: "",
    type: "",
    tags: [],
  });

  const handleApplyFilters = (
    newFilters: CommunityFiltersData,
    isClear = false
  ) => {
    setFilters(newFilters);
    if (!isClear) setOpenfilter(false); // Only close if not clear
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const {
    data: posts,
    isLoading,
    refetch,
  } = useGetCommunityPostQuery(
    {
      page: 1,
      limit: 22,
      search: debouncedSearch,
      start_date: filters?.startDate
        ? moment(filters.startDate).format("YYYY-MM-DD")
        : undefined,
      end_date: filters?.endDate
        ? moment(filters.endDate).format("YYYY-MM-DD")
        : undefined,
      name: filters?.name,
      type: filters?.type,
      tags: filters?.tags?.length ? filters?.tags : undefined,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  ) as {
    data: { data: PostData["data"][] };
    isLoading: boolean;
    refetch: () => void;
  };
  const hasNoPosts = posts?.data?.length === 0 || !posts;

  useEffect(() => {
    refetch();
  }, [filters, debouncedSearch]);

  return (
    <>
      <div className="mobilescreen:pb-[40px] pb-[40px] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] border-t border-[#000]">
        {" "}
        {isLoading ? <Loader /> : <ForsaCommunity />}
        <Post
          refetch={refetch}
          openfilter={openfilter}
          setOpenfilter={setOpenfilter}
          onApply={handleApplyFilters}
          initialValues={filters}
          setSearchQuery={setSearchQuery}
        />
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative">
          {" "}
          {!hasNoPosts && isLoading ? (
            <Loader />
          ) : hasNoPosts ? (
            <div className="text-center py-8 text-secondary-102 text-lg font-medium">
              {t("COMMON.NO_POSTS_AVAILABLE")}
            </div>
          ) : (
            <InnerPost data={posts?.data[0]} refetch={refetch} />
          )}
          {isLoading ? (
            <Loader />
          ) : (
            posts?.data?.length > 1 && (
              <div className="mt-5">
                <InnerPost data={posts?.data[1]} refetch={refetch} />
              </div>
            )
          )}
        </div>
        <AddBanner />
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative">
          {isLoading ? (
            <Loader />
          ) : (
            posts?.data?.length > 2 &&
            posts.data.slice(2, 22).map((post, index) => (
              <div key={post.id} className={index > 0 ? "mt-5" : ""}>
                <InnerPost data={post} refetch={refetch} />
              </div>
            ))
          )}

          {posts?.data?.length > 2 && (
            <div className="flex mx-auto justify-center pt-[50px] ">
              {" "}
              <Link to="/Community-List">
                <span className="text-center  text-primary-5 text-[25px]  border-b border-primary-5 font-bold">
                  {t("COMMON.VIEW_ALL")}
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Index;
