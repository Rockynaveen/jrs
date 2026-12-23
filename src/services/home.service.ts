import apiClient, { API_BASE_URL, cachedGet } from "@/services/api";
import { apiConfig } from "@/config/api.config";
import { resolveBackendImageUrl } from "@/lib/utils";

import type {
  TopBarApiResponse,
  TopBarData,
  TopBarPhone,
  NewsTickerApiResponse,
  HomeBannerApiResponse,
  FeaturesApiResponse,
  StatsApiResponse,
  HeroSliderApiResponse,
  AcademicProgramsApiResponse,
  AdmissionEnquiryPayload,
  AdmissionEnquiryResponse,
  AdmissionEnquiryOptionsResponse,
  AdmissionBrochureData,
  AdmissionPopupData,
  BreadcrumbBannerItem,
  BeyondClassroomsApiResponse,
  BeyondClassroomResponse,
  BeyondClassroomCtaData,
  NccApiResponse,
  NccTrainingHighlightsApiResponse,
  NccActivitiesApiResponse,
  EventsApiResponse,
  FacilitiesApiResponse,
  AboutApiResponse,
  VisionMissionApiResponse,
  CampusTourApiResponse,
  WhyChooseApiResponse,
  PtaMembersApiResponse,
  ChairmanApiResponse,
  PrincipalApiResponse,
  EducationalSocietyMember,
  SchoolManagementCommitteeMember,
  MandatoryDisclosureData,
  AcademicJourneysApiResponse,
  CoursesOfferedApiResponse,
  TeachingOverviewData,
  CareerBenefitItem,
  CareerHowToApplyData,
  ContactDetailsData,
  AdmissionFaqItem,
  AdmissionCriterionItem,
  AdmissionProcessStepItem,
  EventsPageCategory,
  NewsMediaItem,
  PhotoGalleryItem,
  VideoGalleryItem,
  Campus360ApiResponse,
  ContactInquiryPayload,
  ContactInquiryResponse,
} from "@/types/home.types";

function normalizeTopBarPhone(
  value: unknown,
  highlightColor?: string
): TopBarPhone | undefined {
  if (!value) return undefined
  if (typeof value === 'object' && value !== null) {
    const obj = value as Partial<TopBarPhone>
    if (typeof obj.label === 'string' && obj.label.trim()) {
      const digits = obj.label.replace(/[^\d+]/g, '')
      const fallbackHref = digits
        ? `tel:${digits.startsWith('+') ? digits : `+${digits}`}`
        : ''
      return {
        label: obj.label.trim(),
        href: typeof obj.href === 'string' && obj.href.trim() ? obj.href.trim() : fallbackHref,
        highlight_color: obj.highlight_color || highlightColor,
      }
    }
    return undefined
  }
  if (typeof value === 'string' && value.trim()) {
    const label = value.trim()
    const digits = label.replace(/[^\d+]/g, '')
    if (!digits) return undefined
    const href = `tel:${digits.startsWith('+') ? digits : `+${digits}`}`
    return {
      label,
      href,
      highlight_color: highlightColor,
    }
  }
  return undefined
}

