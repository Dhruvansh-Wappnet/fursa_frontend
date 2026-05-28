import React, { useEffect, useRef, useState } from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BsThreeDots } from "react-icons/bs";
import { MdEdit, MdDelete } from "react-icons/md";
import { useTranslation } from "react-i18next";
import { PostData } from "./InnerPost";
import { useLanguage } from "../../context/LanguageContext";
import { getDefaultProfileImage } from "../../helpers/HelperFunctions";
import dummyimg from "../../assets/profile/female_profile.svg";
import dummyimg2 from "../../assets/profile/org_profile.svg";
import dummyimg4 from "../../assets/profile/male_profile.svg";
import { Link, useNavigate } from "react-router-dom";
import { Modal } from "../../components/Modal";
import { Button } from "../../components/Inputs/Button";
import CreatePostModal from "./Modal/CreatePostModal";
import { toast } from "sonner";
import { useDeleteCommunityPostMutation } from "../../services/authService";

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

interface CommunityCardProps {
  posts: PostData["data"][];
  onNavigationVisibilityChange?: (isVisible: boolean) => void;
  refetch: () => void;
}

const responsive = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 1200 }, items: 2 },
  desktop: { breakpoint: { max: 1200, min: 800 }, items: 2 },
  tablet: { breakpoint: { max: 800, min: 464 }, items: 1 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
};

