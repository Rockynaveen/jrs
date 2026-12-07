import apiClient from "@/services/api";
import { apiConfig } from "@/config/api.config";

import type {
  TopBarApiResponse,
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
  BeyondClassroomsApiResponse,
  BeyondClassroomResponse,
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

// Get Top Bar
export const getTopBar = async (): Promise<TopBarApiResponse> => {
  const response = await apiClient.get(apiConfig.home.topBar);
  return response.data;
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
