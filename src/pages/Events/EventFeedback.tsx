import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import review_thumbsup from "../../assets/opportunities/review_thumbsup.svg";
// import purplethumb from "../../assets/community/purplethumb.svg";
import { toast } from "sonner";
import { useLanguage } from "../../context/LanguageContext";
import Loader from "../../components/UI/Loader";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Inputs/Button";
import StarPicker from "../../components/Inputs/StarPicker";
import {
  useGetEventFeedbacksQuery,
  useLikeEventFeedbackMutation,
  useDeleteEventFeedbackMutation,
} from "../../services/authService";
import EventReviewModal from "./Modal/EventReviewModal";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { getDefaultProfileImage } from "../../helpers/HelperFunctions";
import dummyimg from "../../assets/profile/female_profile.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import dummyimg4 from "../../assets/profile/male_profile.svg";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";

interface EventFeedbackProps {
  eventId: string | number;
  // isAttended: boolean;
  // isCreator: boolean;
}

interface Feedback {
  id: number;
  user: {
    id: number;
    profile_pic: string;
    full_name: string;
    gender_display?: {
      id: string;
      value_en: string;
      value_ar: string;
    };
    nickname?: string;
  };
  rating: number;
  comment_en: string;
  comment_ar: string;
  created_at: string;
  total_likes: number;
  user_liked: boolean;
  user_feedback: boolean;
}

