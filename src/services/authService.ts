import {
  ContactFormValues,
  FAQResponse,
  NotificationData,
  OrganizerProfile,
  PassInfoRequest,
  PassInfoResponse,
  PostTagResponse,
  QRCodeData,
  UnreadNotificationCount,
  VolunteerProfile,
} from "../lib/Types/authTypes";
import { baseApi } from "./rootService";

interface TimeSlot {
  id: number;
  date: string;
  start_time: string;
  end_time: string;
  needed: number;
  instruction: string;
  opportunity: number;
}

interface TimeSlotResponse {
  count: number;
  next: string | null;
  previous: string | null;
  data: TimeSlot[];
}

interface TimeSlotPayload {
  opportunity: number;
  date: string;
  start_time: string;
  end_time: string;
  participants_needed: number;
}

export const authService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    deleteLearnServeRegistrationByOpportunity: builder.mutation<
      any,
      { opportunity_id: string | number; user_id: string | number }
    >({
      query: ({ opportunity_id, user_id }) => ({
        url: `/api/learnserve/${opportunity_id}/unregister/${user_id}/`,
        method: "DELETE",
      }),
    }),
    updateEventFeedback: builder.mutation<any, { feedback_id: string; data: { comment_en?: string; comment_ar?: string; rating?: number; event: number } }>(
      {
        query: ({ feedback_id, data }) => ({
          url: `/api/event-feedback/${feedback_id}/`,
          method: "PATCH",
          data,
        }),
      }
    ),
    deleteEventFeedback: builder.mutation<void, { feedback_id: string }>(
      {
        query: ({ feedback_id }) => ({
          url: `/api/event-feedback/${feedback_id}/`,
          method: "DELETE",
        }),
      }
    ),
    login: builder.mutation({
      query: (credentials) => ({
        url: "/api/login/",
        method: "POST",
        data: credentials,
      }),
    }),
    register: builder.mutation({
      query: (credentials) => ({
        url: "/api/register/",
        method: "POST",
        data: credentials,
      }),
    }),
    forgotPassword: builder.mutation({
      query: (credentials) => ({
        url: "/api/forgot-password/",
        method: "POST",
        data: credentials,
      }),
    }),
    emailVerification: builder.mutation({
      query: (credentials) => ({
        url: "/api/verify_otp_or_token/",
        method: "POST",
        data: credentials,
      }),
    }),
    resendOtp: builder.mutation({
      query: (credentials) => ({
        url: "/api/resend_otp_or_token/",
        method: "POST",
        data: credentials,
      }),
    }),
    changePassword: builder.mutation({
      query: (credentials) => ({
        url: "/api/change-password/",
        method: "POST",
        data: credentials,
      }),
    }),
    passSocialInfo: builder.mutation<PassInfoResponse, PassInfoRequest>({
      query: (credentials) => ({
        url: "/api/social-auth/",
        method: "POST",
        data: credentials,
      }),
    }),
    checkuser: builder.query({
      query: (credentials) => ({
        url: "/api/check-user/",
        method: "POST",
        data: credentials,
      }),
    }),
    linkedinLogin: builder.mutation<{ url: string }, void>({
      query: () => ({
        url: "/api/linkedin/login/",
        method: "GET",
      }),
    }),
    getAccountInfo: builder.query<any, void>({
      query: () => ({
        url: "/api/account/",
        method: "GET",
      }),
      keepUnusedDataFor: 180,
    }),
    getVolunteerProfile: builder.query<any, void>({
      query: () => ({
        url: "/api/volunteer-profile/",
        method: "GET",
      }),
    }),
    updateVolunteerProfile: builder.mutation<any, Partial<VolunteerProfile>>({
      query: (profileData) => ({
        url: "/api/volunteer-profile/",
        method: "PATCH",
        data: profileData,
      }),
    }),
    getOrganizerProfile: builder.query<any, void>({
      query: () => ({
        url: "/api/organization-profile/",
        method: "GET",
      }),
    }),
    updateOrganizerProfile: builder.mutation<any, FormData | Partial<OrganizerProfile>>({
      query: (profileData) => ({
        url: "/api/organization-profile/",
        method: "PATCH",
        data: profileData,
      }),
    }),
    updateOrganizerDocuments: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/api/organization-profile/documents/",
        method: "PUT",
        data: formData,
      }),
    }),
    updateAccountInfo: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/api/account/",
        method: "PATCH",
        data: formData,
      }),
    }),
    getQRCode: builder.query<QRCodeData, void>({
      query: () => ({
        url: "/api/volunteer-profile/qr-code/",
        method: "GET",
      }),
      transformResponse: (response: { data: QRCodeData }) => response.data,
    }),
    getNotifications: builder.query<NotificationData[], void>({
      query: () => ({
        url: "/api/notifications/",
        method: "GET",
      }),
      transformResponse: (response: { data: NotificationData[] }) =>
        response.data,
    }),
    getUnreadNotificationsCount: builder.query<UnreadNotificationCount, void>({
      query: () => ({
        url: "/api/notifications/",
        method: "GET",
      }),
      transformResponse: (response: UnreadNotificationCount) => response,
    }),
    checkLicenseRequirement: builder.query<
      {
        status: string;
        code: number;
        message_en: string;
        message_ar: string;
        data: {
          license_required: boolean;
          user_role_display: string;
        };
        meta: Record<string, any>;
      },
      void
    >({
      query: () => ({
        url: "/api/check-license-requirement/",
        method: "GET",
      }),
    }),
    markNotificationsRead: builder.mutation<
      void,
      { notification_ids: number[]; is_read: boolean }
    >({
      query: (data) => ({
        url: "/api/notifications/mark-read/",
        method: "PATCH",
        data,
      }),
    }),
    deleteNotifications: builder.mutation<void, { notification_ids: number[] }>(
      {
        query: (data) => ({
          url: "/api/notifications/delete/",
          method: "DELETE",
          data,
        }),
      }
    ),
    createSponsers: builder.mutation({
      query: (credentials) => ({
        url: "/api/sponsors/",
        method: "POST",
        data: credentials,
      }),
    }),
    getSponsors: builder.query<any, void>({
      query: () => ({
        url: "/api/sponsors/",
        method: "GET",
      }),
    }),
    getDropdownChoices: builder.query<any, string>({
      query: (type) => ({
        url: `/api/choices/${type}/`,
        method: "GET",
      }),
    }),
    getAllOrganizations: builder.query<
      any,
      { name?: string; page?: number; limit?: number; ids?: string }
    >({
      query: ({ name, page = 1, limit = 10, ids }) => ({
        url: `/api/list-organizations/`,
        method: "GET",
        params: { name, page, limit, ids },
      }),
    }),
    createVolunteerOppurtunity: builder.mutation({
      query: (credentials) => ({
        url: "/api/volunteer-opportunities/",
        method: "POST",
        data: credentials,
      }),
    }),

    getRolesOfOppurtunity: builder.query<
      any,
      { opportunity_id?: string; page?: number; limit?: number }
    >({
      query: ({ opportunity_id, page = 1, limit = 10 }) => ({
        url: `/api/volunteer-opportunity-roles/`,
        method: "GET",
        params: { page, limit, opportunity_id },
      }),
    }),
    createVolunteerOppurtunityRole: builder.mutation({
      query: (data) => ({
        url: "/api/volunteer-opportunity-roles/",
        method: "POST",
        data: data,
      }),
    }),

    updateVolunteerOpportunity: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/api/volunteer-opportunities/${id}/`,
        method: "PATCH",
        data: formData,
      }),
    }),

    updateVolunteerOpportunityImages: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/api/volunteer-opportunities/${id}/update_images/`,
        method: "PATCH",
        data: formData,
      }),
    }),

    updateLearnServeOpportunityImages: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/api/learn-serve-opportunities/${id}/update_images/`,
        method: "PATCH",
        data: formData,
      }),
    }),

    updateLearnServeOpportunity: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/api/learn-serve-opportunities/${id}/`,
        method: "PATCH",
        data: formData,
      }),
    }),

    saveToCalendar: builder.mutation<
      any,
      { item_type: string; item_id: string; is_saved?: boolean }
    >({
      query: (data) => ({
        url: `/api/my-calendar/save/`,
        method: "POST",
        data: data,
      }),
    }),

    updateVolunteerRegistration: builder.mutation<
      any,
      { registration: string; role?: string; team?: string }
    >({
      query: ({ registration, role, team }) => ({
        url: `/api/volunteer-opportunity-registrations/`,
        method: "PATCH",
        data: { registration, role, team },
      }),
    }),

    updateVolunteerOppurtunityRole: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/api/volunteer-opportunity-roles/${id}/`,
        method: "PATCH",
        data: data,
      }),
    }),
    getVolunteerOppurtunityRoleById: builder.query<any, string>({
      query: (id) => ({
        url: `/api/volunteer-opportunity-roles/${id}/`,
        method: "GET",
      }),
    }),
    deleteVolunteerOppurtunityRole: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/volunteer-opportunity-roles/${id}/`,
        method: "DELETE",
      }),
    }),
    getOpportunitiesList: builder.query<
      any,
      {
        page?: number;
        limit?: number;
        search?: string;
        start_date?: string;
        end_date?: string;
        tags?: string[];
        location?: string;
        gender?: string;
        min_age?: number;
        max_age?: number;
        type?: string;
        status?: string;
        opportunity_nationality?: string;
        is_relief?: boolean;
        is_urgent?: boolean;
        is_supports_disabled?: boolean;
        match_my_interest?: boolean;
      } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page) queryParams.append("page", String(params.page));
          if (params.limit) queryParams.append("limit", String(params.limit));
          if (params.search) queryParams.append("search", params.search);
          if (params.start_date)
            queryParams.append("start_date", params.start_date);
          if (params.end_date) queryParams.append("end_date", params.end_date);
          if (params.tags?.length) {
            params.tags.forEach((tag) => queryParams.append("tags", tag));
          }
          if (params.location) queryParams.append("location", params.location);
          if (params.gender) queryParams.append("gender", params.gender);
          if (typeof params.min_age === "number") {
            queryParams.append("min_age", String(params.min_age));
          }
          if (typeof params.max_age === "number") {
            queryParams.append("max_age", String(params.max_age));
          }

          if (params.type) queryParams.append("type", params.type);
          if (params.status) queryParams.append("status", params.status);
          if (params.opportunity_nationality)
            queryParams.append(
              "opportunity_nationality",
              params.opportunity_nationality
            );
          if (params.is_relief == true)
            queryParams.append("is_relief", params.is_relief.toString());
          if (params.is_urgent == true)
            queryParams.append("is_urgent", params.is_urgent.toString());
          if (params.is_supports_disabled == true) {
            queryParams.append(
              "is_supports_disabled",
              params.is_supports_disabled.toString()
            );
          }
          if (params.match_my_interest == true) {
            queryParams.append(
              "match_my_interest",
              params.match_my_interest.toString()
            );
          }
        }

        return {
          url: `/api/list-volunteer-opportunities/`,
          method: "GET",
          params: queryParams,
          // doNotPassToken: true,
        };
      },
    }),
    getAllOpportunities: builder.query<
      any,
      | {
        page?: number;
        limit?: number;
        filter_type?:
        | "volunteer"
        | "organized"
        | "attendee"
        | "sponsored"
        | "myevents"
        | "organized_events"
        | "sponsored_events";
        search?: string;
        opportunity_type?: string;
        start_date?: string;
        end_date?: string;
        status?: string;
        tags?: string[];
        user_id?: string;
      }
      | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params) {
          if (params.page) queryParams.append("page", String(params.page));
          if (params.limit) queryParams.append("limit", String(params.limit));
          if (params.filter_type) {
            queryParams.append("filter_type", params.filter_type);
          }
          if (params.search) queryParams.append("search", params.search);
          if (params.start_date)
            queryParams.append("start_date", params.start_date);
          if (params.end_date) queryParams.append("end_date", params.end_date);
          if (params.opportunity_type)
            queryParams.append("opportunity_type", params.opportunity_type);
          if (params.status)
            queryParams.append("opportunity_status", params.status);
          if (params.tags?.length) {
            params.tags.forEach((tag) => queryParams.append("tags", tag));
          }
          if (params.user_id) queryParams.append("user_id", params.user_id);
        }

        return {
          url: "/api/list-all-opportunities/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    getUserOpportunities: builder.query<
      any,
      {
        filter_type: "registered" | "organized";
        opportunity_type?: "volunteer" | "learn";
        opportunity_status?: string;
        search?: string;
        start_date?: string;
        end_date?: string;
        tags?: string[];
        page?: number;
        limit?: number;
        user_id?: string;
      }
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        
        // Required parameter
        queryParams.append("filter_type", params.filter_type);
        
        // Optional parameters
        if (params.opportunity_type) 
          queryParams.append("opportunity_type", params.opportunity_type);
        if (params.opportunity_status) 
          queryParams.append("opportunity_status", params.opportunity_status);
        if (params.search) 
          queryParams.append("search", params.search);
        if (params.start_date) 
          queryParams.append("start_date", params.start_date);
        if (params.end_date) 
          queryParams.append("end_date", params.end_date);
        if (params.tags?.length) {
          params.tags.forEach((tag) => queryParams.append("tags", tag));
        }
        if (params.page) 
          queryParams.append("page", String(params.page));
        if (params.limit) 
          queryParams.append("limit", String(params.limit));
        if (params.user_id) 
          queryParams.append("user_id", params.user_id);

        return {
          url: "/api/list-user-opportunities/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    getLearnServeOpportunitiesList: builder.query<
      any,
      {
        page?: number;
        limit?: number;
        search?: string;
        start_date?: string;
        end_date?: string;
        tags?: string[];
        location?: string;
        gender?: string;
        min_age?: number;
        max_age?: number;
        type?: string;
        status?: string;
        opportunity_nationality?: string;
        in_person?: boolean;
        online?: boolean;
        match_my_interest?: boolean;
      } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page) queryParams.append("page", String(params.page));
          if (params.limit) queryParams.append("limit", String(params.limit));
          if (params.search) queryParams.append("search", params.search);
          if (params.start_date)
            queryParams.append("start_date", params.start_date);
          if (params.end_date) queryParams.append("end_date", params.end_date);
          if (params.tags?.length) {
            params.tags.forEach((tag) => queryParams.append("tags", tag));
          }
          if (params.location) queryParams.append("location", params.location);
          if (params.gender) queryParams.append("gender", params.gender);
          if (typeof params.min_age === "number") {
            queryParams.append("min_age", String(params.min_age));
          }
          if (typeof params.max_age === "number") {
            queryParams.append("max_age", String(params.max_age));
          }
          if (params.type) queryParams.append("type", params.type);
          if (params.status) queryParams.append("status", params.status);
          if (params.opportunity_nationality)
            queryParams.append(
              "opportunity_nationality",
              params.opportunity_nationality
            );
          if (params.in_person == true)
            queryParams.append("in_person", params.in_person.toString());
          if (params.online == true)
            queryParams.append("online", params.online.toString());
          if (params.match_my_interest == true) {
            queryParams.append(
              "match_my_interest",
              params.match_my_interest.toString()
            );
          }
        }

        return {
          url: `/api/learn-serve-opportunities/`,
          method: "GET",
          params: queryParams,
          // doNotPassToken: true,
        };
      },
    }),

    getOpportunityById: builder.query<any, { id: string; passToken?: boolean }>(
      {
        query: ({ id, passToken = true }) => ({
          url: `/api/opportunities/${id}/details/`,
          method: "GET",
          doNotPassToken: !passToken,
        }),
      }
    ),
    registerForVolunteerOpportunity: builder.mutation<
      any,
      { opportunity_id: string; role_id?: string; organization_id?: string }
    >({
      query: (data) => ({
        url: "/api/volunteer-opportunity-registrations/",
        method: "POST",
        data,
      }),
    }),
    registerForLearnServeOpportunity: builder.mutation<
      any,
      {
        opportunity: string | number;
        time_slot_id?: number;
      }
    >({
      query: (data) => ({
        url: "/api/learn-serve-opportunity-registrations/",
        method: "POST",
        data,
      }),
    }),
    createLearnServeOpportunity: builder.mutation({
      query: (data) => ({
        url: "/api/learn-serve-opportunities/",
        method: "POST",
        data: data,
      }),
    }),
    getLearnServeOpportunityById: builder.query<
      any,
      { id: string; passToken?: boolean }
    >({
      query: ({ id, passToken = true }) => ({
        url: `/api/learn-serve-opportunities/${id}/`,
        method: "GET",
        doNotPassToken: !passToken,
      }),
    }),
    getFaqs: builder.query<FAQResponse, { page?: number; limit?: number }>({
      query: ({ page = 1, limit = 10 } = {}) => ({
        url: "/api/faqs/",
        method: "GET",
        params: { page, limit },
      }),
    }),
    getOpportunityTimeSlots: builder.query<
      TimeSlotResponse,
      { opportunity_id: string | number; page?: number; limit?: number }
    >({
      query: ({ opportunity_id, page = 1, limit = 10 }) => ({
        url: `/api/time-slots/?opportunity_id=${opportunity_id}&page=${page}&limit=${limit}`,
        method: "GET",
      }),
      transformResponse: (response: TimeSlotResponse) => response,
    }),
    getTimeSlots: builder.query<
      TimeSlotResponse,
      { opportunity_id: string | number }
    >({
      query: ({ opportunity_id }) => ({
        url: `/api/time-slots/?opportunity_id=${opportunity_id}`,
        method: "GET",
      }),
    }),
    getConsultationTimeSlots: builder.query<any, string | number>({
      query: (opportunity_id) => ({
        url: `/api/time-slots/?opportunity_id=${opportunity_id}`,
        method: "GET",
      }),
      transformResponse: (response) => response,
    }),
    createTimeSlot: builder.mutation<TimeSlot, TimeSlotPayload>({
      query: (data) => ({
        url: "/api/time-slots/",
        method: "POST",
        data: data,
      }),
    }),

    updateTimeSlot: builder.mutation<
      TimeSlot,
      { id: number; data: Partial<TimeSlotPayload>; opportunity_id: number }
    >({
      query: ({ id, data, opportunity_id }) => ({
        url: `/api/time-slots/${id}/?opportunity_id=${opportunity_id}`,
        method: "PATCH",
        data: data,
      }),
    }),

    deleteTimeSlot: builder.mutation<
      void,
      { id: number; opportunity_id: number }
    >({
      query: ({ id, opportunity_id }) => ({
        url: `/api/time-slots/${id}/?opportunity_id=${opportunity_id}`,
        method: "DELETE",
        data: { opportunity: opportunity_id },
      }),
    }),

    deleteAllTimeSlot: builder.mutation<void, { opportunity_id: number }>({
      query: ({ opportunity_id }) => ({
        url: `/api/delete-time-slots/${opportunity_id}/`,
        method: "DELETE",
      }),
    }),

    getVolunteerRegistrations: builder.query<
      any,
      {
        opportunity_id: string;
        page?: number;
        limit?: number;
        teams?: number[];
        roles?: number[];
        search?: string;
      }
    >({
      query: ({
        opportunity_id,
        page = 1,
        limit = 10,
        teams,
        roles,
        search,
      }) => {
        const params = new URLSearchParams();
        params.append("opportunity_id", opportunity_id);
        params.append("page", String(page));
        params.append("limit", String(limit));

        if (teams?.length) {
          teams.forEach((team) => params.append("team_id", String(team)));
        }

        if (roles?.length) {
          roles.forEach((role) => params.append("role_id", String(role)));
        }

        if (search) {
          params.append("search", search);
        }

        return {
          url: `/api/volunteer-opportunity-registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    downloadVolunteerRegistrations: builder.mutation<
      { downloadUrl: string },
      {
        opportunity_id: string;
        teams?: number[];
        roles?: number[];
        search?: string;
        mark_attendance?: boolean;
        date?: string;
      }
    >({
      query: ({ opportunity_id, teams, roles, search, mark_attendance, date }) => {
        const params = new URLSearchParams();
        params.append("opportunity_id", opportunity_id);
        params.append("download", "true");

        if (teams?.length) {
          teams.forEach((team) => params.append("team_id", String(team)));
        }

        if (roles?.length) {
          roles.forEach((role) => params.append("role_id", String(role)));
        }

        if (search) {
          params.append("search", search);
        }

        if (mark_attendance) {
          params.append("mark_attendance", "true");
        }

        if (date) {
          params.append("date", date);
        }

        return {
          url: `/api/volunteer-opportunity-registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    getTeams: builder.query<
      any,
      { opportunity_id: string; page?: number; limit?: number }
    >({
      query: ({ opportunity_id, page = 1, limit = 10 }) => ({
        url: `/api/volunteer-opportunity-teams/`,
        method: "GET",
        params: { opportunity_id, page, limit },
      }),
    }),
    createTeam: builder.mutation({
      query: (data) => ({
        url: `/api/volunteer-opportunity-teams/`,
        method: "POST",
        data,
      }),
    }),
    updateTeam: builder.mutation({
      query: ({ id, data }: { id: string; data: any }) => ({
        url: `/api/volunteer-opportunity-teams/${id}/`,
        method: "PATCH",
        data,
      }),
    }),
    deleteTeam: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/volunteer-opportunity-teams/${id}/`,
        method: "DELETE",
      }),
    }),
    getTeamById: builder.query<any, string>({
      query: (id) => ({
        url: `/api/volunteer-opportunity-teams/${id}/`,
        method: "GET",
      }),
    }),
    getLearnServeRegistrations: builder.query<
      any,
      {
        opportunity_id: string;
        page?: number;
        limit?: number;
        search?: string;
        attended?: boolean;
      }
    >({
      query: ({ opportunity_id, page = 1, limit = 10, search, attended }) => {
        const params = new URLSearchParams();
        params.append("page", String(page));
        params.append("limit", String(limit));

        if (search) {
          params.append("search", search);
        }

        if (attended !== undefined) {
          params.append("attended", String(attended));
        }

        return {
          url: `/api/learn-serve-opportunities/${opportunity_id}/registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    downloadLearnServeRegistrations: builder.mutation<
      { downloadUrl: string },
      {
        opportunity_id: string;
        search?: string;
        attended?: boolean;
        all_data?: boolean;
      }
    >({
      query: ({ opportunity_id, search, attended, all_data }) => {
        const params = new URLSearchParams();
        params.append("download", "true");

        if (search) {
          params.append("search", search);
        }

        if (attended !== undefined) {
          params.append("attended", String(attended));
        }

        if (all_data) {
          params.append("all_data", "true");
        }

        return {
          url: `/api/learn-serve-opportunities/${opportunity_id}/registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    updateLearnServeRegistration: builder.mutation<
      any,
      { registration_id: string; is_attended: boolean }
    >({
      query: ({ registration_id, is_attended }) => ({
        url: `/api/learn-serve-opportunity-registrations/${registration_id}/`,
        method: "PATCH",
        data: { is_attended },
      }),
    }),
    deleteLearnServeRegistration: builder.mutation<
      void,
      { registration_id: string }
    >({
      query: ({ registration_id }) => ({
        url: `/api/learn-serve-opportunity-registrations/${registration_id}/`,
        method: "DELETE",
      }),
    }),
    updateLearnServeAttendance: builder.mutation<
      any,
      {
        opportunity_id: string;
        registration_ids?: number[];
        mark_all?: boolean;
        is_attended: boolean;
      }
    >({
      query: ({ opportunity_id, registration_ids, mark_all, is_attended }) => ({
        url: `/api/learn-serve-opportunities/${opportunity_id}/update-attendance/`,
        method: "PATCH",
        data: { registration_ids, mark_all, is_attended },
      }),
    }),
    createFeedback: builder.mutation({
      query: (data) => ({
        url: "/api/opportunity-feedbacks/",
        method: "POST",
        data: data,
      }),
    }),
    getFeedbacks: builder.query<any, { opportunity_id: string }>({
      query: ({ opportunity_id }) => ({
        url: "/api/opportunity-feedbacks/",
        method: "GET",
        params: { opportunity_id },
      }),
    }),
    likeFeedback: builder.mutation<void, { feedback_id: string }>({
      query: ({ feedback_id }) => ({
        url: `/api/opportunity-feedback/${feedback_id}/like/`,
        method: "POST",
      }),
    }),

    updateOpportunityFeedback: builder.mutation<any, { feedback_id: string; data: any; learn_serve_opportunity?: string | number }>({
      query: ({ feedback_id, data, learn_serve_opportunity }) => {
        const body = { ...data };
        if (learn_serve_opportunity) {
          body.learn_serve_opportunity = learn_serve_opportunity;
        }
        return {
          url: `/api/opportunity-feedbacks/${feedback_id}/`,
          method: "PATCH",
          data: body,
        };
      },
    }),

    deleteOpportunityFeedback: builder.mutation<void, { feedback_id: string }>({
      query: ({ feedback_id }) => ({
        url: `/api/opportunity-feedbacks/${feedback_id}/`,
        method: "DELETE",
      }),
    }),
    createEvent: builder.mutation({
      query: (data) => ({
        url: "/api/events/",
        method: "POST",
        data: data,
      }),
    }),
    updateEvent: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/api/events/${id}/`,
        method: "PATCH",
        data: formData,
      }),
    }),
    getEventById: builder.query<any, { id: string; passToken?: boolean }>({
      query: ({ id, passToken = true }) => ({
        url: `/api/events/${id}/`,
        method: "GET",
        doNotPassToken: !passToken,
      }),
      keepUnusedDataFor: 0,
    }),
    getAllEvents: builder.query<
      any,
      | {
        page?: number;
        limit?: number;
        event_type?: string;
        search?: string;
        start_date?: string;
        end_date?: string;
        status?: string;
        tags?: string[];
        location?: string;
        gender?: string;
        min_age?: number;
        max_age?: number;
        type?: string;
        participation_type?: string;
        match_my_interest?: boolean;
      }
      | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params) {
          if (params.page) queryParams.append("page", String(params.page || 1));
          if (params.limit)
            queryParams.append("limit", String(params.limit || 10));
          if (params.event_type) queryParams.append("event", params.event_type);
          if (params.search) queryParams.append("search", params.search);
          if (params.start_date)
            queryParams.append("start_date", params.start_date);
          if (params.end_date) queryParams.append("end_date", params.end_date);
          if (params.tags?.length) {
            params.tags.forEach((tag) => queryParams.append("tags", tag));
          }
          if (params.location) queryParams.append("location", params.location);
          if (params.gender) queryParams.append("gender", params.gender);
          if (typeof params.min_age === "number") {
            queryParams.append("min_age", String(params.min_age));
          }
          if (typeof params.max_age === "number") {
            queryParams.append("max_age", String(params.max_age));
          }
          if (params.status) queryParams.append("status", params.status);
          if (params.participation_type)
            queryParams.append("participation_type", params.participation_type);
          if (params.match_my_interest == true) {
            queryParams.append(
              "match_my_interest",
              params.match_my_interest.toString()
            );
          }
        }

        return {
          url: "/api/events/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    registerForEvent: builder.mutation<
      any,
      {
        event: string | number;
        time_slot_id?: string | number;
      }
    >({
      query: (data) => ({
        url: "/api/event-registrations/",
        method: "POST",
        data,
      }),
    }),
    getEventRegistrations: builder.query<
      any,
      {
        event_id: string;
        page?: number;
        limit?: number;
        search?: string;
      }
    >({
      query: ({ event_id, page = 1, limit = 10, search }) => {
        const params = new URLSearchParams();
        params.append("event_id", event_id);
        params.append("page", String(page));
        params.append("limit", String(limit));

        if (search) {
          params.append("search", search);
        }

        return {
          url: `/api/event-registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    downloadEventRegistrations: builder.mutation<
      { downloadUrl: string },
      {
        event_id: string;
        search?: string;
        mark_attendance?: boolean;
      }
    >({
      query: ({ event_id, search, mark_attendance }) => {
        const params = new URLSearchParams();
        params.append("event_id", event_id);
        params.append("download", "true");

        if (search) {
          params.append("search", search);
        }

        if (mark_attendance) {
          params.append("mark_attendance", "true");
        }

        return {
          url: `/api/event-registrations/`,
          method: "GET",
          params: params,
        };
      },
    }),
    contactUs: builder.mutation<any, ContactFormValues>({
      query: (data) => ({
        url: "/api/contact-us/",
        method: "POST",
        data: data,
      }),
    }),
    deleteAllRolesOfOpportunity: builder.mutation<
      void,
      { opportunity_id: number }
    >({
      query: ({ opportunity_id }) => ({
        url: `/api/delete-roles/${opportunity_id}/`,
        method: "DELETE",
      }),
    }),
    getAllProfiles: builder.query<
      any,
      | {
        page?: number;
        limit?: number;
        profile_type?: string;
        search?: string;
        name?: string;
        nickname?: string;
        user_type?: string;
      }
      | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params) {
          if (params.page) queryParams.append("page", String(params.page));
          if (params.limit) queryParams.append("limit", String(params.limit));
          if (params.profile_type)
            queryParams.append("profile_type", params.profile_type);
          if (params.search) queryParams.append("search", params.search);
          if (params.name) queryParams.append("name", params.name);
          if (params.nickname) queryParams.append("nickname", params.nickname);
          if (params.user_type) queryParams.append("user_type", params.user_type);
        }

        return {
          url: "/api/all-profiles/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    getProfileById: builder.query<any, { id: string }>({
      query: ({ id }) => ({
        url: `/api/public-profile/${id}/`,
        method: "GET",
      }),
    }),
    unregisterFromVolunteerOpportunity: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/volunteer-opportunities/${id}/unregister/`,
        method: "DELETE",
      }),
    }),
    unregisterFromEvent: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/events/${id}/unregister/`,
        method: "DELETE",
      }),
    }),
    unregisterFromLearnServeOpportunity: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/learn-serve-opportunities/${id}/unregister/`,
        method: "DELETE",
      }),
    }),
    getAvailableVolunteers: builder.query<
      any,
      {
        opportunity_id: string;
        type?: string;
        search?: string;
        page?: number;
        limit?: number;
      }
    >({
      query: ({
        opportunity_id,
        type = "volunteer",
        search,
        page = 1,
        limit = 5,
      }) => {
        const params = new URLSearchParams();
        params.append("opportunity_id", opportunity_id);
        params.append("type", type);
        if (search) {
          params.append("search", search);
        }
        params.append("page", String(page));
        params.append("limit", String(limit));

        return {
          url: "/api/available-volunteers/",
          method: "GET",
          params,
        };
      },
    }),
    directRegisterVolunteers: builder.mutation<
      any,
      { opportunity_id: string | number; user_ids: number[] }
    >({
      query: (data) => ({
        url: "/api/volunteer-opportunity-registrations/direct-register/",
        method: "POST",
        data: data,
      }),
    }),
    directUnregisterVolunteers: builder.mutation<
      any,
      { opportunity_id: string | number; user_ids: number[] }
    >({
      query: (data) => ({
        url: "/api/volunteer-opportunity-registrations/direct-unregister/",
        method: "POST",
        data: data,
      }),
    }),
    deleteOpportunityImage: builder.mutation<
      any,
      { image_ids: number[]; type: string }
    >({
      query: (data) => ({
        url: "/api/delete-opportunity-image/",
        method: "DELETE",
        data,
      }),
    }),
    getCalendarEvents: builder.query<
      any,
      | {
        time_range?: string;
        start_date?: string;
        end_date?: string;
        search?: string;
      }
      | undefined
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.time_range)
          queryParams.append("time_range", String(params.time_range));
        if (params?.start_date)
          queryParams.append("start_date", String(params.start_date));
        if (params?.end_date)
          queryParams.append("end_date", String(params.end_date));
        if (params?.search) queryParams.append("search", String(params.search));
        return {
          url: "/api/my-calendar/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    getBannerImages: builder.query<any, void>({
      query: () => ({
        url: "/api/banner-images/",
        method: "GET",
      }),
    }),
    likeEventFeedback: builder.mutation({
      query: (data) => ({
        url: `/api/event-feedback-like/`,
        method: "POST",
        data: data,
      }),
    }),
    getEventFeedbacks: builder.query<any, { event_id: string }>({
      query: ({ event_id }) => ({
        url: "/api/event-feedback/",
        method: "GET",
        params: { event_id },
      }),
    }),
    createEventFeedback: builder.mutation({
      query: (data) => ({
        url: "/api/event-feedback/",
        method: "POST",
        data: data,
      }),
    }),
    requestOpportunityDeletion: builder.mutation<
      void,
      { id: string; type: "volunteer" | "learnserve" }
    >({
      query: ({ id, type }) => ({
        url: `/api/opportunities/${id}/request-deletion/`,
        method: "POST",
        data: { type: type.toLowerCase() },
      }),
    }),
    requestEventDeletion: builder.mutation<any, { eventId: string }>({
      query: ({ eventId }) => ({
        url: `/api/events/${eventId}/request-deletion/`,
        method: "POST",
      }),
    }),

    createCommunityPost: builder.mutation({
      query: (data) => ({
        url: "/api/posts/",
        method: "POST",
        data: data,
      }),
    }),
    updateCommunityPost: builder.mutation<
      any,
      { id: string; formData: FormData }
    >({
      query: ({ id, formData }) => ({
        url: `/api/posts/${id}/`,
        method: "PATCH",
        data: formData,
      }),
    }),
    deleteCommunityPost: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/posts/${id}/`,
        method: "DELETE",
      }),
    }),
    getCommunityPost: builder.query<
      any,
      {
        name?: string;
        page?: number;
        limit?: number;
        search?: string;
        start_date?: string;
        end_date?: string;
        type?: string;
        tags?: string[];
      } | void
    >({
      query: (params) => {
        const queryParams = new URLSearchParams();

        if (params) {
          if (params.page) queryParams.append("page", String(params.page));
          if (params.limit) queryParams.append("limit", String(params.limit));
          if (params.search) queryParams.append("search", params.search);
          if (params.start_date)
            queryParams.append("start_date", params.start_date);
          if (params.end_date) queryParams.append("end_date", params.end_date);
          if (params.name) queryParams.append("user", params.name);
          if (params.type == "post") {
            queryParams.append("post", "true");
          }
          if (params.type == "proposing_idea") {
            queryParams.append("proposing_idea", "true");
          }
          if (params.type == "is_funding_required") {
            queryParams.append("is_funding_required", "true");
          }
          if (params.tags?.length) {
            params.tags.forEach((tag) => queryParams.append("tags", tag));
          }
        }
        return {
          url: "/api/posts/",
          method: "GET",
          params: queryParams,
        };
      },
    }),
    getCommunityPostById: builder.query<
      any,
      { id: string; passToken?: boolean }
    >({
      query: ({ id, passToken = true }) => ({
        url: `/api/posts/${id}/`,
        method: "GET",
        doNotPassToken: !passToken,
      }),
      keepUnusedDataFor: 0,
    }),
    likeCommunityPost: builder.mutation({
      query: (data) => ({
        url: `/api/likes/toggle/`,
        method: "POST",
        data: data,
      }),
    }),
    createCommunityPostReply: builder.mutation({
      query: (data) => ({
        url: "/api/replies/",
        method: "POST",
        data: data,
      }),
    }),
    updateReply: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/api/replies/${id}/`,
        method: "PATCH",
        data: formData,
      }),
    }),
    getReplyById: builder.query<any, { id: string }>({
      query: ({ id }) => ({
        url: `/api/replies/${id}/`,
        method: "GET",
      }),
    }),
    deleteReply: builder.mutation<void, string>({
      query: (id) => ({
        url: `/api/replies/${id}/`,
        method: "DELETE",
      }),
    }),
    getCommunityPostReplies: builder.query<any, { post_id: string }>({
      query: ({ post_id }) => ({
        url: "/api/replies/",
        method: "GET",
        params: { post_id },
      }),
    }),
    communityPostContactUs: builder.mutation({
      query: (data) => ({
        url: `/api/posts/${data.post_id}/contact-creator/`,
        method: "POST",
        data: data,
      }),
    }),
    getAchievementsChartData: builder.query<any, void>({
      query: () => ({
        url: "/api/statistics/",
        method: "GET",
      }),
    }),
    getAchievementsTeamsData: builder.query<any, void>({
      query: () => ({
        url: "/api/statistics/top",
        method: "GET",
      }),
    }),
    getUserCertificates: builder.query<any, { user_id: string }>({
      query: ({ user_id }) => ({
        url: `/api/user-certificates/`,
        method: "GET",
        params: { user_id },
      }),
    }),
    getDownloadUrl: builder.query({
      query: (imageId) => ({
        url: `/api/download-url/?image_id=${imageId}`,
        method: "GET",
      }),
    }),
    getEventAttendanceTimeSlots: builder.query<any, string | number>({
      query: (event_id) => ({
        url: `/api/event-time-slots/?event_id=${event_id}`,
        method: "GET",
      }),
      transformResponse: (response) => response,
    }),
    markVolunteerAttendance: builder.mutation<
      any,
      {
        opportunity_id?: string | number;
        event_id?: string | number;
        volunteer_uuid?: string;
        volunteer_ids?: string[];
        attendance_date?: string;
      }
    >({
      query: (data) => ({
        url: "/api/volunteer-attendance/scan/",
        method: "POST",
        data,
      }),
    }),

    // Volunteer Achievement Report (Volunteer Detail)
    getVolunteerDetail: builder.query<
      any, // Accepts both normal and export responses
      { page?: number; limit?: number; download?: boolean }
    >({
      query: ({ page = 1, limit = 10, download }) => {
        let params: Record<string, any> = {};
        if (download) {
          params.download = true;
        } else {
          params = { page, limit };
        }
        return {
          url: "/api/volunteer-detail/",
          method: "GET",
          params,
        };
      },
      // Only transform if not download
      transformResponse: (response: any, _meta, arg) => {
        if (arg.download) return response; // return full response for export
        return response.data;
      },
    }),
    uploadICSFile: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: "/api/upload-ics/",
        method: "POST",
        data: formData,
      }),
    }),
    bulkUpdateScanPermissions: builder.mutation<
      any,
      { user_ids: number[]; is_allowed: boolean; opportunity_id?: number; event_id?: number }
    >({
      query: (data) => ({
        url: "/api/scan-permissions/bulk-update/",
        method: "POST",
        data,
      }),
    }),
    getAllVolunteers: builder.query<
      any,
      { page?: number; limit?: number; search?: string; opportunity_id?: number; event_id?: number }
    >({
      query: ({ page, limit, search, opportunity_id, event_id }) => {
        const params = new URLSearchParams();
        if (page !== undefined) params.append("page", String(page));
        if (limit !== undefined) params.append("limit", String(limit));
        if (search) params.append("search", search);
        if (opportunity_id !== undefined) params.append("opportunity_id", String(opportunity_id));
        if (event_id !== undefined) params.append("event_id", String(event_id));
        return {
          url: "/api/all-volunteers/",
          method: "GET",
          params,
        };
      },
    }),
    getScanPermissionsList: builder.query<
      any,
      {
        opportunity_id?: number;
        event_id?: number;
        search?: string;
        page?: number;
        limit?: number;
        download?: boolean;
      }
    >({
      query: ({ opportunity_id, event_id, search, page, limit, download }) => {
        const params = new URLSearchParams();
        if (opportunity_id !== undefined) params.append("opportunity_id", String(opportunity_id));
        if (event_id !== undefined) params.append("event_id", String(event_id));
        if (search) params.append("search", search);
        if (page !== undefined) params.append("page", String(page));
        if (limit !== undefined) params.append("limit", String(limit));
        if (download !== undefined) params.append("download", String(download));
        return {
          url: "/api/scan-permissions/list/",
          method: "GET",
          params,
        };
      },
    }),
    downloadScanPermissions: builder.mutation<
      { data: { downloadUrl: string } },
      {
        opportunity_id?: string | number;
        event_id?: string | number;
        search?: string;
        download?: boolean;
      }
    >({
      query: ({ opportunity_id, event_id, search, download }) => {
        const params = new URLSearchParams();
        if (opportunity_id !== undefined) params.append("opportunity_id", String(opportunity_id));
        if (event_id !== undefined) params.append("event_id", String(event_id));
        if (download) params.append("download", "true");
        if (search) params.append("search", search);

        return {
          url: `/api/scan-permissions/list/`,
          method: "GET",
          params,
        };
      },
    }),
    // Get posts by tag
    getPostsByTag: builder.query<
      PostTagResponse,
      { tag: string; page?: number; limit?: number }
    >({
      query: ({ tag, page = 1, limit = 5 }) => {
        const params = new URLSearchParams();
        params.append("tag", tag);
        params.append("page", String(page));
        params.append("limit", String(limit));
        
        return {
          url: `/api/posts/by_tag/`,
          method: "GET",
          params,
        };
      },
    }),
    verifyVolunteerReport: builder.mutation<
      { message: string },
      { uuid: string }
    >({
      query: ({ uuid }) => ({
        url: `/api/verify/${uuid}/`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useForgotPasswordMutation,
  useEmailVerificationMutation,
  useResendOtpMutation,
  useChangePasswordMutation,
  usePassSocialInfoMutation,
  useLazyCheckuserQuery,
  useLinkedinLoginMutation,
  useGetAccountInfoQuery,
  useGetVolunteerProfileQuery,
  useUpdateAccountInfoMutation,
  useUpdateVolunteerProfileMutation,
  useGetOrganizerProfileQuery,
  useUpdateOrganizerProfileMutation,
  useGetQRCodeQuery,
  useGetNotificationsQuery,
  useGetUnreadNotificationsCountQuery,
  useCheckLicenseRequirementQuery,
  useMarkNotificationsReadMutation,
  useDeleteNotificationsMutation,
  useCreateSponsersMutation,
  useGetSponsorsQuery,
  useGetDropdownChoicesQuery,
  useGetAllOrganizationsQuery,
  useCreateVolunteerOppurtunityMutation,
  useUpdateVolunteerOpportunityMutation,
  useUpdateVolunteerRegistrationMutation,
  useGetRolesOfOppurtunityQuery,
  useCreateVolunteerOppurtunityRoleMutation,
  useUpdateVolunteerOppurtunityRoleMutation,
  useGetVolunteerOppurtunityRoleByIdQuery,
  useDeleteVolunteerOppurtunityRoleMutation,
  useGetOpportunitiesListQuery,
  useGetOpportunityByIdQuery,
  useCreateLearnServeOpportunityMutation,
  useGetFaqsQuery,
  useGetOpportunityTimeSlotsQuery,
  useGetTimeSlotsQuery,
  useGetConsultationTimeSlotsQuery,
  useCreateTimeSlotMutation,
  useUpdateTimeSlotMutation,
  useDeleteTimeSlotMutation,
  useRegisterForVolunteerOpportunityMutation,
  useRegisterForLearnServeOpportunityMutation,
  useGetLearnServeOpportunitiesListQuery,
  useGetVolunteerRegistrationsQuery,
  useDownloadVolunteerRegistrationsMutation,
  useGetTeamsQuery,
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useDeleteTeamMutation,
  useGetTeamByIdQuery,
  useGetAllOpportunitiesQuery,
  useGetUserOpportunitiesQuery,
  useGetLearnServeOpportunityByIdQuery,
  useUpdateLearnServeOpportunityMutation,
  useGetLearnServeRegistrationsQuery,
  useDownloadLearnServeRegistrationsMutation,
  useUpdateLearnServeRegistrationMutation,
  useDeleteLearnServeRegistrationMutation,
  useUpdateLearnServeAttendanceMutation,
  useDeleteLearnServeRegistrationByOpportunityMutation,
  useCreateFeedbackMutation,
  useGetFeedbacksQuery,
  useLikeFeedbackMutation,
  useSaveToCalendarMutation,
  useCreateEventMutation,
  useUpdateEventMutation,
  useGetEventByIdQuery,
  useGetAllEventsQuery,
  useRegisterForEventMutation,
  useGetEventRegistrationsQuery,
  useDownloadEventRegistrationsMutation,
  useContactUsMutation,
  useDeleteAllTimeSlotMutation,
  useDeleteAllRolesOfOpportunityMutation,
  useGetAllProfilesQuery,
  useGetProfileByIdQuery,
  useUnregisterFromVolunteerOpportunityMutation,
  useUnregisterFromEventMutation,
  useGetAvailableVolunteersQuery,
  useDirectRegisterVolunteersMutation,
  useDirectUnregisterVolunteersMutation,
  useDeleteOpportunityImageMutation,
  useGetCalendarEventsQuery,
  useLikeEventFeedbackMutation,
  useGetEventFeedbacksQuery,
  useCreateEventFeedbackMutation,
  useUnregisterFromLearnServeOpportunityMutation,
  useRequestOpportunityDeletionMutation,
  useRequestEventDeletionMutation,
  useCreateCommunityPostMutation,
  useGetCommunityPostQuery,
  useGetCommunityPostByIdQuery,
  useLikeCommunityPostMutation,
  useCreateCommunityPostReplyMutation,
  useGetCommunityPostRepliesQuery,
  useCommunityPostContactUsMutation,
  useGetBannerImagesQuery,
  useUpdateCommunityPostMutation,
  useDeleteCommunityPostMutation,
  useGetAchievementsChartDataQuery,
  useGetAchievementsTeamsDataQuery,
  useGetUserCertificatesQuery,
  useUpdateReplyMutation,
  useDeleteReplyMutation,
  useGetReplyByIdQuery,
  useGetDownloadUrlQuery,
  useLazyGetDownloadUrlQuery,
  useGetEventAttendanceTimeSlotsQuery,
  useMarkVolunteerAttendanceMutation,
  useGetVolunteerDetailQuery,
  useLazyGetVolunteerDetailQuery,
  useUploadICSFileMutation,
  useBulkUpdateScanPermissionsMutation,
  useGetAllVolunteersQuery,
  useGetScanPermissionsListQuery,
  useDownloadScanPermissionsMutation,
  useGetPostsByTagQuery,
  useUpdateOpportunityFeedbackMutation,
  useDeleteOpportunityFeedbackMutation,
  useUpdateEventFeedbackMutation,
  useDeleteEventFeedbackMutation,
  useVerifyVolunteerReportMutation,
  useUpdateLearnServeOpportunityImagesMutation,
  useUpdateVolunteerOpportunityImagesMutation,
  useUpdateOrganizerDocumentsMutation,
} = authService;
