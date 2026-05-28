import { createBrowserRouter } from "react-router-dom";
import { Suspense, lazy } from "react";
import ErrorBoundary from "../components/ErrorBoundary";
import Loader from "../components/UI/Loader";
import ProtectedRoute from "./ProtectedRoute";
import RedirectIfLoggedIn from "./RedirectIfLoggedIn";
import { NavigationHandler } from "../components/NavigationHandler";

const Faq = lazy(() => import("../components/Faq"));
const PrivcayPolicy = lazy(() => import("../components/PrivacyPolicy"));
const ContactUs = lazy(() => import("../components/ContactUs"));
const TermsOfUse = lazy(() => import("../components/TermsOfUse"));
const AchivmentReports = lazy(() => import("../pages/Achievements/Report/AchivmentReports"));
const Certificate = lazy(() => import("../pages/Certificate"));
const ScanPermission = lazy(() => import("../pages/Opportunities/VolunteerEvent/ScanPermission"));
const VerifyReport = lazy(() => import("../pages/VerifyReport"));

// Lazy loading all page components
const Volunteer = lazy(() => import("../pages/Profile/VolunteerProfile/index"));
const Organizer = lazy(() => import("../pages/Profile/OrganizerProfile/index"));
const ComplateDetails = lazy(
  () => import("../pages/Auth/components/ComplateDetails")
);
const VolunteerPrivateProfile = lazy(
  () => import("../pages/Profile/VolunteerProfile/VolunteerPrivateProfile")
);
const QRCode = lazy(() => import("../pages/Profile/QRCode"));
const ScanQR = lazy(() => import("../pages/Profile/OrganizerProfile/ScanQR"));
const SponsorshipForm = lazy(() => import("../pages/Partners/SponsorshipForm"));
const Thankyou = lazy(() => import("../pages/Partners/Thankyou"));
const OpportunitiesList = lazy(
  () => import("../pages/Opportunities/OpportunitiesList")
);
const LearnServeList = lazy(
  () => import("../pages/Opportunities/LearnServeList")
);
const VolunteerForm = lazy(
  () => import("../pages/Opportunities/VolunteerForm")
);
const LearnServeForm = lazy(
  () => import("../pages/Opportunities/LearnServeForm")
);
const LearnServeDetails = lazy(
  () => import("../pages/Opportunities/LearnServeEvent/index")
);
const PostingThankyou = lazy(
  () => import("../pages/Opportunities/VolunteerEvent/PostingThankyou")
);
const VolunteerList = lazy(
  () => import("../pages/Opportunities/VolunteerEvent/VolunteerList")
);
const Calender = lazy(() => import("../pages/MyCalander/Index"));
const Moreprofile = lazy(() => import("../pages/Profile/MoreProfile/index"));
const RegisterListForLearnandServe = lazy(
  () =>
    import(
      "../pages/Opportunities/LearnServeEvent/RegisterListForLearnandServe"
    )
);
const RegisterListForLearnandServeWithoutAttendance = lazy(
  () => import("../pages/Opportunities/LearnServeEvent/RegisterList")
);
const Event = lazy(() => import("../pages/Events/Index"));
const EventForm = lazy(() => import("../pages/Events/EventForm"));
const CommunityDetailPage = lazy(
  () => import("../pages/Community/CommunityDetailPage")
);
const ReplyDetailPage = lazy(
  () => import("../pages/Community/ReplyDetailPage")
);
const CommunityTopic = lazy(() => import("../pages/Community/CommunityList"));
const EventPostThankyou = lazy(
  () => import("../pages/Events/EventPostThankyou")
);
const EventThankyou = lazy(() => import("../pages/Events/EventThankyou"));
// EventThankyou and EventThankyoupage both point to the same component to avoid duplicate chunks
const EventThankyoupage = EventThankyou;
const VolunteerProfilesList = lazy(
  () => import("../pages/Profile/MoreProfile/VolunteerProfilesList")
);
const OrganizationProfilesList = lazy(
  () => import("../pages/Profile/MoreProfile/OrganizationProfilesList")
);
const VolunteerteamProfilesList = lazy(
  () => import("../pages/Profile/MoreProfile/VolunteerteamProfilesList")
);
const CommonProfile = lazy(() => import("../pages/Profile/CommonProfile"));
const OrganizerQRCode = lazy(
  () => import("../pages/Profile/OrganizerProfile/OrganizerQRCode")
);
const EventSeminarList = lazy(() => import("../pages/Events/SeminarList"));
const EventDetailPage = lazy(() => import("../pages/Events/EventDetails"));
const EventRegisterList = lazy(() => import("../pages/Events/RegisterList"));
const EventExhibitionList = lazy(
  () => import("../pages/Events/ExhibitioncarnivalsList")
);
const EventSportsList = lazy(
  () => import("../pages/Events/SportsactivitiesList")
);
const EventCampsList = lazy(() => import("../pages/Events/CampsList"));
const Achievements = lazy(() => import("../pages/Achievements/Index"));

