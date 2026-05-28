import { useEffect, useRef, useState } from "react";
import idiaicn from "../../assets/community/idia.svg";
import message from "../../assets/community/message.svg";
import handicn from "../../assets/community/handsake.svg";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Inputs/Button";
import ReplyForm from "./Modal/ReplyForm";
import UserReply from "./UserReply";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/LanguageContext";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../../store/store";
import { PostData } from "./InnerPost";
import {
  useDeleteCommunityPostMutation,
  useGetCommunityPostByIdQuery,
  useLikeCommunityPostMutation,
} from "../../services/authService";
import Loader from "../../components/UI/Loader";
import moment from "moment";
import purplethumb from "../../assets/community/purplethumb.svg";
import { toast } from "sonner";
import { getDefaultProfileImage } from "../../helpers/HelperFunctions";
import dummyimg from "../../assets/profile/female_profile.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import dummyimg4 from "../../assets/profile/male_profile.svg";
import { BsThreeDots } from "react-icons/bs";
import { MdDelete, MdEdit } from "react-icons/md";
import CreatePostModal from "./Modal/CreatePostModal";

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

function CommunityDetailPage() {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { selectedLanguage } = useLanguage();
  const { id } = useParams();
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [likePost, { isLoading: likeLoading }] = useLikeCommunityPostMutation();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReplyCreated, setIsReplyCreated] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [opencreatepost, setcreatepost] = useState(false);
  const [openDeleteConfirmModal, setOpenDeleteConfirmModal] = useState(false);
  const [isPostSubmitting, setIsPostSubmitting] = useState(false);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [localPostData, setLocalPostData] = useState<PostData["data"] | null>(null);
  const [deletePost, { isLoading: deleteLoading }] =
    useDeleteCommunityPostMutation(); // Hook for deleting post
  const validateFormRef = useRef<(() => Promise<boolean>) | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handlePostLike = async (postId: string) => {
    if (!authToken) {
      toast.info(t("COMMON.LOGIN_TO_LIKE_POST"));
      return;
    }
    
    // Optimistic update - immediately update local state
    const previousData = localPostData;
    setLocalPostData((prev) => prev ? ({
      ...prev,
      is_liked: !prev.is_liked,
      likes_count: prev.is_liked ? prev.likes_count - 1 : prev.likes_count + 1,
    }) : prev);
    
    try {
      const payload = {
        post_id: postId,
      };
      await likePost(payload).unwrap();
      // Optionally refetch in background to sync with server
      refetch();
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

  const {
    data: apiResponse,
    isLoading,
    refetch,
  } = useGetCommunityPostByIdQuery(
    { id: id ?? "", passToken: !!authToken }, // Pass id and passToken as an object
    { skip: !id } // Optional: Skip the query if id is falsy
  ) as {
    data: { data: PostData["data"] | PostData["data"][] };
    isLoading: boolean;
    refetch: () => void;
  };
  const postData = Array.isArray(apiResponse?.data)
    ? apiResponse?.data[0]
    : apiResponse?.data;
  
  useEffect(() => {
    if (postData) {
      setLocalPostData(postData);
    }
  }, [postData]);
  
  useEffect(() => {
    refetch();
  }, [authToken]);

  if (!id || (!postData && !isLoading)) {
    navigate("/");
    throw new Error("postId is undefined");
  }

  const handleImageClick = (imageUrl: string) => {
    // Open the image in a new tab/window
    window.open(imageUrl, "_blank");
  };

  // Handle tag click
  const handleTagClick = (tag: string) => {
    // Navigate to the Community-List page with the tag as a query parameter
    navigate(`/Community-List?tag=${tag}`);
  };

  const handleConfirmDelete = async () => {
    try {
      await deletePost(postData?.id).unwrap();
      toast.success(t("COMMON.TOAST.POST_DELETED_SUCCESSFULLY"));
      setOpenDeleteConfirmModal(false);
      refetch?.(); // Refresh the post list
      navigate("/community"); // Redirect to community page after deletion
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
    if (postData?.id) {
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

  if (isLoading) {
    return <Loader />; // Show loading message
  }

  return (
    <>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t("COMMON.REPLY_FORM")}
        size="md"
        footer={
          <div className="flex xs:flex-col justify-center w-full gap-5">
            <Button
              variant="primary"
              size="medium"
              className="xs:!w-full"
              onClick={() => {
                // Trigger form submission manually if needed, or rely on modal's onSubmit
                const form = document.querySelector("form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              disabled={isSubmitting}
            >
              {t("COMMON.SUBMIT")}
            </Button>
          </div>
        }
      >
        <ReplyForm
          postId={postData?.id}
          onLoadingChange={(loading) => setIsSubmitting(loading)}
          afterReplyCreation={() => {
            setOpen(false);
            setIsReplyCreated((prev) => !prev); // Toggle to trigger re-render
            refetch(); // Update post data including reply count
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
          id={postData?.id}
          formRef={formRef}
          validateFormRef={validateFormRef}
          key={opencreatepost ? "open" : "closed"} // Add key prop to force re-render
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

      <div className="mobilescreen:pb-[40px] pb-[40px] 2xl:py-[70px] laptopmain:py-[50px] laptop:py-[40px] lg:py-[40px] py-[40px] border-t border-[#000]">
        <div className="2xl:px-5 px-3 mobilescreen:px-[13px]  2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%]  md:w-[85%]  w-[90%] mx-auto relative">
          {/* Three Dots Menu */}
          <div
            className={`absolute top-4 ${
              selectedLanguage === "ar" ? "left-4" : "right-4"
            }`}
            ref={dropdownRef}
          >
            {postData?.is_creator && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowDropdown(!showDropdown);
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
              >
                <BsThreeDots className="text-primary-5 text-lg h-[30px] w-[30px]" />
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
            {/* Profile Pic Clickable - logic from InnerPost */}
            {(() => {
              const user = postData?.user;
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
                  className="rounded-full w-[84px] h-[84px] object-cover mobilescreen:w-[50px] mobilescreen:h-[50px] border-2 border-primary-5 cursor-pointer"
                  src={
                    user?.profile_pic ||
                    getDefaultProfileImage(
                      user?.gender_display?.value_en,
                      dummyimg4,
                      dummyimg,
                      dummyimg2
                    )
                  }
                  alt={postData?.nickname || postData?.user?.full_name}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    navigate(profileUrl);
                  }}
                />
              );
            })()}
            <div className="gap-3 items-center">
              <h3 className="font-bold text-xl xs:text-base ">
                {postData?.nickname || postData?.user?.full_name}
              </h3>
              <p className="text-[#535151] text-lg xs:text-xs flex gap-1">
                •{" "}
                {(() => {
                  // Validate created_at date
                  const createdAt = postData?.created_at;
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
            <h2 className="text-xl xs:text-base font-bold mb-2 flex gap-3">
              {postData?.proposing_idea || postData?.is_funding_required ? (
                <div
                  style={{
                    width:
                      postData?.proposing_idea && postData?.is_funding_required
                        ? 72
                        : 60,
                    height: 36,
                    borderRadius: 20,
                    border: "1px solid #29246D",
                    background: "rgba(23, 10, 81, 0.05)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  {postData?.proposing_idea && (
                    <img
                      src={idiaicn}
                      style={{ width: 12, height: 19.25 }}
                      alt="Idea"
                    />
                  )}
                  {postData?.is_funding_required && (
                    <img
                      src={handicn}
                      style={{ width: 27, height: 27 }}
                      alt="Funding"
                    />
                  )}
                </div>
              ) : null}
            </h2>
            <p className="text-[#535151] text-lg">
              {renderTextWithHashtags(
                selectedLanguage == "ar"
                  ? postData?.idea_text_ar
                  : postData?.idea_text_en,
                handleTagClick
              )}
            </p>
            {postData?.post_images?.length > 0 && (
              <div
                className="flex pt-8 pb-4 overflow-x-auto space-x-4"
                id="style-1"
              >
                {postData.post_images.map((imageObj, index) => (
                  <img
                    key={index}
                    className="w-[300px] h-[200px] object-cover flex-shrink-0 snap-center cursor-pointer hover:opacity-90 transition-opacity duration-200"
                    src={imageObj?.image}
                    onClick={() => handleImageClick(imageObj.image)}
                    title={t("COMMON.CLICK_TO_VIEW")}
                    alt={`Post image ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-4 items-center pb-8 border-b border-[#00000033]/20">
            <button
              disabled={likeLoading}
              onClick={() => handlePostLike(String(localPostData?.id || postData?.id))}
              className="flex items-center gap-[9px] text-gray-600 border border-primary-5 bg-[#170A510F]/5 rounded-3xl 2xl:px-5 px-3 xsmall:px-3 h-[36px] text-center justify-center"
            >
              <img src={purplethumb} alt="Like" className="w-5 h-5" />
              <span className="text-sm text-primary-5">
                {localPostData?.likes_count ?? postData?.likes_count}
              </span>
            </button>
            <button
              onClick={() => {
                if (!authToken) {
                  toast.info(t("COMMON.LOGIN_TO_REPLY"));
                  return;
                }
                setOpen(true);
              }}
              className="flex items-center gap-[9px] text-gray-600 border border-primary-5 bg-[#170A510F]/5 rounded-3xl 2xl:px-5 px-3 xsmall:px-3 h-[36px] text-center justify-center"
            >
              <img src={message} alt="Reply" />
              <span className="text-sm text-primary-5">
                {postData?.replies_count || 0}
              </span>
            </button>
          </div>
{/* pt-8 pb-12 */}
          <div className="pb-12">
            <UserReply 
              postId={postData?.id} 
              isReplyCreated={isReplyCreated}
              onReplyDeleted={refetch}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default CommunityDetailPage;
