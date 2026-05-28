import { createContext, useContext, useState, ReactNode } from "react";

interface PageStateContextType {
  volunteerPage: number;
  setVolunteerPage: (page: number) => void;
  organizationPage: number;
  setOrganizationPage: (page: number) => void;
  volunteerteamPage: number;
  setVolunteerteamPage: (page: number) => void;
  volunteerOpportunitiesPage : number;
  setVolunteerOpportunitiesPage: (page: number) => void;
  learnServeOpportunitiesPage : number;
  setLearnServeOpportunitiesPage: (page: number) => void;
  resetAllPages: () => void;
}

const PageStateContext = createContext<PageStateContextType | undefined>(undefined);

export function PageStateProvider({ children }: { children: ReactNode }) {
  const [volunteerPage, setVolunteerPage] = useState(1);
  const [organizationPage, setOrganizationPage] = useState(1);
  const [volunteerteamPage, setVolunteerteamPage] = useState(1);
  const [volunteerOpportunitiesPage, setVolunteerOpportunitiesPage] = useState(1)
  const [learnServeOpportunitiesPage, setLearnServeOpportunitiesPage] = useState(1)

  const resetAllPages = () => {
    setVolunteerPage(1);
    setOrganizationPage(1);
    setVolunteerteamPage(1);
    setVolunteerOpportunitiesPage(1)
    setLearnServeOpportunitiesPage(1)

  };

  return (
    <PageStateContext.Provider
      value={{
        volunteerPage,
        setVolunteerPage,
        organizationPage,
        setOrganizationPage,
        volunteerteamPage,
        setVolunteerteamPage,
        volunteerOpportunitiesPage,
        setVolunteerOpportunitiesPage,
        learnServeOpportunitiesPage,
        setLearnServeOpportunitiesPage,
        resetAllPages,
      }}
    >
      {children}
    </PageStateContext.Provider>
  );
}

export function usePageState() {
  const context = useContext(PageStateContext);
  if (!context) {
    throw new Error("usePageState must be used within a PageStateProvider");
  }
  return context;
}