// Lazy loading pages
const MainLayout = lazy(() => import("../Layout/MainLayout"));
const Notification = lazy(() => import("../pages/Notification/Index"));
const Homepage = lazy(() => import("../pages/Homepage"));
const Partner = lazy(() => import("../pages/Partners/Index"));
const AccountInformation = lazy(
  () => import("../pages/Profile/AccountInformationIndex")
);
const NotFound = lazy(() => import("../pages/NotFound"));

const JoinUs = lazy(() => import("../pages/Auth/Joinus"));
const IndividualAccount = lazy(() => import("../pages/Auth/IndividualAccount"));
const OrganizerAccount = lazy(() => import("../pages/Auth/OrganizerAccount"));
const Login = lazy(() => import("../pages/Auth/Login"));
const ForgotPassword = lazy(() => import("../pages/Auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/Auth/ResetPassword"));
const EmailVerification = lazy(() => import("../pages/Auth/EmailVarification"));
const LinkedinCallback = lazy(() => import("../pages/Auth/LinkedinCallback"));
const Opportunities = lazy(() => import("../pages/Opportunities/Index"));
const Community = lazy(() => import("../pages/Community/Index"));

const VolunteerEvent = lazy(
  () => import("../pages/Opportunities/VolunteerEvent/index")
);

const VolunteerMandateDetails = lazy(
  () => import("../pages/Auth/components/VolunteerMandateDetails")
);
const ThankyouNow = lazy(
  () => import("../pages/Opportunities/VolunteerEvent/Thankyou")
);

const Aboutus = lazy(() => import("../pages/Aboutus/index"));

