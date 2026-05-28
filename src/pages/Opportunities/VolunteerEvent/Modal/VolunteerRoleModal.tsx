import { FiEdit } from "react-icons/fi";
import Table from "../../../../components/Table";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import {
  useGetRolesOfOppurtunityQuery,
  useGetOpportunityByIdQuery,
} from "../../../../services/authService";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../store/store";
import { useLanguage } from "../../../../context/LanguageContext";
import { useState, useEffect, useCallback } from "react";
import { Modal } from "../../../../components/Modal";
import CreateVolunteerRoleModal from "./CreateVolunteerRoleModal";
import DeleteVolunteerRoleModal from "./DeleteVolunteerRoleModal";
import ParticipantsMismatchModal from "./ParticipantsMismatchModal";
import { Button } from "../../../../components/Inputs/Button";
import Loader from "../../../../components/UI/Loader";
import { useBlocker } from "react-router-dom";
import { toast } from "sonner";
import { openRoleModal } from "../../../../store/roleModalSlice";

interface VolunteerRoleModalProps {
  opportunityId: string;
  dropdwonRefetch?: () => void;
  setMismatchChecker: (utils: {
    checkParticipantsMismatch: () => boolean;
  }) => void;
  showMismatchModal: boolean;
  setShowMismatchModal: React.Dispatch<React.SetStateAction<boolean>>;
  onclose: () => void;
}
// Pop-up modal
function VolunteerRoleModal({
  opportunityId,
  dropdwonRefetch,
  setMismatchChecker,
  showMismatchModal,
  setShowMismatchModal,
  onclose,
}: VolunteerRoleModalProps) {
  const { user } = useSelector((state: RootState) => state.auth);

  // Try to use the useLanguage hook, but fall back to Redux if it fails
  let languageData;
  try {
    languageData = useLanguage();
  } catch (error) {
    languageData = null;
  }

  // Use Redux as a fallback
  const reduxSelectedLanguage = useSelector(
    (state: RootState) => state.auth.preferences.language
  );

  const selectedLanguage = languageData?.selectedLanguage || reduxSelectedLanguage || "en";

  const authToken = user?.auth_token;
  const { t } = useTranslation();
  const dispatch = useDispatch()
  const [openForm, setOpenForm] = useState(false);
  const [editRoleId, setEditRoleId] = useState<string | null>(null);
  const [deleteRoleId, setDeleteRoleId] = useState<string | null>(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [shouldBlockNavigation, setShouldBlockNavigation] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // Track window width for responsive icon sizes
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const {
    data: roles,
    isLoading: rolesLoading,
    refetch,
  } = useGetRolesOfOppurtunityQuery(
    { opportunity_id: opportunityId },
    { skip: !authToken, refetchOnMountOrArgChange: true }
  );

  const { data: opportunityData, isLoading: opportunityLoading } =
    useGetOpportunityByIdQuery(
      { id: opportunityId },
      { skip: !opportunityId, refetchOnMountOrArgChange: true }
    );

  // Calculate total participants from roles
  const totalRoleParticipants =
    roles?.data?.reduce(
      (sum: number, role: any) =>
        sum + (Number(role.total_participants_needed) || 0),
      0
    ) || 0;

  // Opportunity participants
  const opportunityParticipants =
    Number(opportunityData?.data?.participants_needed) || 0;
  const hasValidParticipants =
    opportunityParticipants === totalRoleParticipants;

  const participantsStillNeeded = Math.max(
    opportunityParticipants - totalRoleParticipants,
    0
  );

  const stopNavigationBlock = async () => {
    setShouldBlockNavigation(false);
  };

  // Shared validation function
  const shouldPreventAction = useCallback(() => {
    if (!shouldBlockNavigation || !roles?.data || roles?.data?.length === 0) return false;
    const hasInvalidState = !hasValidParticipants && roles?.data?.length > 0;
    return hasInvalidState;
  }, [shouldBlockNavigation, roles?.data, hasValidParticipants]);

  // Handle beforeunload event to prevent browser dialog and show custom modal
  const handleBeforeUnload = useCallback(() => {
    if (shouldPreventAction()) {
      // Prevent the default browser dialog
      dispatch(openRoleModal())
      // Immediately show custom modal


      return '';
    }
  }, [shouldPreventAction, setShowMismatchModal]);

  // Set up beforeunload event listener
  useEffect(() => {
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [handleBeforeUnload]);

  // Provide mismatch checker to parent (VolunteerList)
  useEffect(() => {
    if (setMismatchChecker) {
      setMismatchChecker({
        checkParticipantsMismatch: () => shouldPreventAction(),
      });
    }
  }, [
    hasValidParticipants,
    roles?.data?.length,
    opportunityParticipants,
    totalRoleParticipants,
  ]);

  // Handle navigation blocking without browser dialogs
  useBlocker(({ currentLocation, nextLocation }) => {
    if (roles?.data?.length == 0) return false;
    if (
      currentLocation.pathname !== nextLocation.pathname &&
      !hasValidParticipants
    ) {
      setShowMismatchModal?.(true);
      return true; // This only blocks React Router navigation, not browser actions
    }
    return false;
  });

  // Component unmount handler - removed as we're handling it with beforeunload
  useEffect(() => {
    return () => {
      // Only handle unmount logic that doesn't involve blocking navigation
      // The beforeunload handler will take care of showing the modal
    };
  }, []);

  // Handle save button click
  const handleSaveClick = () => {
    // Show success toast message when all roles are created
    toast.success(t("COMMON.TOAST.ROLES_CREATED_SUCCESSFULLY"));
    // Close the modal
    onclose();
  };

  const columns = [
    {
      label: t("COMMON.ROLE"),
      key: selectedLanguage === "ar" ? "role_name_ar" : "role_name_en",
    },
    {
      label: t("COMMON.INSTRUCTION"),
      key: selectedLanguage === "ar" ? "instructions_ar" : "instructions_en",
    },
    { label: t("COMMON.NEEDED"), key: "total_participants_needed" },
    { label: t("COMMON.ACTION"), key: "Action" },
  ];

  if (rolesLoading || opportunityLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="text-center mb-4">
        {rolesLoading || opportunityLoading ? (
          <span>{t("COMMON.LOADING")}</span>
        ) : participantsStillNeeded > 0 ? (
          <p className="text-primary-5 font-semibold">
            {t("COMMON.PARTICIPANTS_STILL_NEEDED", {
              count: participantsStillNeeded,
            })}
          </p>
        ) : (
          <p className="text-green-500 font-semibold">
            {t("COMMON.ALL_ROLES_FILLED")}
          </p>
        )}
      </div>
      <div className="pb-8">
        <Table
          columns={columns}
          data={roles?.data ?? []}
          renderCell={(column, rowData) => {
            if (column.key === "Action") {
              return (
                <div className="flex items-center gap-4 mobilescreen:gap-2">
                  <button
                    className="text-primary-5 cursor-pointer"
                    onClick={() => {
                      setEditRoleId(rowData.id);
                      setOpenForm(true);
                    }}
                  >
                    <FiEdit size={windowWidth <= 767 ? 18 : 24} />
                  </button>
                  <button
                    className="text-primary-5 cursor-pointer"
                    onClick={() => {
                      setDeleteRoleId(rowData.id);
                      setOpenDeleteModal(true);
                    }}
                  >
                    <RiDeleteBin5Fill size={windowWidth <= 767 ? 18 : 24} />
                  </button>
                </div>
              );
            }
            return (
              <span
                className={
                  column.key === "total_participants_needed"
                    ? `${selectedLanguage === "ar" ? "mr-[7px] text-right" : "ml-[13px] text-left"} text-primary-4 h-[27px] w-[50px] rounded-xl border border-primary-5/10 bg-primary-5/10 flex items-center justify-center text-center text-[13px] overflow-hidden text-ellipsis whitespace-nowrap`
                    : "block"
                }
              >
                {rowData[column.key as keyof typeof rowData] ?? "-"}
              </span>
            );
          }}
        />
      </div>

      <div className="flex xss:flex-col justify-center w-full gap-5">
        <Button
          variant="primary"
          size="medium"
          className={`xss:!w-full ${hasValidParticipants ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={() => {
            if (!hasValidParticipants) {
              setOpenForm(true);
              setEditRoleId("");
            }
          }}
          disabled={hasValidParticipants}
        >
          {t("COMMON.ADD.ROLE")}
        </Button>
        <Button
          variant="primary"
          size="medium"
          className={`xss:!w-full ${!hasValidParticipants ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={hasValidParticipants ? handleSaveClick : undefined}
          disabled={!hasValidParticipants}
        >
          {t("COMMON.SAVE")}
        </Button>
      </div>

      <Modal
        open={openForm}
        onClose={() => setOpenForm(false)}
        title={t(editRoleId ? "COMMON.EDIT.ROLE" : "COMMON.ADD.ROLE")}
        size="md"
      >
        <CreateVolunteerRoleModal
          setOpenForm={() => setOpenForm(false)}
          oppurtunityId={opportunityId}
          refetch={refetch}
          roleId={editRoleId ?? ""}
          dropdownRefetch={dropdwonRefetch}
          participantsStillNeeded={participantsStillNeeded}
        />
      </Modal>

      <Modal
        size="small"
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        title={t("COMMON.DELETE_CONFIRMATION_ROLE")}
      >
        <DeleteVolunteerRoleModal
          setOpenForm={() => setOpenDeleteModal(false)}
          refetch={refetch}
          roleId={deleteRoleId ?? ""}
          dropdownRefetch={dropdwonRefetch}
          // roleName={roles?.data?.find((role: any) => role.id === deleteRoleId)}
        />
      </Modal>

      <Modal
        size="small"
        open={showMismatchModal}
        onClose={() => {
          setShowMismatchModal?.(false);
          return false;
        }}
        title={t("COMMON.PARTICIPANTS_MISMATCH")}
      >
        <ParticipantsMismatchModal
          onClose={() => {
            setShowMismatchModal?.(false);
          }}
          id={Number(opportunityId)}
          roleModalClose={onclose}
          refetch={refetch}
          stopNavigationBlock={stopNavigationBlock}
        />
      </Modal>
    </>
  );
}

export default VolunteerRoleModal;