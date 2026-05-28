import { ApiResponse } from "./commonTypes";

// Define the interface for the Login Page
export interface LoginValues {
  email?: string;
  password?: string;
  rememberMe?: boolean;
  is_opportunity?: boolean;
}

// Define the interface for the Language Selection
export interface Preference {
  language: string;
}

export interface IndividualAccountFormValues {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  country_code: string;
  phone_number: string;
  nickname: string;
  birth_year?: string;
  gender: string;
  termsAccepted?: boolean;
  dob?: string;
  civil_id?: string;
  nationality?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_country_code?: string;
  emergency_contact_civil_id?: string;
  emergency_contact_relationship?: string;
}

export interface SocialMedia {
  platform: string;
  link: string;
}

export interface IndividualAccountFormSocialInfoValues {
  nickname?: string;
  company_name?: string
  occupation?: string;
  phone_number?: string;
  experience_field?: string;
  _interests?: string[];
  health_concerns?: string;
  birth_year?: string;
  gender?: string;
  socialMedia?: SocialMedia[];
  sector?: string;
  is_public?: boolean;
  country_code?: string;
  termsAccepted?: boolean;
  dob?: string;
  civil_id?: string;
  nationality?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  emergency_contact_country_code?: string;
  emergency_contact_civil_id?: string;
  emergency_contact_relationship?: string;
  first_name?: string;
  last_name?: string;
}


export interface resetPasswords {
  password: string;
  confirmPassword: string;
  email?: string;
  token?: string;
}

// Define types for form values
export interface OrganizerAccountFormValues {
  first_name?: string;
  organizer_type?: string;
  email?: string;
  password?: string;
  phone_number?: string;
  country_code?: string;
  documents?: File[];
  license_number?: string;
  company_name?: string;
  nickname?: string;
  address?: "",
  latitude?: string;
  longitude?: string;
  termsAccepted?: boolean;
}

export interface OrganizerAccountFormSocialInfoValues extends OrganizerAccountFormValues {
  social_media_provider?: "google" | "linkedin";
  social_media_id?: string | null;
  social_profile_pic_url?: string | null;
}

// Define API response structure for passInfo
export type PassInfoResponse = ApiResponse<{
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    social_profile_pic_url: string | null;
    social_media_id: string | null;
    social_media_provider: "google" | "linkedin";
    user_type: "individual" | "organization";
    manual_id: string;
    is_new_user: boolean;
    is_verified: boolean | null;
    organization?: {
      id: number;
      organization_status: "pending" | "approved" | "rejected";
    };
    token: string;
  };
}>;


// Define User Data to be sent
export interface PassInfoRequest {
  email?: string;
  first_name?: string;
  last_name?: string;
  social_media_provider?: "google" | "linkedin";
  user_type?: "volunteer" | "organization" | null;
  gender?: string;
  social_media_id?: string | null;
  social_profile_pic_url?: string | null;
  access_token?: string;
  documents?: File[];
  registration_number?: string;
  registration_type?: string;
  license_number?: string;
  organizer_type?: string;
  phone_number?: string;
  socialMedia?: SocialMedia[];
  field?: string;
  company_name?: string;
}

export interface VolunteerProfile {
  nickname: string | null;
  occupation: string | null;
  experience: string | null;
  health_concerns: 'yes' | 'no' | string | null;
  _interests: string[];
  is_public: boolean;
  gender: string | null;
  nationality: string | null;
  dob: string | null;
  civil_id: string | null;
  instagram_link: string | null;
  whatsapp_link: string | null;
  linkedin_link: string | null;
  facebook_link: string | null;
  twitter_link: string | null;
}

export interface OrganizerProfile {
  company_name: string | null;
  nickname: string | null;
  sector: string | null;
  organizer_type?: string | null;
  _interests: string[];
  user_type: string | null;
  instagram_link: string | null;
  whatsapp_link: string | null;
  linkedin_link: string | null;
  facebook_link: string | null;
  twitter_link: string | null;
  license_number?: string | null;
}


export interface QRCodeData {
  qr_code_url: string;
  name: string;
  manual_id: string;
  volunteer_id: number;
}

export interface NotificationData {
  id: number;
  message_en: string;
  message_ar: string;
  title_en: string;
  title_ar: string;
  is_read: boolean;
  created_at: string;
  is_deleted: boolean;
  deleted_at: string | null;
}

