import apiClient, { API_BASE_URL } from "@/services/api";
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

// Get Top Bar
export const getTopBar = async (): Promise<TopBarApiResponse> => {
  const response = await apiClient.get(apiConfig.home.topBar);
  const payload = response.data;
  return {
    ...payload,
    data: normalizeTopBarData(payload?.data),
  };
};

// Get News Ticker
export const getNewsTicker = async (): Promise<NewsTickerApiResponse> => {
  try {
    const response = await apiClient.get(apiConfig.home.newsTicker);
    return response.data;
  } catch (error) {
    // When backend endpoint returns 500 or is unavailable, return empty list gracefully
    console.warn('News ticker API temporarily unavailable (500):', error);
    return { success: false, count: 0, data: [] };
  }
};

// Get Home Banner
export const getHomeBanner = async (): Promise<HomeBannerApiResponse> => {
  const response = await apiClient.get(apiConfig.home.homeBanner);
  return response.data;
};

let breadcrumbBannersPromise: Promise<BreadcrumbBannerItem[]> | null = null;

// Get All Breadcrumb Banners (cached per page session)
export const getBreadcrumbBanners = async (slug?: string): Promise<BreadcrumbBannerItem[]> => {
  if (!slug && breadcrumbBannersPromise) {
    return breadcrumbBannersPromise;
  }

  const requestPromise = apiClient
    .get(apiConfig.home.breadcrumbBanners, {
      params: slug ? { slug } : undefined,
    })
    .then((response) => (Array.isArray(response.data?.data) ? response.data.data : []))
    .catch((error: any) => {
      if (!slug) {
        breadcrumbBannersPromise = null;
      }
      if (error?.response?.status === 404) {
        return [];
      }
      throw error;
    });

  if (!slug) {
    breadcrumbBannersPromise = requestPromise;
  }

  return requestPromise;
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

  const filteredList = await getBreadcrumbBanners(slug);
  return (
    filteredList.find((item) => item.page_slug?.trim().toLowerCase() === normalized) ?? null
  );
};

// Get Features
export const getFeatures = async (): Promise<FeaturesApiResponse> => {
  const response = await apiClient.get(apiConfig.home.features);
  return response.data;
};

// Get Stats
export const getStats = async (): Promise<StatsApiResponse> => {
  const response = await apiClient.get(apiConfig.home.stats);
  return response.data;
};

// Get Hero Slider
export const getHeroSlider = async (): Promise<HeroSliderApiResponse> => {
  const response = await apiClient.get(apiConfig.home.heroSlider);
  return response.data;
};

// Get Academic Programs
export const getAcademicPrograms = async (): Promise<AcademicProgramsApiResponse> => {
  const response = await apiClient.get(apiConfig.home.academicPrograms);
  return response.data;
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
  const response = await apiClient.get(apiConfig.home.admissionEnquiryOptions);
  return response.data;
};

// Get Admission Brochure
export const getAdmissionBrochure = async (): Promise<AdmissionBrochureData | null> => {
  try {
    const response = await apiClient.get(apiConfig.home.admissionBrochure);
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.admissionPopup);
    if (response.data?.success === false) {
      return null;
    }
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.admissionFaqs);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.admissionCriteria);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.admissionProcess);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.beyondClassrooms);
    return response.data;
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
    const response = await apiClient.get(apiConfig.home.beyondClassroomCta);
    const raw = response.data?.data;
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
  const response = await apiClient.get(apiConfig.home.events);
  return response.data;
};

// Get Events Page Data (categories, sub-tabs, images, videos)
export const getEventsPage = async (): Promise<EventsPageCategory[]> => {
  try {
    const response = await apiClient.get(apiConfig.home.eventsPage);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.eventsPageBySlug(slug));
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.newsMedia, {
      params: { type },
    });
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.photoGallery);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.videoGallery);
    return Array.isArray(response.data?.data) ? response.data.data : [];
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
    const response = await apiClient.get(apiConfig.home.campus360);
    return response.data;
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
    const response = await apiClient.get(apiConfig.home.facilities);
    return response.data;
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
  const response = await apiClient.get(apiConfig.home.about);
  return response.data;
};

// Get Vision & Mission
export const getVisionMission = async (): Promise<VisionMissionApiResponse> => {
  const response = await apiClient.get(apiConfig.home.visionMission);
  return response.data;
};

// Get Campus Tour
export const getCampusTour = async (): Promise<CampusTourApiResponse> => {
  const response = await apiClient.get(apiConfig.home.campusTour);
  return response.data;
};

// Get Why Choose Us
export const getWhyChoose = async (): Promise<WhyChooseApiResponse> => {
  const response = await apiClient.get(apiConfig.home.whyChoose);
  return response.data;
};

// Get PTA Members
export const getPtaMembers = async (): Promise<PtaMembersApiResponse> => {
  const response = await apiClient.get(apiConfig.home.ptaMembers);
  return response.data;
};

// Get Chairman
export const getChairman = async (): Promise<ChairmanApiResponse> => {
  const response = await apiClient.get(apiConfig.home.chairman);
  return response.data;
};

// Get Principal
export const getPrincipal = async (): Promise<PrincipalApiResponse> => {
  try {
    const response = await apiClient.get(apiConfig.home.principal);
    return response.data;
  } catch (error: any) {
    if (error?.response?.status === 404) {
      return error.response?.data || { success: false, data: null };
    }
    throw error;
  }
};

// Get Educational Society
export const getEducationalSociety = async (): Promise<EducationalSocietyMember[]> => {
  const response = await apiClient.get(apiConfig.home.educationalSociety);
  return response.data.data;
};

// Get School Management Committee
export const getSchoolManagementCommittee = async (): Promise<SchoolManagementCommitteeMember[]> => {
  const response = await apiClient.get(apiConfig.home.schoolManagementCommittee);
  return response.data.data;
};

// Get Mandatory Disclosure
export const getMandatoryDisclosure = async (): Promise<MandatoryDisclosureData> => {
  const response = await apiClient.get(apiConfig.home.mandatoryDisclosure);
  return response.data.data;
};

// Get Academic Journeys
export const getAcademicJourneys = async (): Promise<AcademicJourneysApiResponse> => {
  try {
    const response = await apiClient.get(apiConfig.home.academicJourneys);
    return response.data;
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

// Get Teaching Overview
export const getTeachingOverview = async (): Promise<TeachingOverviewData | null> => {
  try {
    const response = await apiClient.get(apiConfig.home.teachingOverview);
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.careerBenefits);
    return response.data?.data ?? [];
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
    const response = await apiClient.get(apiConfig.home.careerHowToApply);
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.contact);
    return response.data?.data ?? null;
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
    const response = await apiClient.get(apiConfig.home.contactGrades);
    return response.data?.data ?? [];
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
  getTeachingOverview,
  getCareerBenefits,
  getCareerHowToApply,
  getContactDetails,
  getContactGrades,
  submitContactInquiry,
};

export default homeService;