export const AppRouter = createBrowserRouter([
  {
    path: "/",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <MainLayout />
          <NavigationHandler />
        </Suspense>
      </ErrorBoundary>
    ),
    children: [
      {
        path: "",
        element: (
          // <PublicRoute>
          <Suspense fallback={<Loader />}>
            <Homepage />
          </Suspense>
          // </PublicRoute>
        ),
      },
      {
        path: "partner",
        element: (
          <Suspense fallback={<Loader />}>
            <Partner />
          </Suspense>
        ),
      },
      {
        path: "sponsorship-form",
        element: (
          <Suspense fallback={<Loader />}>
            <SponsorshipForm />
          </Suspense>
        ),
      },
      {
        path: "volunteer-profile",
        element: (
          <ProtectedRoute userType="volunteer">
            <Suspense fallback={<Loader />}>
              <Volunteer />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "entities-profile",
        element: (
          <ProtectedRoute userType="organization">
            <Suspense fallback={<Loader />}>
              <Organizer />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "volunteer-private-profile/:id",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerPrivateProfile />
          </Suspense>
        ),
      },
      {
        path: "notification",
        element: (
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <ProtectedRoute userType={["volunteer", "organization"]}>
                <Notification />
              </ProtectedRoute>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: "joinus",
        element: (
          <Suspense fallback={<Loader />}>
            <JoinUs />
          </Suspense>
        ),
      },
      {
        path: "individual-form",
        element: (
          <Suspense fallback={<Loader />}>
            <IndividualAccount />
          </Suspense>
        ),
      },
      {
        path: "entities-form",
        element: (
          <Suspense fallback={<Loader />}>
            <OrganizerAccount />
          </Suspense>
        ),
      },
      {
        path: "login",
        element: (
          <RedirectIfLoggedIn>
            <Suspense fallback={<Loader />}>
              <Login />
            </Suspense>
          </RedirectIfLoggedIn>
        ),
      },
      {
        path: "forgot-password",
        element: (
          <Suspense fallback={<Loader />}>
            <ForgotPassword />
          </Suspense>
        ),
      },
      {
        path: "reset-password",
        element: (
          <Suspense fallback={<Loader />}>
            <ResetPassword />
          </Suspense>
        ),
      },
      {
        path: "email-verification",
        element: (
          <Suspense fallback={<Loader />}>
            <EmailVerification />
          </Suspense>
        ),
      },
      {
        path: "volunteer-mandate-details",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerMandateDetails />
          </Suspense>
        ),
      },

      {
        path: "account-information",
        element: (
          <ProtectedRoute userType={["volunteer", "organization"]}>
            <Suspense fallback={<Loader />}>
              <AccountInformation />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "complete-details",
        element: (
          <Suspense fallback={<Loader />}>
            <ComplateDetails />
          </Suspense>
        ),
      },
      {
        path: "volunteer-qr-code",
        element: (
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <ProtectedRoute userType="volunteer">
                <QRCode />
              </ProtectedRoute>
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: "thankyou",
        element: (
          <Suspense fallback={<Loader />}>
            <Thankyou />
          </Suspense>
        ),
      },
      {
        path: "about-us",
        element: (
          <Suspense fallback={<Loader />}>
            <Aboutus />
          </Suspense>
        ),
      },
      {
        path: "opportunities",
        element: (
          <Suspense fallback={<Loader />}>
            <Opportunities />
          </Suspense>
        ),
      },
      {
        path: "volunteer-opportunities-list",
        element: (
          <Suspense fallback={<Loader />}>
            <OpportunitiesList />
          </Suspense>
        ),
      },
      {
        path: "learn-and-share-list",
        element: (
          <Suspense fallback={<Loader />}>
            <LearnServeList />
          </Suspense>
        ),
      },
      {
        path: "volunteer-form",
        element: (
          <ProtectedRoute userType="organization">
            <Suspense fallback={<Loader />}>
              <VolunteerForm />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "learn-and-share-form",
        element: (
          <ProtectedRoute userType="organization">
            <Suspense fallback={<Loader />}>
              <LearnServeForm />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "volunteer-event-detail/:opportunityId",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerEvent />
          </Suspense>
        ),
      },
      {
        path: "volunteer-event-detail/:opportunityId/:organizationId",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerEvent />
          </Suspense>
        ),
      },
      {
        path: "learn-share-event-detail/:opportunityId",
        element: (
          <Suspense fallback={<Loader />}>
            <LearnServeDetails />
          </Suspense>
        ),
      },
      {
        path: "volunteerlist",
        element: (
          <ProtectedRoute userType={["volunteer", "organization"]}>
            <Suspense fallback={<Loader />}>
              <VolunteerList />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "scan-permission",
        element: (
          <ProtectedRoute userType={["volunteer", "organization"]}>
            <Suspense fallback={<Loader />}>
              <ScanPermission />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "register-now",
        element: (
          <Suspense fallback={<Loader />}>
            <ThankyouNow />
          </Suspense>
        ),
      },
      {
        path: "posting-thankyou",
        element: (
          <Suspense fallback={<Loader />}>
            <PostingThankyou />
          </Suspense>
        ),
      },
      {
        path: "event-post-thankyou",
        element: (
          <Suspense fallback={<Loader />}>
            <EventPostThankyou />
          </Suspense>
        ),
      },
      {
        path: "event-thankyou",
        element: (
          <Suspense fallback={<Loader />}>
            <EventThankyou />
          </Suspense>
        ),
      },
      {
        path: "more-profile",
        element: (
          <Suspense fallback={<Loader />}>
            <Moreprofile />
          </Suspense>
        ),
      },
      {
        path: "faq",
        element: (
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <Faq />
            </Suspense>
          </ErrorBoundary>
        ),
      },
      {
        path: "privacy-policy",
        element: (
          <Suspense fallback={<Loader />}>
            <PrivcayPolicy />
          </Suspense>
        )
      },
      {
        path: "contact-us",
        element: (
          <Suspense fallback={<Loader />}>
            <ContactUs />
          </Suspense>
        )
      },
      {
        path: "leran-share-register-list",
        element: (
          <Suspense fallback={<Loader />}>
            <RegisterListForLearnandServe />
          </Suspense>
        ),
      },
      {
        path: "learn-share-register-list",
        element: (
          <Suspense fallback={<Loader />}>
            <RegisterListForLearnandServeWithoutAttendance />
          </Suspense>
        ),
      },
      {
        path: "events-and-activities",
        element: (
          <Suspense fallback={<Loader />}>
            <Event />
          </Suspense>
        ),
      },
      {
        path: "event-form",
        element: (
          <ProtectedRoute userType="organization">
            <Suspense fallback={<Loader />}>
              <EventForm />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "event-seminar-list",
        element: (
          <Suspense fallback={<Loader />}>
            <EventSeminarList />
          </Suspense>
        )
      },
      {
        path: "event-exhibition-list",
        element: (
          <Suspense fallback={<Loader />}>
            <EventExhibitionList />
          </Suspense>
        )
      },
      {
        path: "event-sports-list",
        element: (
          <Suspense fallback={<Loader />}>
            <EventSportsList />
          </Suspense>
        )
      },
      {
        path: "event-camps-list",
        element: (
          <Suspense fallback={<Loader />}>
            <EventCampsList />
          </Suspense>
        )
      },
      {
        path: "volunteer-profiles-list",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerProfilesList />
          </Suspense>
        ),
      },
      {
        path: "entities-profiles-list",
        element: (
          <Suspense fallback={<Loader />}>
            <OrganizationProfilesList />
          </Suspense>
        ),
      },
      {
        path: "volunteer-team-profiles-list",
        element: (
          <Suspense fallback={<Loader />}>
            <VolunteerteamProfilesList />
          </Suspense>
        ),
      },
      {
        path: "event-thankyoupage",
        element: (
          <Suspense fallback={<Loader />}>
            <EventThankyoupage />
          </Suspense>
        ),
      },
      {
        path: "event-details/:eventId",
        element: (
          <Suspense fallback={<Loader />}>
            <EventDetailPage />
          </Suspense>
        )
      },
      {
        path: "event-register-list",
        element: (
          <Suspense fallback={<Loader />}>
            <EventRegisterList />
          </Suspense>
        )
      },
      {
        path: "achievements",
        element: (
          <Suspense fallback={<Loader />}>
            <Achievements />
          </Suspense>
        )
      },
      {
        path: "public-profile/:id",
        element: (
          <Suspense fallback={<Loader />}>
            <CommonProfile />
          </Suspense>
        ),
      },
      {
        path: "community",
        element: (
          <Suspense fallback={<Loader />}>
            <Community />
          </Suspense>
        ),
      },
      {
        path: "community-detail/:id",
        element: (
          <Suspense fallback={<Loader />}>
            <CommunityDetailPage />
          </Suspense>
        )
      },
      {
        path: "community/:postId/reply/:replyId",
        element: (
          <Suspense fallback={<Loader />}>
            <ReplyDetailPage />
          </Suspense>
        )
      },
      {
        path: "calendar",
        element: (
          <ProtectedRoute userType={["volunteer", "organization"]}>
            <Suspense fallback={<Loader />}>
              <Calender />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: "Community-List",
        element: (
          <Suspense fallback={<Loader />}>
            <CommunityTopic />
          </Suspense>
        ),
      },
      {
        path: "termsofuse",
        element: (
          <Suspense fallback={<Loader />}>
            <TermsOfUse />
          </Suspense>
        )
      },
      {
        path: "volunteer-scan-qr",
        element: (
          <Suspense fallback={<Loader />}>
            <OrganizerQRCode />
          </Suspense>
        ),
      },
      {
        path: "linkedin/callback",
        element: (
          <Suspense fallback={<Loader />}>
            <LinkedinCallback />
          </Suspense>
        ),
      },
      {
        path: "404",
        element: (
          <ErrorBoundary>
            <Suspense fallback={<Loader />}>
              <NotFound />
            </Suspense>
          </ErrorBoundary>
        ),
      },
    ],
  },

  {
    path: "*",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <NotFound />
        </Suspense>
      </ErrorBoundary>
    ),
  },

  {
    path: "scan-qr/:opportunityId?/:eventId?",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <ProtectedRoute userType={["volunteer", "organization"]}>
            <ScanQR />
          </ProtectedRoute>
        </Suspense>
      </ErrorBoundary>
    ),
  },
  {
    path: "/achievement-reports",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <ProtectedRoute userType={["volunteer"]}>
            <AchivmentReports />
          </ProtectedRoute>
        </Suspense>
      </ErrorBoundary>
    ),
  },
  {
    path: "/certificate",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <Certificate />
        </Suspense>
      </ErrorBoundary>
    )
  },
  {
    path: "/verify-report/:uuid",
    element: (
      <ErrorBoundary>
        <Suspense fallback={<Loader />}>
          <VerifyReport />
        </Suspense>
      </ErrorBoundary>
    )
  },
]);
