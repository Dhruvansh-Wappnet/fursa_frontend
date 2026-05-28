import { useState, useRef, useEffect } from "react";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Inputs/Button";
import Contactus from "./Modal/Contactus";
import idiaicn from "../../assets/community/idia.svg";
import handicn from "../../assets/community/handsake.svg";
import message from "../../assets/community/message.svg";
import conatcusicn from "../../assets/community/contactus.svg";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import moment from "moment";
import { useLanguage } from "../../context/LanguageContext";
// import { FaRegThumbsUp, FaThumbsUp } from "react-icons/fa";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { getDefaultProfileImage } from "../../helpers/HelperFunctions";
import dummyimg from "../../assets/profile/female_profile.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import dummyimg4 from "../../assets/profile/male_profile.svg";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import org_message from "../../assets/community/orangemsgicn.svg";
import purplethumb from "../../assets/community/purplethumb.svg";
import orangethumb from "../../assets/community/orangethumb.svg";
import org_conatcusicn from "../../assets/community/orangecontact_icn.svg";
import {
  useLikeCommunityPostMutation,
  useDeleteCommunityPostMutation,
} from "../../services/authService";
import { toast } from "sonner";
import ReplyForm from "./Modal/ReplyForm";
import CreatePostModal from "./Modal/CreatePostModal";

export interface PostData {
  data: {
    id: string;
    created_at: string;
    title_ar: string;
    title_en: string;
    idea_text_ar: string;
    idea_text_en: string;
    likes_count: number;
    replies_count: number;
    is_liked: boolean;
    is_creator: boolean;
    proposing_idea: boolean;
    is_funding_required: boolean;
    nickname?: string;
    user: {
      profile_pic: string;
      full_name: string;
      gender_display?: {
        id: number;
        value_en: string;
        value_ar: string;
      };
      is_public: boolean;
      user_type: string;
      id: string;
    };
    post_images: {
      id: string;
      image: string;
    }[];
    tags?: {
      id: number;
      name: string;
    }[];
  };
  refetch: () => void;
}

// Helper function to render text with clickable hashtags
const renderTextWithHashtags = (
  text: string,
  onTagClick: (tag: string) => void
): React.ReactNode => {
  if (!text) return null;

  // Improved regular expression to match hashtags in both English and Arabic
  // \p{L} matches any Unicode letter character which includes Arabic
  const hashtagRegex = /#([\p{L}\p{N}_]+)/gu;

  // Create a temporary array to collect parts and tags
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  // Find all hashtags in the text
  while ((match = hashtagRegex.exec(text)) !== null) {
    // Add the text before the hashtag
    if (match.index > lastIndex) {
      parts.push(
        <span key={`text-${lastIndex}`}>
          {text.substring(lastIndex, match.index)}
        </span>
      );
    }

    // Add the hashtag as a clickable element
    const tag = match[1]; // The tag without the # symbol
    parts.push(
      <span
        key={`tag-${match.index}`}
        className="text-blue-500 cursor-pointer hover:underline"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onTagClick(tag);
        }}
      >
        #{tag}
      </span>
    );

    lastIndex = match.index + match[0].length;
  }

  // Add any remaining text after the last hashtag
  if (lastIndex < text.length) {
    parts.push(<span key={`text-end`}>{text.substring(lastIndex)}</span>);
  }

  // If no hashtags found, return the original text
  if (parts.length === 0) return text;

  return <>{parts}</>;
};