function normalizeTopBarData(raw: any): TopBarData {
  if (!raw || typeof raw !== 'object') {
    return { is_active: false }
  }

  const phone = normalizeTopBarPhone(raw.phone, '#e31e24')
  const phone2 = normalizeTopBarPhone(raw.phone_2, '#e31e24')
  const phones =
    Array.isArray(raw.phones) && raw.phones.length > 0
      ? raw.phones
          .map((item: unknown) => normalizeTopBarPhone(item, '#e31e24'))
          .filter((item: TopBarPhone | undefined): item is TopBarPhone => Boolean(item))
      : [phone, phone2].filter((item: TopBarPhone | undefined): item is TopBarPhone => Boolean(item))

  let email: TopBarData['email']
  if (raw.email && typeof raw.email === 'object' && typeof raw.email.label === 'string') {
    const label = raw.email.label.trim()
    if (label) {
      email = {
        label,
        href: typeof raw.email.href === 'string' && raw.email.href.trim()
          ? raw.email.href.trim()
          : `mailto:${label}`,
      }
    }
  } else if (typeof raw.email === 'string' && raw.email.trim()) {
    const trimmedEmail = raw.email.trim()
    email = { label: trimmedEmail, href: `mailto:${trimmedEmail}` }
  }

  let affiliation: TopBarData['affiliation']
  if (raw.affiliation && typeof raw.affiliation === 'object' && typeof raw.affiliation.label === 'string') {
    const label = raw.affiliation.label.trim()
    if (label) affiliation = { label }
  } else if (typeof raw.cbse_affiliation_text === 'string' && raw.cbse_affiliation_text.trim()) {
    affiliation = { label: raw.cbse_affiliation_text.trim() }
  }

  let schoolProspectus: TopBarData['school_prospectus']
  if (raw.school_prospectus && typeof raw.school_prospectus === 'object') {
    const rawUrl = typeof raw.school_prospectus.url === 'string' ? raw.school_prospectus.url.trim() : ''
    const resolvedUrl = resolveBackendImageUrl(rawUrl, API_BASE_URL, '')
    if (resolvedUrl) {
      schoolProspectus = {
        label: raw.school_prospectus.label?.trim() || 'School Prospectus',
        url: resolvedUrl,
        is_file: Boolean(raw.school_prospectus.is_file),
      }
    }
  } else {
    const rawUrl =
      (typeof raw.prospectus_url === 'string' && raw.prospectus_url.trim()) ||
      (typeof raw.prospectus_file === 'string' && raw.prospectus_file.trim()) ||
      ''
    const resolvedUrl = resolveBackendImageUrl(rawUrl, API_BASE_URL, '')
    if (resolvedUrl) {
      schoolProspectus = {
        label:
          typeof raw.prospectus_title === 'string' && raw.prospectus_title.trim()
            ? raw.prospectus_title.trim()
            : 'School Prospectus',
        url: resolvedUrl,
        is_file: Boolean(raw.prospectus_file && !raw.prospectus_url),
      }
    }
  }

  return {
    phone,
    phone_2: phone2,
    phones,
    email,
    affiliation,
    school_prospectus: schoolProspectus,
    is_active: raw.is_active === true || raw.is_active === 1,
  }
}

const CONFIG_CACHE_TTL_MS = 5 * 60 * 1000;
const CONFIG_STALE_TTL_MS = 15 * 60 * 1000;
const SHORT_CACHE_TTL_MS = 60 * 1000;
const SHORT_STALE_TTL_MS = 5 * 60 * 1000;

// Get Top Bar
export const getTopBar = async (): Promise<TopBarApiResponse> => {
  const payload = await cachedGet<any>(apiConfig.home.topBar, {
    ttlMs: CONFIG_CACHE_TTL_MS,
    staleMs: CONFIG_STALE_TTL_MS,
  });
  return {
    ...payload,
    data: normalizeTopBarData(payload?.data),
  };
};

// Get News Ticker
export const getNewsTicker = async (): Promise<NewsTickerApiResponse> => {
  try {
    return await cachedGet<NewsTickerApiResponse>(apiConfig.home.newsTicker, {
      ttlMs: SHORT_CACHE_TTL_MS,
      staleMs: SHORT_STALE_TTL_MS,
    });
  } catch (error) {
    // When backend endpoint returns 500 or is unavailable, return empty list gracefully
    console.warn('News ticker API temporarily unavailable:', error);
    return { success: false, count: 0, data: [] };
  }
};

// Get Home Banner
export const getHomeBanner = async (): Promise<HomeBannerApiResponse> => {
  return cachedGet<HomeBannerApiResponse>(apiConfig.home.homeBanner);
};