export interface UnreadNotificationCount {
  unread_count: number;
}

export interface NotificationResponse {
  status: string;
  code: number;
  message_en: string;
  message_ar: string;
  data: NotificationData[];
  meta: Record<string, any>;
  unread_count: number;
}

export interface FAQData {
  id: number;
  question_en: string;
  question_ar: string;
  answer_en: string;
  answer_ar: string;
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
  deleted_at: string | null;
}

export interface FAQResponse {
  status: string;
  code: number;
  message: string;
  data: FAQData[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
    timestamp: string;
  };
}



export interface LearnServeRegistrationRequest {
  opportunity: string | number;
}

export interface LearnServeRegistrationResponse {
  status: string;
  code: number;
  message_en: string;
  message_ar: string;
  data: {
    id: number;
    opportunity: number;
    user: number;
    created_at: string;
    updated_at: string;
  };
}

export interface ConsultationTimeSlot {
  id: number;
  opportunity: number;
  date: string;
  start_time: string;
  end_time: string;
  participants_needed: number;
  created_at: string;
  updated_at: string;
}

export interface ConsultationTimeSlotsResponse {
  status: string;
  code: number;
  message: string;
  data: ConsultationTimeSlot[];
  meta: {
    remaining_participants: number;
  };
}

export interface ConsultationTimeSlotRegistrationRequest {
  time_slot: number;
  opportunity: number | string;
}

export interface ConsultationTimeSlotRegistrationResponse {
  status: string;
  code: number;
  message: string;
  data: {
    id: number;
    time_slot: number;
    opportunity: number;
    user: number;
    created_at: string;
    updated_at: string;
  };
}

export interface LearnServeRegisteredUser {
  id: number;
  full_name: string;
  user_email: string;
  user_contact_number: string;
  user: {
    id: number;
    profile_pic: string;
  };
  time_slot: {
    id: number;
    date: string;
    start_time: string;
    end_time: string;
  };
  is_attended: boolean;
  created_at: string;
  updated_at: string;
}

export interface LearnServeRegistrationsResponse {
  status: string;
  code: number;
  message_en: string;
  message_ar: string;
  data: LearnServeRegisteredUser[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
  };
}

export interface ContactFormValues {
  name_en: string;
  name_ar?: string;
  email: string;
  message_en: string;
  message_ar?: string;
  primary_language: string;
}

// For Achievement Reports API integration
export interface Opportunity {
  title_en: string;
  title_ar: string;
  year: number;
}

export interface OpportunitiesResponse {
  status: string;
  code: number;
  message_en: string;
  message_ar: string;
  data: Opportunity[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
    timestamp: string;
  };
}

export interface VolunteerDetailData {
  full_name: string;
  qr_code_url: string;
  opportunities: OpportunitiesResponse;
  total_volunteer_hours: number;
  total_opportunities: number;
  total_certificates: number;
  opportunities_organized: number;
}

// Interface for Post Tag search
export interface PostTagResponse {
  status: string;
  code: number;
  message_en: string;
  message_ar: string;
  data: {
    id: number;
    user: {
      id: number;
      username: string;
      email: string;
      user_type: string;
      first_name: string;
      last_name: string;
      full_name: string;
      profile_pic: string | null;
      country_code: string;
      phone_number: string;
      nationality: string;
      instagram_link: string | null;
      whatsapp_link: string | null;
      linkedin_link: string | null;
      facebook_link: string | null;
      twitter_link: string | null;
      gender_display: {
        id: number;
        choice_type: string;
        value_en: string;
        value_ar: string;
      };
      is_public: boolean;
      user_contact_number: string;
    };
    title_en: string;
    title_ar: string;
    idea_text_en: string;
    idea_text_ar: string;
    primary_language: string;
    post_images: Array<{
      id: string;
      image: string;
    }>;
    proposing_idea: boolean;
    needs_support: boolean;
    is_funding_required: boolean;
    replies: any[];
    likes_count: number;
    is_liked: boolean;
    replies_count: number;
    is_creator: boolean;
    is_displayed: boolean;
    tags: Array<{
      id: number;
      name: string;
    }>;
    created_at: string;
    updated_at: string;
    mentioned_users: any[];
  }[];
  meta: {
    pagination: {
      page: number;
      limit: number;
      total: number;
      total_pages: number;
    };
    timestamp: string;
  };
}