const CommunityCard: React.FC<CommunityCardProps> = ({
  posts,
  onNavigationVisibilityChange,
  refetch,
}) => {
  const { selectedLanguage } = useLanguage();
  const { t } = useTranslation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [maxVisibleItems, setMaxVisibleItems] = useState(2);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [openConfirmModal, setOpenConfirmModal] = useState(false);
  const [openDeleteConfirmModal, setOpenDeleteConfirmModal] = useState(false); // New state for delete confirmation
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isPostSubmitting, setIsPostSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  const validateFormRef = useRef<(() => Promise<boolean>) | null>(null);
  const carouselRef = useRef<Carousel>(null);
  const [deletePost, { isLoading: deleteLoading }] =
    useDeleteCommunityPostMutation(); // Initialize delete mutation

  useEffect(() => {
    setTotalItems(posts?.length || 0);
    const updateMaxVisibleItems = () => {
      if (window.innerWidth >= 1200) {
        setMaxVisibleItems(responsive.superLargeDesktop.items);
      } else if (window.innerWidth >= 800) {
        setMaxVisibleItems(responsive.desktop.items);
      } else {
        setMaxVisibleItems(responsive.tablet.items);
      }
    };
    updateMaxVisibleItems();
    window.addEventListener("resize", updateMaxVisibleItems);
    return () => window.removeEventListener("resize", updateMaxVisibleItems);
  }, [posts]);

  useEffect(() => {
    const isNavigationVisible = (posts?.length || 0) > maxVisibleItems;
    onNavigationVisibilityChange?.(isNavigationVisible);
  }, [posts?.length, maxVisibleItems, onNavigationVisibilityChange]);

  const goToPrevious = () => {
    if (carouselRef.current && currentSlide > 0) {
      carouselRef.current.previous(1);
      setCurrentSlide((prev) => Math.max(prev - 1, 0));
    }
  };

  const goToNext = () => {
    const maxSlideIndex = Math.max(0, totalItems - maxVisibleItems);
    if (carouselRef.current && currentSlide < maxSlideIndex) {
      carouselRef.current.next(1);
      setCurrentSlide((prev) => Math.min(prev + 1, maxSlideIndex));
    }
  };

  const handleEdit = (postId: string) => {
    setSelectedPostId(postId);
    setOpenEditModal(true);
  };

  const handleDelete = (postId: string) => {
    setSelectedPostId(postId);
    setOpenDeleteConfirmModal(true); // Open delete confirmation modal
  };

  const handleConfirmDelete = async () => {
    if (!selectedPostId) return;
    try {
      await deletePost(selectedPostId).unwrap();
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

    if (!selectedPostId) {
      if (formRef.current) {
        formRef.current.requestSubmit();
      }
      return;
    }

    if (!validateFormRef.current) {
      console.warn("CommunityCard: validateFormRef is not set");
      return;
    }

    try {
      const isValid = await validateFormRef.current();
      if (isValid) {
        setOpenConfirmModal(true);
      }
    } catch (error) {
      console.error("CommunityCard: Error during form validation:", error);
    }
  };

  const handleConfirmUpdate = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
    setOpenConfirmModal(false);
  };

  const hasNoPosts = (posts?.length || 0) === 0;

  return (
    <div>
      {/* Create/Edit Post Modal */}
      <Modal
        open={openEditModal}
        onClose={() => {
          setOpenEditModal(false);
          setSelectedPostId(null);
        }}
        title={
          selectedPostId ? t("COMMON.UPDATE_POST") : t("COMMON.CREATE_POST")
        }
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
              onClick={() => {
                setOpenEditModal(false);
                setSelectedPostId(null);
              }}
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
            setOpenEditModal(false);
            setSelectedPostId(null);
            refetch?.();
          }}
          refetch={refetch}
          id={selectedPostId ?? ""}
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
        onClose={() => {
          setOpenDeleteConfirmModal(false);
          setSelectedPostId(null);
        }}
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
              onClick={() => {
                setOpenDeleteConfirmModal(false);
                setSelectedPostId(null);
              }}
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

      {hasNoPosts ? (
        <div className="text-center py-8 text-white text-lg font-medium">
          {t("COMMON.NO_POSTS_AVAILABLE")}
        </div>
      ) : (
        <>
          <Carousel
            rtl={selectedLanguage === "en" ? false : true}
            ref={carouselRef}
            responsive={responsive}
            infinite
            autoPlay={false}
            showDots={true}
            arrows={false}
            keyBoardControl
            customTransition="transform 500ms ease-in-out"
            containerClass="carousel-container mobilescreen:pb-10 m-[5px] mobilescreen:m-1"
            itemClass=""
          >
            {posts.map((post) => (
              <PostCard
                key={post?.id}
                post={post}
                onEdit={handleEdit}
                onDelete={handleDelete} // Pass the new handleDelete
              />
            ))}
          </Carousel>
          {posts?.length > maxVisibleItems && (
            <div className="flex justify-center mobilescreen:hidden">
              <button
                onClick={selectedLanguage === "ar" ? goToNext : goToPrevious}
                disabled={
                  selectedLanguage === "ar"
                    ? currentSlide >= totalItems - maxVisibleItems
                    : currentSlide === 0
                }
                className="bg-white text-primary-5 p-3 rounded-full shadow-lg hover:bg-secondary-103 transition absolute top-[50%] left-[-60px] 2xl:left-[-75px] xl:left-[-50px] laptop:left-[-75px] lg:left-[-45px] md:left-[-40px] mobilescreen:top-auto mobilescreen:left-auto mobilescreen:relative disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                onClick={selectedLanguage === "ar" ? goToPrevious : goToNext}
                disabled={
                  selectedLanguage === "ar"
                    ? currentSlide === 0
                    : currentSlide >= totalItems - maxVisibleItems
                }
                className="bg-white text-primary-5 p-3 rounded-full shadow-lg hover:bg-secondary-103 transition absolute top-[50%] right-[-50px] 2xl:right-[-75px] xl:right-[-50px] laptop:right-[-75px] lg:right-[-45px] md:right-[-40px] mobilescreen:top-auto mobilescreen:right-auto mobilescreen:relative disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight size={24} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CommunityCard;

interface PostCardProps {
  post: PostData["data"];
  onEdit: (postId: string) => void;
  onDelete?: (postId: string) => void; // Now used to trigger the modal
}

export function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDropdown(false);
    onEdit(post?.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowDropdown(false);
    onDelete?.(post?.id); // Trigger the modal in CommunityCard
  };

  // Handle tag click
  const handleTagClick = (tag: string) => {
    // Navigate to the Community-List page with the tag as a query parameter
    navigate(`/Community-List?tag=${tag}`);
  };

  return (
    <div className="mx-4 mobilescreen:mx-[13px]">
      <Link to={`community-detail/${post?.id}`}>
        <div className="bg-white p-6 rounded-xl contributionboxshadow h-[100%] relative min-h-[267px] max-h-[267px]">
          <div
            className={`absolute top-4 ${
              selectedLanguage === "ar" ? "left-4" : "right-4"
            }`}
            ref={dropdownRef}
            onClick={(e) => e.stopPropagation()}
          >
            {post?.is_creator && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowDropdown(!showDropdown);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
                >
                  <BsThreeDots className="text-primary-5 text-lg" />
                </button>
              )}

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

          <div className="flex items-center mb-3 gap-4">
            <img
              src={
                post?.user?.profile_pic ||
                getDefaultProfileImage(
                  post?.user?.gender_display?.value_en,
                  dummyimg4,
                  dummyimg,
                  dummyimg2
                )
              }
              alt={post?.nickname || post?.user?.full_name}
              className="w-24 h-24 rounded-full object-cover border-2 border-primary-5"
            />
            <div>
              <h3 className="lg:text-xl mobilescreen:text-lg font-bold text-secondary-100">
                {post?.nickname || post?.user?.full_name}
              </h3>
              {/* <p className="text-secondary-100 lg:text-lg mobilescreen:text-sm">
                {selectedLanguage === "ar" ? post?.title_ar : post?.title_en}
              </p> */}
            </div>
          </div>
          <div className="line-clamp-2 md:line-clamp-3 text-secondary-100 lg:text-lg mobilescreen:text-base mobilescreen:leading-[30px]">
            {renderTextWithHashtags(
              selectedLanguage === "ar"
                ? post?.idea_text_ar
                : post?.idea_text_en,
              handleTagClick
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