function EventFeedback({ eventId }: EventFeedbackProps) {
  // Fetch feedbacks with a limit of 2 or all based on showMore state
  const {
    data,
    isLoading: feedbackLoading,
    refetch,
  } = useGetEventFeedbacksQuery(
    { event_id: String(eventId) },
    {
      skip: !eventId,
      refetchOnMountOrArgChange: true,
    }
  );
  // Ensure feedbackData is always an array
  const feedbackData = Array.isArray(data?.data) ? data?.data : [];

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFeedback, setEditFeedback] = useState<Feedback | null>(null);
  const [_editRating, setEditRating] = useState<number>(0);
  const [_editCommentEn, setEditCommentEn] = useState("");
  const [_editCommentAr, setEditCommentAr] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteFeedback, setDeleteFeedback] = useState<Feedback | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  // Menu state
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const menuRefs = useRef<(HTMLDivElement | null)[]>([]);
  // API hooks
  const [deleteFeedbackApi] = useDeleteEventFeedbackMutation();
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      menuRefs.current.forEach((ref, idx) => {
        if (ref && !ref.contains(event.target as Node)) {
          if (openMenuId !== null && openMenuId === feedbackData[idx]?.id) {
            setOpenMenuId(null);
          }
        }
      });
    };
    if (openMenuId !== null) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMenuId, feedbackData]);

  // Edit handler
  const handleEdit = (feedback: Feedback) => {
    setEditFeedback(feedback);
    setEditRating(feedback.rating);
    setEditCommentEn(feedback.comment_en);
    setEditCommentAr(feedback.comment_ar);
    setEditModalOpen(true);
    setOpenMenuId(null);
  };

  // Delete handler
  const handleDelete = (feedback: Feedback) => {
    setDeleteFeedback(feedback);
    setDeleteModalOpen(true);
    setOpenMenuId(null);
  };

  // Delete confirm
  const handleDeleteConfirm = async () => {
    if (!deleteFeedback) return;
    setDeleteLoading(true);
    try {
      await deleteFeedbackApi({ feedback_id: String(deleteFeedback.id) }).unwrap();
      toast.success(t("COMMON.TOAST.FEEDBACK_DELETED"));
      setDeleteModalOpen(false);
      setDeleteFeedback(null);
      refetch();
    } catch (err: any) {
      toast.error(t("COMMON.TOAST.DELETE_FAILED") || "Delete failed");
    } finally {
      setDeleteLoading(false);
    }
  };
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { selectedLanguage } = useLanguage();
  const [likeUser] = useLikeEventFeedbackMutation();
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;

  // State to manage showing more or less reviews
  const [showMore, setShowMore] = useState(false);

  // eslint-disable-next-line no-unused-vars
  const _handleUserLike = async (feedbackId: string) => {
    if (!authToken) {
      toast.info(t("COMMON.LOGIN_TO_LIKE"));
      return;
    }
    try {
      const payload = {
        feedback: feedbackId,
      };
      await likeUser(payload).unwrap();
      refetch();
    } catch (error) {
      toast.error(t("COMMON.LIKE_FAILED"));
    }
  };

  console.log(_handleUserLike);

  if (feedbackLoading) {
    return <Loader />;
  }

  // Create a safe array slice that won't error
  const visibleFeedbacks = feedbackData.slice(
    0,
    showMore ? feedbackData.length : 2
  );

  return (
    <div className="border-t border-[#00000033]/20 mobilescreen:w-[90%] mobilescreen:mx-auto">
      {/* Create/Edit Modal */}
      <Modal
        open={open || editModalOpen}
        onClose={() => {
          setOpen(false);
          setEditModalOpen(false);
        }}
        title={open ? t("COMMON.REVIEW") : t("COMMON.EDIT_FEEDBACK")}
        size="md"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={() => {
                const form = document.getElementById("event-review-modal-form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={open ? isSubmitting : editLoading}
            >
              {open ? t("COMMON.SUBMIT") : t("COMMON.SAVE")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              disabled={open ? isSubmitting : editLoading}
              onClick={() => {
                setOpen(false);
                setEditModalOpen(false);
              }}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        {/* Pass editFeedback and mode for edit, else create */}
        <EventReviewModal
          onClose={() => {
            setOpen(false);
            setEditModalOpen(false);
          }}
          eventId={eventId}
          onLoadingChange={open ? setIsSubmitting : setEditLoading}
          refetch={refetch}
          editFeedback={editModalOpen && editFeedback ? editFeedback : undefined}
          mode={editModalOpen ? "edit" : undefined}
        />
      </Modal>
      {/* Delete Feedback Modal */}
      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={t("COMMON.DELETE_FEEDBACK")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={handleDeleteConfirm}
              disabled={deleteLoading}
            >
              {t("COMMON.CONFIRM")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleteLoading}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <h2 className="text-center pb-10 text-lg">
          {t("COMMON.ARE_YOU_SURE_DELETE_FEEDBACK")}
        </h2>
      </Modal>
      {/* isAttended && */}
      {
        !feedbackData.some((feedback: Feedback) => feedback.user_feedback) && (
          <div className="flex items-center justify-center gap-4 mb-5">
            <button
              onClick={() => {
                if (!authToken) {
                  toast.info(t("COMMON.LOGIN_TO_GIVE_FEEDBACK"));
                  return;
                }
                setOpen(true);
              }}
              className="mt-[25px] mobilescreen:mt-[30px] flex items-center text-primary-200 font-medium"
            >
              <span className="mr-1 flex gap-2 text-primary-5 items-center 2xl:text-xl lg:text-base text-base  font-bold">
                <img src={review_thumbsup} alt="Share Review" className="w-6 h-6" />
                <span className="pt-[7px]">{t("COMMON.SHARE_YOUR_REVIEW")}</span>
              </span>
            </button>
          </div>
        )}
      {feedbackData.length > 2 && (
        <div className="flex justify-end pt-5">
          <button
            onClick={() => setShowMore((prev) => !prev)}
            className="text-secondary-102 2xl:text-xl lg:text-base text-sm font-bold flex items-center gap-1 xsmall:text-xs"
          >
            {t("COMMON.VIEW")} {showMore ? t("COMMON.LESS") : t("COMMON.MORE")}{" "}
            {showMore ? <IoIosArrowUp /> : <IoIosArrowDown />}
          </button>
        </div>
      )}
      {feedbackData.length === 0 ? (
        <div className="text-center py-8 text-secondary-102 text-lg font-medium">
          {t("COMMON.NO_REVIEW")}
        </div>
      ) : (
        <>
          {visibleFeedbacks.map((feedback: Feedback, index: number) => (
            <div
              key={feedback.id}
              className={`${index !== 0 ? "border-t border-[#00000033]/20" : ""} pb-5 relative`}
              ref={el => {
                menuRefs.current[index] = el;
              }}
            >
              <div className="flex items-center gap-3 mb-5 mt-[25px] relative">
                <img
                  src={
                    feedback.user.profile_pic ||
                    getDefaultProfileImage(
                      feedback.user.gender_display?.value_en,
                      dummyimg4, // male image
                      dummyimg, // female image
                      dummyimg2 // default image
                    )
                  }
                  alt={feedback?.user?.nickname || feedback?.user?.full_name}
                  width={59}
                  height={59}
                  className="rounded-full border-2 border-primary-5 object-cover"
                  style={{ width: "59px", height: "59px" }}
                />
                <div className="">
                  <h3 className="font-bold text-xl xs:text-base">
                    {feedback?.user?.nickname || feedback?.user?.full_name}
                  </h3>
                  <StarPicker
                    value={feedback.rating}
                    size="small"
                    is_listing={true}
                  />
                </div>
                {/* Three Dots Menu for own feedback */}
                {user?.id === feedback.user.id && (
                  <div
                    className={`absolute top-0 ${selectedLanguage === "ar" ? "left-0" : "right-0"} z-10`}
                  >
                    <button
                      onClick={e => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOpenMenuId(openMenuId === feedback.id ? null : feedback.id);
                      }}
                      className="p-2 rounded-full hover:bg-gray-100"
                    >
                      <BsThreeDots className="text-lg text-primary-5" />
                    </button>
                    {openMenuId === feedback.id && (
                      <div
                        className={`absolute top-full mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-20 ${selectedLanguage === "ar" ? "left-0" : "right-0"}`}
                      >
                        <button
                          onClick={() => handleEdit(feedback)}
                          className="flex items-center gap-2 w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-t-lg transition-colors duration-200"
                        >
                          <MdEdit className="text-primary-5" />
                          <span className="text-sm">{t("COMMON.EDIT_TEXT")}</span>
                        </button>
                        <button
                          onClick={() => handleDelete(feedback)}
                          className="flex items-center gap-2 w-full px-4 py-2 text-left text-red-600 hover:bg-gray-50 rounded-b-lg transition-colors duration-200"
                        >
                          <MdDelete className="text-red-500" />
                          <span className="text-sm">{t("COMMON.DELETE")}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mb-4">
                <p className="text-secondary-100 text-lg xs:text-xs xs:leading-[24px]">
                  {selectedLanguage === "en"
                    ? feedback.comment_en
                    : feedback.comment_ar}
                </p>
              </div>

              {/* <div className="flex gap-4 items-center">
                <button
                  disabled={likeLoading}
                  onClick={() => handleUserLike(String(feedback.id))}
                  className="flex items-center gap-[10px] text-gray-600 bg-[#170A510F]/5 border border-primary-5 rounded-3xl p-5 h-[36px] text-center justify-center"
                >
                  <div>
                    <img
                      src={purplethumb}
                      alt="Like"
                      className={`w-5 h-5`}
                    />
                  </div>
                  <span className="xs:text-xs text-sm text-primary-5">
                    {feedback?.total_likes}
                  </span>
                </button>
              </div> */}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

export default EventFeedback;
