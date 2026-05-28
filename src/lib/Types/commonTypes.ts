export interface ErrorResponse {
  message: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  meta?: Record<string, unknown>; // Use 'unknown' to allow flexible metadata
}

export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  profile_pic: string | null;
  social_media_id: string | null;
  social_media_provider: "google" | "linkedin";
  user_type: "individual" | "organization";
  manual_id: string;
  is_new_user: boolean;
  is_verified: boolean | null;
  organization?: Organization;
  token: string;
}

export interface Organization {
  id: number;
  organization_status: "pending" | "approved" | "rejected";
}

export interface ChoiceItem {
  id: number;
  choice_type: string;
  value_en: string;
  value_ar: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface LearnServeOpportunityData {
  id: string | number;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  after_completed_images_count: number;
  due_date: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  latitude: number;
  longitude: number;
  location_en: string;
  location_ar: string;
  link?: string | null;
  from_age: number;
  to_age: number;
  format_display: {
    id: string | number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  learning_type_display: {
    id: string | number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  certificate_type_display?: {
    id: string | number;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  participants_needed: number;
  registered_volunteers_count: number;
  is_creator: boolean;
  is_registered?: boolean;
  is_saved_to_calendar?: boolean;
  is_attended: boolean;
  opportunity_type: string;
  opportunity_status: string;
  approval_status: string;
  primary_language: string;
  gender_display: {
    id: string;
    value_en: string;
    value_ar: string;
  };
  is_calendar: boolean;
  is_kuwaitis : boolean;
  format: string;
  all_registered_user?: Array<{
    id: number;
    email: string;
  }>;
  opportunity_images: {
    id: number;
    image: string;
    is_after_completed: boolean;
  }[];
  opportunity_sponsor_images: {
    id: number;
    image: string;
    organization: number;
    position: number;
  }[];
  created_by: {
    id?: number;
    username?: string;
    email?: string;
    user_type?: string;
    first_name?: string;
    last_name?: string;
    full_name?: string;
    profile_pic?: string | null;
    phone_number?: string;
    nationality?: string | null;
    instagram_link?: string | null;
    whatsapp_link?: string | null;
    linkedin_link?: string | null;
    facebook_link?: string | null;
    twitter_link?: string | null;
    gender_display?: {
      id: string;
      value_en: string;
      value_ar: string;
    };
    is_public?: boolean;
  };
  interest_display: {
    id: string | number;
    value_en: string;
    value_ar: string;
  }[];
  prerequisites?: string;
}

export interface VolunteerOpportunityData {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  after_completed_images_count: number;
  due_date: string;
  start_date: string;
  registration_link: string;
  end_date: string;
  start_time: string;
  end_time: string;
  latitude: number;
  longitude: number;
  location_en: string;
  location_ar: string;
  gender_display: {
    id: string;
    value_en: string;
    value_ar: string;
  };
  participants_needed: number;
  registered_volunteers_count: number;
  is_urgent: boolean;
  volunteer_hours_per_day: number;
  is_interview_needed: boolean;
  is_creator: boolean;
  is_saved_to_calendar: boolean;
  is_public: boolean;
  is_registered: boolean;
  from_age: number;
  to_age: number;
  is_supports_disabled: boolean;
  is_kuwaitis : boolean;
  is_relief : boolean;
  opportunity_type: string;
  opportunity_status: string;
  total_roles: number;
  all_registered_user?: Array<{
    id: number;
    email: string;
  }>;
  opportunity_images: {
    id: number;
    image: string;
    is_after_completed: boolean;
  }[];
  opportunity_sponsor_images: {
    id: number;
    image: string;
    organization: number;
    position: number;
  }[];
  created_by: {
    id: number;
    profile_pic?: string;
    full_name?: string;
    facebook_link?: string | null;
    instagram_link?: string | null;
    twitter_link?: string | null;
    whatsapp_link?: string | null;
    linkedin_link?: string | null;
    gender_display?: {
      id: string;
      value_en: string;
      value_ar: string;
    };
    is_public?: boolean;
    user_type?: string;
  };
  interest_display: {
    id: string;
    value_en: string;
    value_ar: string;
  }[];
  venue?: {
    location: {
      latitude: string;
      longitude: string;
      address_ar: string;
      address_en: string;
    };
  };
  has_scan_permission?: boolean;
  manual_tracking?: boolean;
  primary_language?: string;
}

export interface EventData {
  id: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  due_date: string;
  start_date: string;
  end_date: string;
  from_age: number;
  to_age: number;
  start_time: string;
  end_time: string;
  registration_required: boolean;
  paid_registration: boolean;
  registration_fee: string;
  registered_volunteers_count: string;
  latitude: number;
  longitude: number;
  location_en: string;
  location_ar: string;
  is_attended: boolean;
  participants_needed: number;
  is_creator: boolean;
  volunteer_hours_per_day: number;
  registration_link: string;
  participation_type_display: {
    id: string;
    choice_type: string;
    value_en: string;
    value_ar: string;
  };
  is_registered: boolean;
  event_type: string;
  event_images: {
    id: number;
    image: string;
    is_after_completed: boolean;
  }[];
  gender_display: {
    id: string;
    value_en: string;
    value_ar: string;
  };
  attendance_type_display: {
    id: string;
    value_en: string;
    value_ar: string;
  };
  event_sponsor_images: {
    id: number;
    image: string;
    organization: number;
    position: number;
  }[];
  created_by: {
    id: string;
    profile_pic?: string;
    full_name?: string;
    facebook_link?: string | null;
    instagram_link?: string | null;
    twitter_link?: string | null;
    whatsapp_link?: string | null;
    linkedin_link?: string | null;
    is_public?: boolean;
  };
  interest_display: {
    id: string;
    value_en: string;
    value_ar: string;
  }[];
  event_type_display: {
    choice_type: string;
    id: string;
    value_ar: string;
    value_en: string;
  };
  is_saved_to_calendar: boolean;
  event_status?: string;
  view_count?: number;
  has_scan_permission?: boolean;
  manual_tracking?: boolean;
  primary_language?: string;
}

export interface UserDetails {
  id: number;
  first_name: string;
  last_name: string;
  profile_pic: string;
  gender_display: {
    id: string;
    value_en: string;
    value_ar: string;
  };
  user_type?: "volunteer" | "organization";
}

export interface UserProfile {
  id: number;
  dob: string;
  email: string;
  user_details: UserDetails;
  is_public?: boolean;
  nickname?: string;
}