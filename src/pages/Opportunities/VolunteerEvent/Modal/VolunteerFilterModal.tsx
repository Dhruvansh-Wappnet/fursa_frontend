import Select from "react-select";
import { Formik, Form } from "formik";
import { useTranslation } from "react-i18next";
import {
  useGetTeamsQuery,
  useGetRolesOfOppurtunityQuery,
} from "../../../../services/authService";
import { useEffect, useState } from "react";
import { useLanguage } from "../../../../context/LanguageContext";

interface VolunteerFilterModalProps {
  opportunityId: string;
  onFilterChange: (filters: { teams?: string[]; roles?: string[] }) => void;
  currentFilters: { teams?: string[]; roles?: string[] };
  onDirtyChange?: (dirty: boolean) => void;
}

interface Team {
  id: string;
  team_name_en: string;
  team_name_ar: string;
  [key: string]: string | number;
}

interface Role {
  id: string;
  role_name_en: string;
  role_name_ar: string;
  [key: string]: string | number;
}

interface SelectOption {
  label: string;
  value: string;
}

interface FormValues {
  teams: number[];
  roles: number[];
}

function VolunteerFilterModal({
  opportunityId,
  onFilterChange,
  currentFilters,
  onDirtyChange,
}: VolunteerFilterModalProps) {
  const { t } = useTranslation();
  const { selectedLanguage } = useLanguage();
  const [teamPage, setTeamPage] = useState(1);
  const [rolePage, setRolePage] = useState(1);
  const [teamsList, setTeamsList] = useState<Team[]>([]);
  const [rolesList, setRolesList] = useState<Role[]>([]);

  const { data: teamsData, isLoading: teamsLoading } = useGetTeamsQuery(
    { opportunity_id: opportunityId, page: teamPage, limit: 10 },
    {
      skip: !opportunityId,
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: rolesData, isLoading: rolesLoading } =
    useGetRolesOfOppurtunityQuery(
      { opportunity_id: opportunityId, page: rolePage, limit: 10 },
      {
        skip: !opportunityId,
        refetchOnMountOrArgChange: true,
      }
    );

  useEffect(() => {
    if (teamsData?.data) {
      const newTeams = teamsData.data.filter(
        (newTeam: Team) =>
          !teamsList.some((existing) => existing.id === newTeam.id)
      );
      setTeamsList((prev) => [...prev, ...newTeams]);
    }
  }, [teamsData]);

  useEffect(() => {
    if (rolesData?.data) {
      const newRoles = rolesData.data.filter(
        (newRole: Role) =>
          !rolesList.some((existing) => existing.id === newRole.id)
      );
      setRolesList((prev) => [...prev, ...newRoles]);
    }
  }, [rolesData]);

  const handleTeamMenuScroll = (e: WheelEvent | TouchEvent) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !teamsLoading
    ) {
      setTeamPage((prev) => prev + 1);
    }
  };

  const handleRoleMenuScroll = (e: WheelEvent | TouchEvent) => {
    const target = e.target as HTMLDivElement;
    if (
      target.scrollHeight - target.scrollTop === target.clientHeight &&
      !rolesLoading
    ) {
      setRolePage((prev) => prev + 1);
    }
  };

  const teamOptions: SelectOption[] = [
    ...teamsList.map((team) => ({
      label: String(team[`team_name_${selectedLanguage}`]),
      value: String(team.id),
    })),
  ];

  const roleOptions: SelectOption[] = [
    ...rolesList.map((role) => ({
      label: String(role[`role_name_${selectedLanguage}`]),
      value: String(role.id),
    })),
  ];

  const customStyles = {
    multiValueRemove: (provided: any) => ({
      ...provided,
      ":hover": {
        backgroundColor: "transparent", // Optional: keep background transparent
      },
    }),
  };

  return (
    <Formik<FormValues>
      initialValues={{
        teams: currentFilters.teams ? currentFilters.teams.map(Number) : [],
        roles: currentFilters.roles ? currentFilters.roles.map(Number) : [],
      }}
      onSubmit={(values) => {
        onFilterChange({
          teams: values.teams.length > 0 ? values.teams.map(String) : undefined,
          roles: values.roles.length > 0 ? values.roles.map(String) : undefined,
        });
      }}
    >
      {({ setFieldValue, values, dirty }) => {
        useEffect(() => {
          if (onDirtyChange) onDirtyChange(dirty);
        }, [dirty, onDirtyChange]);
        return (
          <div className="md:w-[100%] rounded-lg bg-white pb-[20px] xss:pb-[30px] filtermodal">
            <Form>
              <div className="grid grid-cols-2 xss:grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 relative selectfiled">
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold pb-5">
                    {t("COMMON.TEAM.NAME")}
                  </p> */}
                  <Select<SelectOption, true>
                    className="w-full"
                    options={teamOptions}
                    value={teamOptions.filter((option) =>
                      values.teams.includes(Number(option.value))
                    )}
                    onChange={(selectedOptions) => {
                      setFieldValue(
                        "teams",
                        selectedOptions
                          ? selectedOptions.map((option) => Number(option.value))
                          : []
                      );
                    }}
                    onMenuScrollToBottom={handleTeamMenuScroll}
                    isLoading={teamsLoading}
                    isDisabled={teamsLoading}
                    placeholder={t("COMMON.TEAM.NAME")}
                    isMulti
                    styles={customStyles}
                  />
                </div>
                <div>
                  {/* <p className="text-secondary-100 2xl:text-[25px] lg:text-lg md:text-lg xss:text-sm font-semibold mb-5">
                    {t("COMMON.SELECT.ROLE")}
                  </p> */}
                  <Select<SelectOption, true>
                    className="w-full"
                    options={roleOptions}
                    value={roleOptions.filter((option) =>
                      values.roles.includes(Number(option.value))
                    )}
                    onChange={(selectedOptions) => {
                      setFieldValue(
                        "roles",
                        selectedOptions
                          ? selectedOptions.map((option) => Number(option.value))
                          : []
                      );
                    }}
                    onMenuScrollToBottom={handleRoleMenuScroll}
                    isLoading={rolesLoading}
                    isDisabled={rolesLoading}
                    placeholder={t("COMMON.SELECT.ROLE")}
                    isMulti
                    styles={customStyles}
                  />
                </div>
              </div>
            </Form>
          </div>  
        );
      }}
    </Formik>
  );
}

export default VolunteerFilterModal;
