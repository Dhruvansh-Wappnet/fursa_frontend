import { FiEdit } from "react-icons/fi";
import Table from "../../../../components/Table";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import { useGetTeamsQuery } from "../../../../services/authService";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/store";
import { useLanguage } from "../../../../context/LanguageContext";
import { useState, useEffect } from "react";
import { Modal } from "../../../../components/Modal";
import { Button } from "../../../../components/Inputs/Button";
import Loader from "../../../../components/UI/Loader";
import CreateTeam from "./CreateTeam";
import DeleteTeam from "./DeleteTeam";


interface TeamModalProps {
  opportunityId: string;
  dropdownRefetch?: () => void;
}

// Pop-up modal
function TeamModal({ opportunityId, dropdownRefetch }: TeamModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const { user } = useSelector((state: RootState) => state.auth);
  const authToken = user?.auth_token;
  const [openForm, setOpenForm] = useState(false);
  const [editTeamId, setEditTeamId] = useState<string | null>(null);
  const [deleteTeamId, setDeleteTeamId] = useState<string | null>(null);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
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

  const { data: teams, isLoading: teamsLoading, refetch } = useGetTeamsQuery(
    {
      opportunity_id: opportunityId,
    },
    {
      skip: !authToken,
      refetchOnMountOrArgChange: true,
    }
  );

 

  const columns = [
    {
      label: t("COMMON.TEAM"),
      key: selectedLanguage === "ar" ? "team_name_ar" : "team_name_en",
    },
    { label: t("COMMON.ACTION"), key: "Action" },
    
  ];

  
  

  if (teamsLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pb-10">
        <Table
          columns={columns}
          data={teams?.data ?? []}
          renderCell={(column, rowData) => {
            if (column.key === "Action") {
              return (
                <div className="flex items-center gap-4 mobilescreen:gap-2">
                  <button className="text-primary-5 cursor-pointer">
                    <FiEdit
                      size={windowWidth <= 767 ? 18 : 24}
                      onClick={() => {
                        setEditTeamId(rowData.id);
                        setOpenForm(true);
                      }}
                    />
                  </button>
                  <button className="text-primary-5 cursor-pointer">
                    <RiDeleteBin5Fill
                      size={windowWidth <= 767 ? 18 : 24}
                      onClick={() => {
                        setDeleteTeamId(rowData.id);
                        setOpenDeleteModal(true);
                      }}
                    />
                  </button>
                </div>
              );
            }
            return <span>{rowData[column.key] ?? "-"}</span>;
          }}
        />
      </div>
      <div className="flex xss:flex-col justify-center w-full gap-5">
        <Button
          variant="primary"
          size="medium"
          className="xss:!w-full"
          onClick={() => {
            setOpenForm(true);
            setEditTeamId(null);
          }}
        >
          {t("COMMON.CREATE.TEAM")}
        </Button>
      </div>

      <Modal 
        open={openForm} 
        onClose={() => setOpenForm(false)}  
        title={t(editTeamId ? "COMMON.EDIT.TEAM" : "COMMON.CREATE.TEAM")}
        size="small"
      >
        <CreateTeam
          setOpenForm={() => setOpenForm(false)}
          opportunityId={opportunityId}
          refetch={refetch} // Pass refetch function
          teamId={editTeamId ?? ""} // Pass the role ID={editRoleId} 
          dropdownRefetch={dropdownRefetch}
        />
      </Modal>

      <Modal
        open={openDeleteModal}
        onClose={() => setOpenDeleteModal(false)}
        title={t("COMMON.DELETE_CONFIRMATION_TEAM")}
        size="small"
      >
        <DeleteTeam 
          setOpenDeleteModal={() => setOpenDeleteModal(false)}
          refetch={refetch} // Pass refetch function
          teamId={deleteTeamId ?? ""} // Pass the role ID={editRoleId}
          dropdownRefetch={dropdownRefetch}
          teamName={teams?.data?.find((team: any) => team.id === deleteTeamId)}
        />
      </Modal>
    </>
  );
}

export default TeamModal;