// Get All Breadcrumb Banners (deduplicated + cached across page reloads)
export const getBreadcrumbBanners = async (slug?: string): Promise<BreadcrumbBannerItem[]> => {
  try {
    const payload = await cachedGet<{ data?: BreadcrumbBannerItem[] }>(
      apiConfig.home.breadcrumbBanners,
      {
        params: slug ? { slug } : undefined,
        ttlMs: CONFIG_CACHE_TTL_MS,
        staleMs: CONFIG_STALE_TTL_MS,
      }
    );
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Single Breadcrumb Banner by Page Slug
export const getBreadcrumbBannerBySlug = async (
  slug: string
): Promise<BreadcrumbBannerItem | null> => {
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return null;

  const list = await getBreadcrumbBanners();
  const matchedFromAll = list.find(
    (item) => item.page_slug?.trim().toLowerCase() === normalized
  );
  if (matchedFromAll) return matchedFromAll;

  // Avoid a redundant second network call when the full list already loaded
  if (list.length > 0) return null;

  const filteredList = await getBreadcrumbBanners(slug);
  return (
    filteredList.find((item) => item.page_slug?.trim().toLowerCase() === normalized) ?? null
  );
};

// Get Features
export const getFeatures = async (): Promise<FeaturesApiResponse> => {
  return cachedGet<FeaturesApiResponse>(apiConfig.home.features);
};

// Get Stats
export const getStats = async (): Promise<StatsApiResponse> => {
  return cachedGet<StatsApiResponse>(apiConfig.home.stats);
};

// Get Hero Slider
export const getHeroSlider = async (): Promise<HeroSliderApiResponse> => {
  return cachedGet<HeroSliderApiResponse>(apiConfig.home.heroSlider);
};

// Get Academic Programs
export const getAcademicPrograms = async (): Promise<AcademicProgramsApiResponse> => {
  return cachedGet<AcademicProgramsApiResponse>(apiConfig.home.academicPrograms);
};

// Submit Admission Enquiry
export const submitAdmissionEnquiry = async (
  payload: AdmissionEnquiryPayload
): Promise<AdmissionEnquiryResponse> => {
  const response = await apiClient.post(apiConfig.home.admissionEnquiries, payload);
  return response.data;
};

// Get Admission Enquiry Options
export const getAdmissionEnquiryOptions = async (): Promise<AdmissionEnquiryOptionsResponse> => {
  return cachedGet<AdmissionEnquiryOptionsResponse>(apiConfig.home.admissionEnquiryOptions, {
    ttlMs: CONFIG_CACHE_TTL_MS,
    staleMs: CONFIG_STALE_TTL_MS,
  });
};

// Get Admission Brochure
export const getAdmissionBrochure = async (): Promise<AdmissionBrochureData | null> => {
  try {
    const payload = await cachedGet<{ data?: AdmissionBrochureData | null }>(
      apiConfig.home.admissionBrochure,
      {
        ttlMs: CONFIG_CACHE_TTL_MS,
        staleMs: CONFIG_STALE_TTL_MS,
      }
    );
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get Admission Popup
export const getAdmissionPopup = async (): Promise<AdmissionPopupData | null> => {
  try {
    const payload = await cachedGet<{ success?: boolean; data?: AdmissionPopupData | null }>(
      apiConfig.home.admissionPopup,
      {
        ttlMs: SHORT_CACHE_TTL_MS,
        staleMs: SHORT_STALE_TTL_MS,
      }
    );
    if (payload?.success === false) {
      return null;
    }
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get Admission FAQs
export const getAdmissionFaqs = async (): Promise<AdmissionFaqItem[]> => {
  try {
    const payload = await cachedGet<{ data?: AdmissionFaqItem[] }>(apiConfig.home.admissionFaqs);
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Admission Criteria
export const getAdmissionCriteria = async (): Promise<AdmissionCriterionItem[]> => {
  try {
    const payload = await cachedGet<{ data?: AdmissionCriterionItem[] }>(
      apiConfig.home.admissionCriteria
    );
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Admission Process Steps
export const getAdmissionProcess = async (): Promise<AdmissionProcessStepItem[]> => {
  try {
    const payload = await cachedGet<{ data?: AdmissionProcessStepItem[] }>(
      apiConfig.home.admissionProcess
    );
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Beyond Classrooms
export const getBeyondClassrooms = async (): Promise<BeyondClassroomResponse> => {
  try {
    return await cachedGet<BeyondClassroomResponse>(apiConfig.home.beyondClassrooms);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'Beyond classrooms not found',
        count: 0,
        total: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get Beyond Classroom CTA Banner
export const getBeyondClassroomCta = async (): Promise<BeyondClassroomCtaData | null> => {
  try {
    const payload = await cachedGet<{ data?: BeyondClassroomCtaData | BeyondClassroomCtaData[] | null }>(
      apiConfig.home.beyondClassroomCta
    );
    const raw = payload?.data;
    if (Array.isArray(raw)) {
      return raw[0] ?? null;
    }
    return raw ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get Events
export const getEvents = async (): Promise<EventsApiResponse> => {
  return cachedGet<EventsApiResponse>(apiConfig.home.events);
};

// Get Events Page Data (categories, sub-tabs, images, videos)
export const getEventsPage = async (): Promise<EventsPageCategory[]> => {
  try {
    const payload = await cachedGet<{ data?: EventsPageCategory[] }>(apiConfig.home.eventsPage);
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Single Events Page Category by Slug
export const getEventsPageBySlug = async (slug: string): Promise<EventsPageCategory | null> => {
  try {
    const payload = await cachedGet<{ data?: EventsPageCategory | null }>(
      apiConfig.home.eventsPageBySlug(slug)
    );
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get News & Media Items
export const getNewsMedia = async (type: string = 'latest'): Promise<NewsMediaItem[]> => {
  try {
    const payload = await cachedGet<{ data?: NewsMediaItem[] }>(apiConfig.home.newsMedia, {
      params: { type },
    });
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Photo Gallery Items
export const getPhotoGallery = async (): Promise<PhotoGalleryItem[]> => {
  try {
    const payload = await cachedGet<{ data?: PhotoGalleryItem[] }>(apiConfig.home.photoGallery);
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Video Gallery Items
export const getVideoGallery = async (): Promise<VideoGalleryItem[]> => {
  try {
    const payload = await cachedGet<{ data?: VideoGalleryItem[] }>(apiConfig.home.videoGallery);
    return Array.isArray(payload?.data) ? payload.data : [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get 360 Campus Album & Images
export const getCampus360 = async (): Promise<Campus360ApiResponse> => {
  try {
    return await cachedGet<Campus360ApiResponse>(apiConfig.home.campus360);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: '360 campus gallery not found',
        album: null,
        count: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get Facilities
export const getFacilities = async (): Promise<FacilitiesApiResponse> => {
  try {
    return await cachedGet<FacilitiesApiResponse>(apiConfig.home.facilities);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'Facilities not found',
        count: 0,
        total: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get About
export const getAbout = async (): Promise<AboutApiResponse> => {
  try {
    return await cachedGet<AboutApiResponse>(apiConfig.home.about);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return error.response?.data || { success: false, data: null };
    }
    throw error;
  }
};

// Get Vision & Mission
export const getVisionMission = async (): Promise<VisionMissionApiResponse> => {
  return cachedGet<VisionMissionApiResponse>(apiConfig.home.visionMission);
};

// Get Campus Tour
export const getCampusTour = async (): Promise<CampusTourApiResponse> => {
  return cachedGet<CampusTourApiResponse>(apiConfig.home.campusTour);
};

// Get Why Choose Us
export const getWhyChoose = async (): Promise<WhyChooseApiResponse> => {
  return cachedGet<WhyChooseApiResponse>(apiConfig.home.whyChoose);
};

// Get PTA Members
export const getPtaMembers = async (): Promise<PtaMembersApiResponse> => {
  return cachedGet<PtaMembersApiResponse>(apiConfig.home.ptaMembers);
};

// Get Chairman
export const getChairman = async (): Promise<ChairmanApiResponse> => {
  return cachedGet<ChairmanApiResponse>(apiConfig.home.chairman);
};

// Get Principal
export const getPrincipal = async (): Promise<PrincipalApiResponse> => {
  try {
    return await cachedGet<PrincipalApiResponse>(apiConfig.home.principal);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return error.response?.data || { success: false, data: null };
    }
    throw error;
  }
};

// Get Educational Society
export const getEducationalSociety = async (): Promise<EducationalSocietyMember[]> => {
  const payload = await cachedGet<{ data?: EducationalSocietyMember[] }>(
    apiConfig.home.educationalSociety
  );
  return payload?.data ?? [];
};

// Get School Management Committee
export const getSchoolManagementCommittee = async (): Promise<SchoolManagementCommitteeMember[]> => {
  const payload = await cachedGet<{ data?: SchoolManagementCommitteeMember[] }>(
    apiConfig.home.schoolManagementCommittee
  );
  return payload?.data ?? [];
};

// Get Mandatory Disclosure
export const getMandatoryDisclosure = async (): Promise<MandatoryDisclosureData> => {
  const payload = await cachedGet<{ data: MandatoryDisclosureData }>(
    apiConfig.home.mandatoryDisclosure
  );
  return payload.data;
};

// Get Academic Journeys
export const getAcademicJourneys = async (): Promise<AcademicJourneysApiResponse> => {
  try {
    return await cachedGet<AcademicJourneysApiResponse>(apiConfig.home.academicJourneys);
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'Academic journeys not found',
        count: 0,
        total: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get Courses Offered
export const getCoursesOffered = async (): Promise<CoursesOfferedApiResponse> => {
  try {
    return await cachedGet<CoursesOfferedApiResponse>(apiConfig.home.coursesOffered, {
      skipCache: true,
    });
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'Courses offered not found',
        data: null,
        counts: { classes: 0, streams: 0, total: 0 },
      };
    }
    throw error;
  }
};

// Get NCC Section Data
export const getNcc = async (): Promise<NccApiResponse> => {
  try {
    return await cachedGet<NccApiResponse>(apiConfig.home.ncc, {
      skipCache: true,
    });
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'NCC section not found',
        data: null,
      };
    }
    throw error;
  }
};

// Get NCC Training Highlights
export const getNccTrainingHighlights = async (): Promise<NccTrainingHighlightsApiResponse> => {
  try {
    return await cachedGet<NccTrainingHighlightsApiResponse>(apiConfig.home.nccTrainingHighlights, {
      skipCache: true,
    });
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'NCC training highlights not found',
        count: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get NCC Activities
export const getNccActivities = async (): Promise<NccActivitiesApiResponse> => {
  try {
    return await cachedGet<NccActivitiesApiResponse>(apiConfig.home.nccActivities, {
      skipCache: true,
    });
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return {
        success: false,
        message: 'NCC activities not found',
        count: 0,
        data: [],
      };
    }
    throw error;
  }
};

// Get Teaching Overview
export const getTeachingOverview = async (): Promise<TeachingOverviewData | null> => {
  try {
    const payload = await cachedGet<{ data?: TeachingOverviewData | null }>(
      apiConfig.home.teachingOverview
    );
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return error.response?.data?.data ?? null;
    }
    throw error;
  }
};

// Get Work Culture & Benefits
export const getCareerBenefits = async (): Promise<CareerBenefitItem[]> => {
  try {
    const payload = await cachedGet<{ data?: CareerBenefitItem[] }>(apiConfig.home.careerBenefits);
    return payload?.data ?? [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Get Career How To Apply / Application Process
export const getCareerHowToApply = async (): Promise<CareerHowToApplyData | null> => {
  try {
    const payload = await cachedGet<{ data?: CareerHowToApplyData | null }>(
      apiConfig.home.careerHowToApply
    );
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get Contact Details
export const getContactDetails = async (): Promise<ContactDetailsData | null> => {
  try {
    const payload = await cachedGet<{ data?: ContactDetailsData | null }>(apiConfig.home.contact, {
      ttlMs: CONFIG_CACHE_TTL_MS,
      staleMs: CONFIG_STALE_TTL_MS,
    });
    return payload?.data ?? null;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return null;
    }
    throw error;
  }
};

// Get Contact Grades
export const getContactGrades = async (): Promise<string[]> => {
  try {
    const payload = await cachedGet<{ data?: string[] }>(apiConfig.home.contactGrades, {
      ttlMs: CONFIG_CACHE_TTL_MS,
      staleMs: CONFIG_STALE_TTL_MS,
    });
    return payload?.data ?? [];
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return [];
    }
    throw error;
  }
};

// Submit Contact Inquiry
export const submitContactInquiry = async (
  payload: ContactInquiryPayload
): Promise<ContactInquiryResponse> => {
  const response = await apiClient.post(apiConfig.home.contactInquiry, payload);
  return response.data;
};

// Home Service
const homeService = {
  getTopBar,
  getNewsTicker,
  getHomeBanner,
  getBreadcrumbBanners,
  getBreadcrumbBannerBySlug,
  getFeatures,
  getStats,
  getHeroSlider,
  getAcademicPrograms,
  submitAdmissionEnquiry,
  getAdmissionEnquiryOptions,
  getAdmissionBrochure,
  getAdmissionPopup,
  getAdmissionFaqs,
  getAdmissionCriteria,
  getAdmissionProcess,
  getBeyondClassrooms,
  getBeyondClassroomCta,
  getNcc,
  getNccTrainingHighlights,
  getNccActivities,
  getEvents,
  getEventsPage,
  getEventsPageBySlug,
  getNewsMedia,
  getPhotoGallery,
  getVideoGallery,
  getCampus360,
  getFacilities,
  getAbout,
  getVisionMission,
  getCampusTour,
  getWhyChoose,
  getPtaMembers,
  getChairman,
  getPrincipal,
  getEducationalSociety,
  getSchoolManagementCommittee,
  getMandatoryDisclosure,
  getAcademicJourneys,
  getCoursesOffered,
  getTeachingOverview,
  getCareerBenefits,
  getCareerHowToApply,
  getContactDetails,
  getContactGrades,
  submitContactInquiry,
};

export default homeService;