function InnerPost({ data, refetch }: PostData) {
  const [open, setOpen] = useState(false);
  const [openReplyForm, setOpenReplyForm] = useState(false);
  const [opencreatepost, setcreatepost] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [openDeleteConfirmModal, setOpenDeleteConfirmModal] = useState(false);
  const [state, setState] = useState(data?.proposing_idea ? 2 : 1);
  const [localPostData, setLocalPostData] = useState(data);
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPostSubmitting, setIsPostSubmitting] = useState(false);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [likePost, { isLoading: likeLoading }] = useLikeCommunityPostMutation();
  const [deletePost, { isLoading: deleteLoading }] =
    useDeleteCommunityPostMutation(); // Hook for deleting post
  const dropdownRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const validateFormRef = useRef<(() => Promise<boolean>) | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setState(data?.proposing_idea ? 2 : 1);
  }, [data?.proposing_idea]);

  useEffect(() => {
    setLocalPostData(data);
  }, [data]);

  const handlePostLike = async (postId: string) => {
    if (!authToken) {
      toast.info(t("COMMON.LOGIN_TO_LIKE_POST"));
      return;
    }
    
    // Optimistic update - immediately update local state
    const previousData = localPostData;
    setLocalPostData((prev) => ({
      ...prev,
      is_liked: !prev.is_liked,
      likes_count: prev.is_liked ? prev.likes_count - 1 : prev.likes_count + 1,
    }));
    
    try {
      const payload = {
        post_id: postId,
      };
      await likePost(payload).unwrap();
      // Optionally refetch in background to sync with server
      refetch?.();
    } catch (error) {
      // Revert optimistic update on error
      setLocalPostData(previousData);
      toast.error(t("COMMON.LIKE_FAILED"));
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDropdown(false);
    setcreatepost(true);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDropdown(false);
    setOpenDeleteConfirmModal(true); // Open delete confirmation modal
  };

  const handleConfirmDelete = async () => {
    try {
      await deletePost(data?.id).unwrap();
      toast.success(t("COMMON.TOAST.POST_DELETED_SUCCESSFULLY"));
      setOpenDeleteConfirmModal(false);
      refetch?.(); // Refresh the post list
    } catch (err: any) {
      if (err?.data?.errors && Object.keys(err.data.errors).length > 0) {
        const errors = err.data.errors;
        Object.keys(errors).forEach((key) => {
          const errorMessage =
            errors[key][selectedLanguage] ||
            t("COMMON.TOAST.DELETE_POST_FAILED");
          toast.error(errorMessage);
        });
      } else if (err?.data?.message_en || err?.data?.message_ar) {
        toast.error(
          err?.data?.[`message_${selectedLanguage}`] ||
            t("COMMON.TOAST.DELETE_POST_FAILED")
        );
      } else {
        toast.error(t("COMMON.TOAST.DELETE_POST_FAILED"));
      }
    }
  };

  const handleSaveClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (data?.id) {
      if (validateFormRef.current) {
        const isValid = await validateFormRef.current();
        if (isValid) {
          setOpenConfirmModal(true);
        }
      }
    } else {
      if (formRef.current) {
        formRef.current.requestSubmit();
      }
    }
  };

  const handleConfirmUpdate = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
    setOpenConfirmModal(false);
  };

  // Handle tag click
  const handleTagClick = (tag: string) => {
    // Show a toast notification
    // Navigate to the Community-List page with the tag as a query parameter
    navigate(`/Community-List?tag=${tag}`);
  };

  return (
    <div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("COMMON.CONTACT_US")}
        size="md"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={() => {
                const form = document.querySelector("form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={isSubmitting}
            >
              {t("COMMON.SEND")}
            </Button>
          </div>
        }
      >
        <Contactus
          postId={data?.id}
          onLoadingChange={(loading) => setIsSubmitting(loading)}
          afterReplyCreation={() => {
            setOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={openReplyForm}
        onClose={() => setOpenReplyForm(false)}
        title={t("COMMON.REPLY_FORM")}
        size="md"
        footer={
          <div className="flex xs:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xs:!w-full"
              onClick={() => {
                const form = document.querySelector("form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={isSubmittingReply}
            >
              {t("COMMON.SUBMIT")}
            </Button>
          </div>
        }
      >
        <ReplyForm
          postId={data?.id}
          onLoadingChange={(loading) => setIsSubmittingReply(loading)}
          afterReplyCreation={() => {
            setOpenReplyForm(false);
            refetch?.();
          }}
        />
      </Modal>

      <Modal
        open={opencreatepost}
        onClose={() => setcreatepost(false)}
        title={t("COMMON.UPDATE_POST")}
        size="md"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={handleSaveClick}
              disabled={isPostSubmitting}
            >
              {t("COMMON.SAVE")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setcreatepost(false)}
              disabled={isPostSubmitting}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <CreatePostModal
          onLoadingChange={(loading) => setIsPostSubmitting(loading)}
          afterPostCreation={() => {
            setcreatepost(false);
          }}
          refetch={refetch}
          id={data?.id}
          formRef={formRef}
          validateFormRef={validateFormRef}
        />
      </Modal>

      {/* Confirmation Modal for Update */}
      <Modal
        open={openConfirmModal}
        onClose={() => setOpenConfirmModal(false)}
        title={t("COMMON.UPDATE_POST")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={handleConfirmUpdate}
              disabled={isPostSubmitting}
            >
              {t("COMMON.CONFIRM")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setOpenConfirmModal(false)}
              disabled={isPostSubmitting}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <h2 className="text-center pb-10 text-lg">
          {t("COMMON.ARE_YOU_SURE_UPDATE_COMMUNITY_POST")}
        </h2>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={openDeleteConfirmModal}
        onClose={() => setOpenDeleteConfirmModal(false)}
        title={t("COMMON.DELETE_POST")}
        size="sm"
        footer={
          <div className="flex xss:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xss:!w-full"
              onClick={handleConfirmDelete}
              disabled={deleteLoading}
            >
              {t("COMMON.CONFIRM")}
            </Button>
            <Button
              variant="secondary"
              size="medium"
              className="xss:!w-full"
              onClick={() => setOpenDeleteConfirmModal(false)}
              disabled={deleteLoading}
            >
              {t("COMMON.CANCEL")}
            </Button>
          </div>
        }
      >
        <h2 className="text-center pb-10 text-lg">
          {t("COMMON.ARE_YOU_SURE_DELETE_POST")}
        </h2>
      </Modal>

      {/* Post Card */}
      <Link to={`/community-detail/${data?.id}`}>
        <div
          className={`border  rounded-[20px] p-6 xsmall:p-3 smallscreen:p-[10px] relative shadow-[0px_4px_4px_0px_rgba(0,0,0,0.25)] ${
            state === 1
              ? "bg-primary-5/5  border-primary-5"
              : "bg-[#FC95550D]/5 border-[#FC9555]"
          }`}
        >
          {/* Three Dots Menu */}
          <div
            className={`absolute top-4 ${
              selectedLanguage === "ar" ? "left-4" : "right-4"
            }`}
            ref={dropdownRef}
          >
            {data?.is_creator && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDropdown(!showDropdown);
                }}
                className={`p-2  rounded-full transition-colors duration-200${
                  state === 1 ? "hover:bg-gray-100" : "hover:bg-[#f4c5a7]"
                }`}
              >
                <BsThreeDots
                  className={`text-lg ${
                    state === 1 ? "text-primary-5" : "text-[#FC9555]"
                  }`}
                />
              </button>
            )}

            {/* Dropdown Menu */}
            {showDropdown && (
              <div
                className={`absolute top-full mt-2 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-20 ${
                  selectedLanguage === "ar" ? "left-0" : "right-0"
                }`}
              >
                <button
                  onClick={handleEdit}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-t-lg transition-colors duration-200"
                >
                  <MdEdit className="text-primary-5" />
                  <span className="text-sm">{t("COMMON.EDIT_TEXT")}</span>
                </button>
                <button
                  onClick={handleDelete}
                  className="flex items-center gap-2 w-full px-4 py-2 text-left text-red-600 hover:bg-gray-50 rounded-b-lg transition-colors duration-200"
                >
                  <MdDelete className="text-red-500" />
                  <span className="text-sm">{t("COMMON.DELETE")}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 mb-4">
            {/* Profile Pic Clickable - logic from MoreProfile */}
            {(() => {
              const user = data?.user;
              if (!user) return null;
              const isPublic = user.is_public;
              const userType = user.user_type;
              const userId = user.id;
              // Determine profile URL
              const profileUrl =
                !isPublic && userType === "volunteer"
                  ? `/volunteer-private-profile/${userId}`
                  : `/public-profile/${userId}`;
              return (
                <img
                  className={`rounded-full w-[100px] h-[100px] object-cover mobilescreen:w-[50px] mobilescreen:h-[50px] border-2 cursor-pointer ${
                    state === 1 ? "border-primary-5" : "border-primary-10"
                  }`}
                  src={
                    user?.profile_pic ||
                    getDefaultProfileImage(
                      user?.gender_display?.value_en,
                      dummyimg4,
                      dummyimg,
                      dummyimg2
                    )
                  }
                  alt={data?.nickname || data?.user?.full_name}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate(profileUrl);
                  }}
                />
              );
            })()}
            <div className="gap-3 items-center">
              <h3 className="font-bold text-xl">
                {data?.nickname || data?.user?.full_name}
              </h3>
              <p className="text-[#535151] lg:text-base md:text-base mobilescreen:text-sm">
                •{" "}
                {(() => {
                  // Validate created_at date
                  const createdAt = data?.created_at;
                  if (!createdAt || !moment(createdAt).isValid()) {
                    console.warn("Invalid or missing created_at date");
                    return t("COMMON.LOADING_TIME") || "Invalid date";
                  }

                  // Calculate time differences
                  const now = moment();
                  const created = moment(createdAt);
                  const secondsDiff = now.diff(created, "seconds");
                  const minutesDiff = now.diff(created, "minutes");
                  const hoursDiff = now.diff(created, "hours");
                  const daysDiff = now.diff(created, "days");

                  // Format based on selectedLanguage and time difference
                  if (selectedLanguage === "ar") {
                    if (secondsDiff < 60) {
                      return `منذ ثوانٍ`;
                    } else if (minutesDiff < 60) {
                      return `منذ ${minutesDiff} ${
                        minutesDiff === 1 ? "دقيقة" : "دقائق"
                      }`;
                    } else if (hoursDiff < 24) {
                      return `منذ ${hoursDiff} ${
                        hoursDiff === 1 ? "ساعة" : "ساعات"
                      }`;
                    } else {
                      return `منذ ${daysDiff} ${
                        daysDiff === 1 ? "يوم" : "أيام"
                      }`;
                    }
                  } else {
                    if (secondsDiff < 60) {
                      return `few seconds ago`;
                    } else if (minutesDiff < 60) {
                      return `${minutesDiff} ${
                        minutesDiff === 1 ? "minute" : "minutes"
                      } ago`;
                    } else if (hoursDiff < 24) {
                      return `${hoursDiff} ${
                        hoursDiff === 1 ? "hour" : "hours"
                      } ago`;
                    } else {
                      return `${daysDiff} ${
                        daysDiff === 1 ? "day" : "days"
                      } ago`;
                    }
                  }
                })()}
              </p>
            </div>
          </div>

          <div className="mb-4">
            <h2 className="text-xl font-bold mb-2 flex gap-3 items-center">
              {/* Show only icons if proposing_idea or is_funding_required is true */}
              {data?.proposing_idea || data?.is_funding_required ? (
                <div
                  style={{
                    width:
                      data?.proposing_idea && data?.is_funding_required
                        ? 72
                        : 60,
                    height: 36,
                    borderRadius: 20,
                    border: "1px solid #FC9555",
                    background: "#FAEADD",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {data?.proposing_idea && (
                    <img
                      src={idiaicn}
                      style={{ width: 12, height: 19.25 }}
                      alt="Idea"
                    />
                  )}
                  {data?.is_funding_required && (
                    <img
                      src={handicn}
                      style={{ width: 27, height: 27 }}
                      alt="Funding"
                    />
                  )}
                </div>
              ) : // Show title only if both conditions are false
              // <>{selectedLanguage === "ar" ? data?.title_ar : data?.title_en}</>
              null}
            </h2>

            <p className="line-clamp-6 text-[#535151] text-lg">
              {renderTextWithHashtags(
                selectedLanguage === "ar"
                  ? data?.idea_text_ar
                  : data?.idea_text_en,
                handleTagClick
              )}
            </p>
          </div>

          <div className="flex gap-4 smallscreen:gap-2 items-center">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePostLike(localPostData?.id);
              }}
              disabled={likeLoading}
              className={`flex items-center gap-[9px] text-gray-600  border  rounded-3xl 2xl:px-5 px-3 xsmall:px-3 h-[36px] text-center justify-center ${
                state === 1
                  ? "border-primary-5 bg-[#170A510F]/5"
                  : "border-[#FC9555] bg-[#FFB48533]"
              }`}
            >
              {localPostData?.is_liked ? (
                state === 1 ? (
                  <img src={purplethumb} alt="Purple Thumb" />
                ) : (
                  <img src={orangethumb} alt="Orange Thumb" />
                )
              ) : state === 1 ? (
                <img src={purplethumb} alt="Purple Thumb" />
              ) : (
                <img src={orangethumb} alt="Orange Thumb" />
              )}
              <span
                className={` text-sm font-normal   ${
                  state === 1 ? "text-primary-5" : "text-[#FC9555]"
                }`}
              >
                {localPostData?.likes_count}
              </span>
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!authToken) {
                  toast.info(t("COMMON.LOGIN_TO_REPLY"));
                  return;
                }
                setOpenReplyForm(true);
              }}
              className={`flex items-center gap-[9px] text-gray-600  border  rounded-3xl 2xl:px-5 px-3 xsmall:px-3 h-[36px] text-center justify-center 
                ${
                  state === 1
                    ? "border-primary-5 bg-[#170A510F]/5"
                    : "border-[#FC9555] bg-[#FFB48533]"
                }`}
            >
              {state === 1 ? <img src={message} /> : <img src={org_message} />}

              <span
                className={` text-sm font-normal   ${
                  state === 1 ? "text-primary-5" : "text-[#FC9555]"
                }`}
              >
                {data?.replies_count}
              </span>
            </button>
            {data?.proposing_idea && (
              <h3
                className={`flex gap-3 smallscreen:gap-[4px] smallscreen:text-xs cursor-pointer  text-sm font-bold items-center ${
                  state === 1 ? "text-primary-5" : "text-[#FC9555]"
                } `}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!authToken) {
                    toast.info(t("COMMON.LOGIN_TO_CONTACT"));
                    return;
                  }
                  setOpen(true);
                }}
              >
                {state === 1 ? (
                  <img src={conatcusicn} alt="" />
                ) : (
                  <img src={org_conatcusicn} alt="" />
                )}

                {t("COMMON.CONTACT_US")}
              </h3>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}

export default InnerPost;
