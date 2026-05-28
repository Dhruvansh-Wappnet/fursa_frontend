import { useEffect, useState } from "react";
import React from "react";
// import { HiBellAlert } from "react-icons/hi2";
// import { FaCheck } from "react-icons/fa";
import { TfiEye } from "react-icons/tfi";
import { HiEye } from "react-icons/hi";
import { RxCross1 } from "react-icons/rx";
import Title from "../../components/Title";
import { useTranslation } from "react-i18next";
import {
  useMarkNotificationsReadMutation,
  useDeleteNotificationsMutation,
} from "../../services/authService";
import { NotificationData } from "../../lib/Types/authTypes";
import { toast } from "sonner";
import { useLanguage } from "../../context/LanguageContext";
import { Modal } from "../../components/Modal";
import Loader from "../../components/UI/Loader";
import notificationicn from "../../assets/notification/notificationicn.svg";
import notificationtrueicn from "../../assets/notification/notificationtrue.svg";
import { useNotification } from "../../context/NotificationContext";
type NotificationType = "message" | "registration" | "reminder";

interface Notification {
  id: string;
  type: NotificationType;
  message_en: string;
  message_ar: string;
  title_en: string;
  title_ar: string;
  date: string;
  read: boolean;
}

export default function Index() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { selectedLanguage } = useLanguage();
  const [selectedNotification, setSelectedNotification] =
    useState<Notification | null>(null);

  // Use the notification context with the new functions
  const {
    notifications: apiNotifications,
    refetchNotifications,
    updateNotificationReadStatus,
    removeNotification,
  } = useNotification();

  const [markNotificationsRead] = useMarkNotificationsReadMutation();
  const [deleteNotifications] = useDeleteNotificationsMutation();

  // Loading state
  const isLoading = !apiNotifications;
  const error = false; // We'll handle errors differently with the context

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const notifications: Notification[] = React.useMemo(() => {
    if (!Array.isArray(apiNotifications)) {
      return [];
    }

    return apiNotifications.map((item: NotificationData) => {
      let type: NotificationType = "message";
      const messageEnLower = item.message_en?.toLowerCase() || "";
      if (messageEnLower.includes("registered")) {
        type = "registration";
      } else if (messageEnLower.includes("reminder")) {
        type = "reminder";
      }

      return {
        id: item.id.toString(),
        type,
        message_en: item.message_en || "",
        message_ar: item.message_ar || "",
        title_en: item.title_en || "",
        title_ar: item.title_ar || "",
        date: formatDate(item.created_at),
        read: item.is_read,
      };
    });
  }, [apiNotifications]);

  const [displayNotifications, setDisplayNotifications] =
    React.useState<Notification[]>(notifications);

  React.useEffect(() => {
    setDisplayNotifications(notifications);
  }, [notifications]);

  const openNotificationModal = (notification: Notification) => {
    setSelectedNotification(notification);
    setOpen(true);
  };

  const markAsRead = async (id: string, currentReadStatus: boolean) => {
    try {
      const newReadStatus = !currentReadStatus;
      await markNotificationsRead({
        notification_ids: [parseInt(id)],
        is_read: newReadStatus,
      }).unwrap();

      // Update local display state
      setDisplayNotifications(
        displayNotifications.map((notification) =>
          notification.id === id
            ? { ...notification, read: newReadStatus }
            : notification
        )
      );

      // Update notification context for immediate UI updates
      updateNotificationReadStatus(parseInt(id), newReadStatus);

      // Still refetch for consistency
      refetchNotifications();

      toast.success(
        t(
          newReadStatus
            ? "COMMON.TOAST.NOTIFICATION_MARKED_SUCCESS"
            : "COMMON.TOAST.NOTIFICATION_MARKED_UNREAD_SUCCESS"
        )
      );
    } catch (err) {
      console.error("Failed to update notification read status:", err);
      toast.error(t("COMMON.TOAST.NOTIFICATION_MARK_FAILED"));
    }
  };

  const removeNotificationHandler = async (id: string) => {
    try {
      await deleteNotifications({
        notification_ids: [parseInt(id)],
      }).unwrap();

      // Update local display state
      setDisplayNotifications(
        displayNotifications.filter((notification) => notification.id !== id)
      );

      // Update notification context for immediate UI updates
      removeNotification(parseInt(id));

      // Still refetch for consistency
      refetchNotifications();

      toast.success(t("COMMON.TOAST.NOTIFICATION_DELETE_SUCCESS"));
    } catch (err) {
      console.error("Failed to delete notification:", err);
      toast.error(t("COMMON.TOAST.NOTIFICATION_DELETE_FAILED"));
    }
  };

  const getNotificationIcon = (read: boolean) => {
    if (read) {
      return <img src={notificationtrueicn}></img>;
    }
    return <img src={notificationicn}></img>;
  };

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return <div>Error fetching notifications</div>;
  }

  return (
    <div className="w-full min-h-screen bg-white">
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setSelectedNotification(null);
        }}
        title={t("COMMON.NOTIFICATION_DETAIL")}
        size="md"
      >
        {selectedNotification && (
          <>
            <h2 className="flex text-primary-5 text-lg font-bold pb-1">
              {selectedLanguage === "ar"
                ? selectedNotification.title_ar
                : selectedNotification.title_en}
            </h2>
            <p className="whitespace-pre-line">
              {(selectedLanguage === "ar"
                ? selectedNotification.message_ar
                : selectedNotification.message_en
              ).replace(/<br>/g, "\n")}
            </p>
          </>
        )}
      </Modal>

      <div className="2xl:px-5 px-3 mobilescreen:px-[13px] 2xl:w-[75%] laptopmain:w-[83%] laptop:w-[78%] laptopitm:w-[85%] lg:w-[90%] md:w-[85%] w-[90%] 2xl:py-[70px] laptopmain:py-[50px] py-[40px] mx-auto">
        <h2 className="flex">
          <Title text={t("COMMON.NOTIFICATIONS")} variant="default" />
        </h2>

        <div className="bg-[#e8e8e8]">
          {displayNotifications.length === 0 ? (
            <div className="py-8 2xl:px-5 px-3 text-center text-[#717171]">
              {t("COMMON.NO_NOTIFICATIONS")}
            </div>
          ) : (
            displayNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`relative flex items-center gap-4 py-8 2xl:px-5 px-3 ${notification.read
                  ? "bg-[#E8E8E8] border-b border-[#000]/20"
                  : "bg-white border-b border-[#000]/20"
                  }`}
              >
                <div className="flex-shrink-0">
                  {getNotificationIcon(notification.read)}
                </div>
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => openNotificationModal(notification)}
                >
                  <p className="text-[#222222] font-semibold 2xl:text-lg lg:text-base md:text-base xss:text-sm xss:leading-[18px]">
                    {selectedLanguage === "ar"
                      ? notification.title_ar
                      : notification.title_en}
                  </p>
                  <p className="text-base text-[#717171] mobilescreen:text-xs xss:pt-1">
                    {notification.date}
                  </p>
                </div>
                <div className={`flex flex-shrink-0 items-center gap-2 mobilescreen:absolute ${selectedLanguage === "ar" ? "mobilescreen:left-0" : "mobilescreen:right-0"} mobilescreen:top-0`}>
                  <button
                    onClick={() =>
                      markAsRead(notification.id, notification.read)
                    }
                    className="rounded-full p-1 hover:bg-[#e8e8e8]"
                    aria-label="Mark as read/unread"
                  >
                    {notification.read ? (
                      <TfiEye size={windowWidth <= 767 ? 20 : 24} />
                    ) : (
                      <HiEye size={windowWidth <= 767 ? 20 : 24} />
                    )}
                  </button>
                  <button
                    onClick={() => removeNotificationHandler(notification.id)}
                    className="rounded-full p-1 hover:bg-[#e8e8e8]"
                    aria-label="Dismiss"
                  >
                    <RxCross1 size={windowWidth <= 767 ? 16 : 20} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
