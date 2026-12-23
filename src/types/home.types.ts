export interface TopBarPhone {
  label: string
  href: string
  highlight_color?: string
}

export interface TopBarLink {
  label: string
  href: string
}

export interface TopBarAffiliation {
  label: string
}

export interface SchoolProspectus {
  label: string
  url: string
  is_file?: boolean
}

export interface TopBarData {
  phone?: TopBarPhone
  phone_2?: TopBarPhone
  phones?: TopBarPhone[]
  email?: TopBarLink
  affiliation?: TopBarAffiliation
  school_prospectus?: SchoolProspectus
  is_active: boolean
}

export interface TopBarApiResponse {
  success: boolean
  message: string
  data: TopBarData
}

export interface NewsTickerItem {
  id: number
  title: string
  badge_text?: string | null
  link_url?: string | null
  pdf_path?: string | null
  pdf_url: string | null
  sort_order?: number
  is_active?: boolean
}

export interface NewsTickerApiResponse {
  success: boolean
  count: number
  data: NewsTickerItem[]
}

export interface HomeBannerData {
  id: number
  image_path?: string | null
  image_full_url?: string | null
  updated_at?: string
}

export interface HomeBannerApiResponse {
  success: boolean
  data: HomeBannerData | null
}

export interface FeatureItem {
  id: number
  title: string
  subtitle?: string | null
  description?: string | null
  icon?: string | null
  color?: string | null
  badge_text?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface FeaturesApiResponse {
  success: boolean
  count: number
  data: FeatureItem[]
}

export interface StatItem {
  id: number
  value: string
  title: string
  icon: string
  color: string
  sort_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface StatsApiResponse {
  success: boolean
  count: number
  data: StatItem[]
}

export interface HeroSlideItem {
  id: number
  slide_index?: number
  primary_button_text?: string | null
  secondary_button_text?: string | null
  secondary_button_url?: string | null
  experience_badge_image?: string | null
  image_path: string
  sort_order?: number
  created_at?: string
  updated_at?: string
}

export interface HeroGlobalData {
  id?: number
  primary_button_text?: string | null
  secondary_button_text?: string | null
  secondary_button_url?: string | null
  experience_badge_image?: string | null
  background_images?: string[] | null
}

export interface HeroSliderApiResponse {
  success: boolean
  count: number
  data: HeroSlideItem[]
  hero: HeroGlobalData | null
}

export interface AcademicProgram {
  id: number
  stage_badge?: string | null
  title: string
  subtitle?: string | null
  description?: string | null
  highlights?: string[] | string | null
  image_path?: string | null
  image_full_url?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface AcademicProgramsApiResponse {
  success: boolean
  count: number
  data: AcademicProgram[]
}

export interface AdmissionEnquiryPayload {
  academic_year?: string
  branch?: string
  admission_type?: string
  grade: string
  parent_mobile: string
  student_dob: string
  notes?: string
}

export interface AdmissionEnquiryData {
  id: number
  academic_year: string
  branch: string
  admission_type: string
  grade: string
  parent_mobile: string
  student_dob: string
  status: string
  notes?: string | null
  created_at: string
  updated_at: string
}

export interface AdmissionEnquiryResponse {
  success: boolean
  message: string
  data: AdmissionEnquiryData
}

export interface AdmissionEnquiryOptions {
  academic_years: string[]
  admission_types: string[]
}

export interface AdmissionEnquiryOptionsResponse {
  success: boolean
  data: AdmissionEnquiryOptions
}

export interface BeyondClassroom {
  id: number
  title: string
  category: string | null
  icon?: string | null
  image_path?: string | null
  image_url?: string | null
  video_url?: string | null
  video_full_url?: string | null
  is_external_video?: boolean
  youtube_embed_url?: string | null
  sort_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export type BeyondClassroomActivity = BeyondClassroom

export interface BeyondClassroomResponse {
  success: boolean
  message?: string
  count: number
  total?: number
  data: BeyondClassroom[]
}

export type BeyondClassroomsApiResponse = BeyondClassroomResponse

export interface BeyondClassroomCtaData {
  id: number
  badge?: string | null
  title: string
  highlight_text?: string | null
  description?: string | null
  image_path?: string | null
  image_url?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface BeyondClassroomCtaApiResponse {
  success: boolean
  message?: string
  data: BeyondClassroomCtaData | null
}

export interface SchoolEventLinkedTab {
  id: number
  name: string
  slug: string
}

export interface SchoolEvent {
  id: number
  title: string
  event_date?: string | null
  badge_day?: string | null
  badge_month?: string | null
  description?: string | null
  image_path?: string | null
  event_tab_id?: number | null
  linked_tab?: SchoolEventLinkedTab | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface EventsApiResponse {
  success: boolean
  count: number
  data: SchoolEvent[]
}

export interface FacilityData {
  id: number
  title: string
  description: string
  overview_description?: string | null
  highlights?: string[] | string | null
  gallery_images?: string[] | string | null
  image_path?: string | null
  icon?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface FacilitiesApiResponse {
  success: boolean
  message?: string
  count: number
  total?: number
  data: FacilityData[]
}

export interface AboutData {
  id?: number
  tagline?: string | null
  title?: string | null
  title_highlight?: string | null
  description_p1?: string | null
  description_p2?: string | null
  video_url?: string | null
  video_full_url?: string | null
  is_external_video?: boolean
  youtube_embed_url?: string | null
  is_active: boolean | number | string
  created_at?: string
  updated_at?: string
}

export interface AboutApiResponse {
  success: boolean
  message?: string
  data: AboutData | AboutData[] | null
}

export interface VisionMissionItem {
  id: number | string
  type?: string | null
  card_type?: string | null
  eyebrow?: string | null
  title: string
  description: string
  icon?: string | null
  color?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface VisionMissionApiResponse {
  success: boolean
  message?: string
  count?: number
  data: VisionMissionItem[]
}

export interface CampusTourItem {
  id: number
  title: string
  icon?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface CampusTourApiResponse {
  success: boolean
  message?: string
  count?: number
  total?: number
  data: CampusTourItem[]
}

export interface WhyChooseItem {
  id: number
  type?: string | null
  title: string
  description?: string | null
  icon?: string | null
  icon_color?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface WhyChooseApiResponse {
  success: boolean
  message?: string
  count?: number
  total?: number
  data: WhyChooseItem[]
}

export interface PtaMember {
  id: number
  name: string
  designation: string
  address: string
  phone: string
  contact?: string
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface PtaMembersApiResponse {
  success: boolean
  message?: string
  count?: number
  total?: number
  data: PtaMember[]
}

export interface ChairmanData {
  id?: number
  section_badge?: string | null
  title?: string | null
  profile_badge?: string | null
  name?: string | null
  sub_title?: string | null
  quote?: string | null
  image_path?: string | null
  image_url?: string | null
  paragraph?: string | null
  signoff_note?: string | null
  signoff_name?: string | null
  signoff_sub?: string | null
  commitment_badge?: string | null
  commitment_title?: string | null
  commitment_description?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface ChairmanApiResponse {
  success: boolean
  message?: string
  data: ChairmanData | null
}

export interface PrincipalData {
  id?: number
  desk_title?: string | null
  desk_subtitle?: string | null
  official_address_badge?: string | null
  academic_year?: string | null
  section_badge?: string | null
  title?: string | null
  salutation?: string | null
  card_badge?: string | null
  profile_badge?: string | null
  name?: string | null
  sub_title?: string | null
  qualifications?: string | null
  image_path?: string | null
  image_url?: string | null
  paragraph?: string | null
  quote?: string | null
  signoff_note?: string | null
  signoff_signature?: string | null
  signoff_name?: string | null
  signoff_sub?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface PrincipalApiResponse {
  success: boolean
  message?: string
  data: PrincipalData | null
}

export interface EducationalSocietyMember {
  id: number
  name: string
  designation: string
  address: string
  phone: string
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface EducationalSocietyApiResponse {
  success: boolean
  count?: number
  data: EducationalSocietyMember[]
}

export interface SchoolManagementCommitteeMember {
  id: number
  name: string
  designation: string
  address: string
  phone: string
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface SchoolManagementCommitteeApiResponse {
  success: boolean
  count?: number
  data: SchoolManagementCommitteeMember[]
}

export interface MandatoryDisclosureHeader {
  breadcrumb?: string
  eyebrow?: string
  title?: string
  subtitle?: string
  description?: string
}

export interface MandatoryDisclosureSection<T = any> {
  title: string
  count: number
  items: T[]
}

export interface MandatoryDisclosureData {
  header: MandatoryDisclosureHeader
  general_information: MandatoryDisclosureSection
  documents_and_information: MandatoryDisclosureSection
  school_infrastructure: MandatoryDisclosureSection
  school_management_committee: MandatoryDisclosureSection
}

export interface MandatoryDisclosureApiResponse {
  success: boolean
  message?: string
  data: MandatoryDisclosureData
}

export interface AcademicJourneyItem {
  id: number
  title: string
  age_group?: string | null
  lead_text?: string | null
  description?: string | null
  highlights?: string[] | string | null
  icon?: string | null
  image_path?: string | null
  image_url?: string | null
  slug?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface AcademicJourneysApiResponse {
  success: boolean
  message?: string
  count?: number
  total?: number
  data: AcademicJourneyItem[]
}

export interface TeachingOverviewData {
  id: number
  title: string
  description: string
  image_path?: string | null
  image_url?: string | null
  created_at?: string
  updated_at?: string
}

export interface TeachingOverviewApiResponse {
  success: boolean
  message?: string
  data: TeachingOverviewData | null
}

export interface CareerBenefitItem {
  id: number
  title: string
  icon?: string | null
  description: string
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface CareerBenefitsApiResponse {
  success: boolean
  message?: string
  count?: number
  total?: number
  data: CareerBenefitItem[]
}

export interface CareerHowToApplyData {
  id: number
  title: string
  description: string
  card_title: string
  card_description: string
  email: string
  checklist_items: string[] | string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface CareerHowToApplyApiResponse {
  success: boolean
  message?: string
  data: CareerHowToApplyData | null
}

export interface ContactSocialLink {
  platform: string
  icon?: string | null
  url: string
  sort_order?: number
  is_active?: boolean | number | string
}

export interface ContactDetailsData {
  id: number
  address: string
  phone: string
  phone_2?: string | null
  email: string
  map_link?: string | null
  facebook_url?: string | null
  instagram_url?: string | null
  twitter_url?: string | null
  youtube_url?: string | null
  linkedin_url?: string | null
  social_links?: ContactSocialLink[]
  created_at?: string
  updated_at?: string
}

export interface ContactDetailsApiResponse {
  success: boolean
  message?: string
  data: ContactDetailsData | null
}

export interface ContactGradesApiResponse {
  success: boolean
  message?: string
  data: string[]
}

export interface AdmissionFaqItem {
  id: number
  question: string
  answer: string
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface AdmissionFaqsApiResponse {
  success: boolean
  message?: string
  count?: number
  data: AdmissionFaqItem[]
}

export interface AdmissionCriterionItem {
  id: number
  step_number: number | string
  badge_tag?: string | null
  title: string
  description: string
  icon?: string | null
  note?: string | null
  points?: string[] | string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface AdmissionCriteriaApiResponse {
  success: boolean
  message?: string
  count?: number
  data: AdmissionCriterionItem[]
}

export interface AdmissionProcessStepItem {
  id: number
  step_number: number | string
  title: string
  description: string
  icon?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface AdmissionProcessApiResponse {
  success: boolean
  message?: string
  count?: number
  data: AdmissionProcessStepItem[]
}

export interface EventsPageVideoItem {
  url: string
  is_external: boolean
  embed_url: string | null
}

export interface EventsPageSubTab {
  id: number
  name: string
  sort_order: number
  images?: string[] | null
  videos?: EventsPageVideoItem[] | null
}

export interface EventsPageCategory {
  id: number
  name: string
  slug: string
  sort_order: number
  sub_tabs?: EventsPageSubTab[] | null
}

export interface EventsPageApiResponse {
  success: boolean
  message?: string
  count?: number
  data: EventsPageCategory[]
}

export interface SingleEventsPageApiResponse {
  success: boolean
  message?: string
  data: EventsPageCategory | null
}

export interface NewsMediaItem {
  id: number
  title: string
  english_title?: string | null
  newspaper_name?: string | null
  location?: string | null
  published_date?: string | null
  description?: string | null
  image_path?: string | null
  article_url?: string | null
  is_featured?: boolean
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface NewsMediaApiResponse {
  success: boolean
  message?: string
  count?: number
  data: NewsMediaItem[]
}

export interface PhotoGalleryItem {
  id: number
  gallery_album_id?: number | null
  caption?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
}

export interface PhotoGalleryApiResponse {
  success: boolean
  message?: string
  count?: number
  data: PhotoGalleryItem[]
}

export interface VideoGalleryItem {
  id: number
  gallery_album_id?: number | null
  caption?: string | null
  title?: string | null
  description?: string | null
  video_url?: string | null
  video_full_url?: string | null
  is_external_video?: boolean
  youtube_embed_url?: string | null
  thumbnail_url?: string | null
  sort_order?: number
  created_at?: string
  updated_at?: string
}

export interface VideoGalleryApiResponse {
  success: boolean
  message?: string
  count?: number
  data: VideoGalleryItem[]
}

export interface Campus360Album {
  id: number
  slug: string
  badge?: string | null
  title?: string | null
  highlight_text?: string | null
  description?: string | null
}

export interface Campus360ImageItem {
  id: number
  gallery_album_id?: number | null
  caption?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
}

export interface Campus360ApiResponse {
  success: boolean
  message?: string
  album?: Campus360Album | null
  count?: number
  data: Campus360ImageItem[]
}

export interface ContactInquiryPayload {
  parent_name: string
  phone: string
  grade?: string
  email?: string
  message: string
}

export interface ContactInquiryResponse {
  success: boolean
  message?: string
  data?: Record<string, unknown> | null
}

export interface AdmissionBrochureData {
  id: number
  title?: string | null
  pdf_path?: string | null
  brochure_link?: string | null
  file_size?: string | null
  is_active: boolean
}

export interface AdmissionBrochureApiResponse {
  success: boolean
  message?: string
  data: AdmissionBrochureData | null
}

export interface AdmissionPopupData {
  id: number
  is_active: boolean
  image_path?: string | null
}

export interface AdmissionPopupApiResponse {
  success: boolean
  message?: string
  data: AdmissionPopupData | null
}

export interface BreadcrumbBannerStat {
  id: number
  icon?: string | null
  value: string
  label: string
  sort_order?: number
}

export interface BreadcrumbBannerItem {
  id: number
  page_name: string
  page_slug: string
  breadcrumb_title: string
  title: string
  highlighted_title?: string | null
  background_image?: string | null
  stats?: BreadcrumbBannerStat[]
  created_at?: string
  updated_at?: string
}

export interface BreadcrumbBannersApiResponse {
  success: boolean
  count?: number
  data: BreadcrumbBannerItem[]
}

export interface CoursesOfferedHeaderBlock {
  heading?: string | null
  badge?: string | null
  icon?: string | null
}

export interface CoursesOfferedFeaturedBadge {
  title?: string | null
  subtitle?: string | null
  icon?: string | null
}

export interface CoursesOfferedSettings {
  title?: string | null
  subtitle?: string | null
  featured_badge?: CoursesOfferedFeaturedBadge | null
  classes_header?: CoursesOfferedHeaderBlock | null
  streams_header?: CoursesOfferedHeaderBlock | null
  is_active?: boolean
  updated_at?: string
}

export interface CourseOfferedItem {
  id: number
  type: 'class' | 'stream' | string
  code?: string | null
  title: string
  subtitle?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface CoursesOfferedData {
  settings?: CoursesOfferedSettings | null
  classes?: CourseOfferedItem[]
  streams?: CourseOfferedItem[]
}

export interface CoursesOfferedApiResponse {
  success: boolean
  message?: string
  data: CoursesOfferedData | null
  counts?: {
    classes?: number
    streams?: number
    total?: number
  }
}

export interface NccFeatureItem {
  icon?: string | null
  title: string
}

export interface NccSectionData {
  id: number
  heading?: string | null
  highlighted_heading?: string | null
  description?: string | null
  image_path?: string | null
  image_url?: string | null
  features?: NccFeatureItem[] | null
  created_at?: string
  updated_at?: string
}

export interface NccApiResponse {
  success: boolean
  message?: string
  data: NccSectionData | null
}

export interface NccTrainingHighlightItem {
  id: number
  title: string
  icon?: string | null
  image_path?: string | null
  image_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface NccTrainingHighlightsApiResponse {
  success: boolean
  message?: string
  count?: number
  data: NccTrainingHighlightItem[]
}

export interface NccActivityItem {
  id: number
  title?: string | null
  caption?: string | null
  alt?: string | null
  description?: string | null
  image_path?: string | null
  image_url?: string | null
  image_full_url?: string | null
  sort_order?: number
  is_active?: boolean
  created_at?: string
  updated_at?: string
}

export interface NccActivitiesApiResponse {
  success: boolean
  message?: string
  count?: number
  data: NccActivityItem[]
}
