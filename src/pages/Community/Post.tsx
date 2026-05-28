import { useState } from "react";
import Searchbar from "../../components/Inputs/Searchbar";
import { Button } from "../../components/Inputs/Button";
import Title from "../../components/Title";
import { TiPlus } from "react-icons/ti";
import { Modal } from "../../components/Modal";
import CommunityFilterModal, {
  CommunityFiltersData,
} from "./Modal/CommunityFilterModal";
import CreatePostModal from "./Modal/CreatePostModal";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { cn } from "../../helpers/HelperFunctions";

interface PostProps {
  refetch: () => void;
  setOpenfilter: React.Dispatch<React.SetStateAction<boolean>>;
  setSearchQuery: React.Dispatch<React.SetStateAction<string>>;
  openfilter: boolean;
  onApply: (
    filters: {
      name: string;
      startDate: string;
      endDate: string;
      type: string;
      tags?: string[];
    },
    isClear?: boolean
  ) => void;
  initialValues?: CommunityFiltersData;
  isViewAll?: boolean;
}
function Post({
  refetch,
  setOpenfilter,
  openfilter,
  onApply,
  initialValues,
  setSearchQuery,
  isViewAll = false,
}: PostProps) {
  const { t } = useTranslation();
  const [opencreatepost, setcreatepost] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const [clearFiltersKey, setClearFiltersKey] = useState(0);
  const [isFilterDirty, setIsFilterDirty] = useState(false);
  const authToken = user?.auth_token;

  return (
    <>
      {" "}
      <Modal
        open={openfilter}
        onClose={() => setOpenfilter(false)}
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
            </Button>{" "}
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => {
                onApply(
                  {
                    name: "",
                    startDate: "",
                    endDate: "",
                    type: "",
                    tags: [],
                  },
                  true
                );
                setClearFiltersKey((prev) => prev + 1);
              }}
            >
              {t("COMMON.CLEAR")}
            </Button>{" "}
          </div>
        }
      >
        <CommunityFilterModal
          key={clearFiltersKey}
          onApply={onApply}
          initialValues={initialValues}
          onDirtyChange={setIsFilterDirty}
        />
      </Modal>
      <Modal
        open={opencreatepost}
        onClose={() => setcreatepost(false)}
        title={t("COMMON.CREATE_POST")}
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
              disabled={isSubmitting}
            >
              {t("COMMON.SUBMIT")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setcreatepost(false)}
              disabled={isSubmitting}
            >
              {t("COMMON.CANCEL")}
            </Button>{" "}
          </div>
        }
      >
        <CreatePostModal
          onLoadingChange={(loading) => setIsSubmitting(loading)}
          afterPostCreation={() => {
            setcreatepost(false);
          }}
          refetch={refetch}
        />
      </Modal>
      <div
        className={cn(
          !isViewAll && "2xl:px-5 px-3",
          "mobilescreen:px-[13px]  2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative"
        )}
      >
        <div className="flex miniscreen:flex-col miniscreen:gap-5 miniscreen:items-start justify-between items-center mobilescreen:items-start mobilescreen:flex-col mobilescreen:gap-5 pb-12">
          <div>
            <h1 className="">
              <Title
                text={t("COMMON.POST")}
                variant="default"
                hasMargin={false}
              />
            </h1>
          </div>
          {authToken && (
            <div className="mobilescreen:!w-full">
              <div className="flex mobilescreen:flex-col gap-7 postseacrh items-center">
                <Searchbar
                  onFilterClick={() => setOpenfilter(true)}
                  onSearchChange={(value) => setSearchQuery(value)}
                />

                <Button
                  variant="primary"
                  onClick={() => setcreatepost(true)}
                  className="text-lg w-[200px] mobilescreen:w-[100%] xss:rounded-[20px] h-[60px] 2xl:h-[60px] 2xl:w-[280px] md:w-[290px] rounded-[30px]"
                >
                  <TiPlus />
                  {t("COMMON.SHARE_YOUR_THOUGHTS")}
                </Button>
              </div>
            </div>
          )}
          {!user && user?.is_verified != true && user?.is_banned == true && (
            <div className="w-1/2 mobilescreen:w-full">
              <div className="flex justify-end">
                <Searchbar
                  onFilterClick={() => setOpenfilter(true)}
                  onSearchChange={(value) => setSearchQuery(value)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Post;
