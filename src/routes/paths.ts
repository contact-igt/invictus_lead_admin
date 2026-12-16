export const rootPaths = {
  root: '/',
  pageRoot: 'pages',
  authRoot: 'authentication',
};

export default {
  settings: `/${rootPaths.pageRoot}/settings`,
  management: `/${rootPaths.pageRoot}/management`,
  clients: `/${rootPaths.pageRoot}/clients`,
  apiLogs: `/${rootPaths.pageRoot}/api-logs`,
  enquiries: `/${rootPaths.pageRoot}/enquiries`,
  generalEnquiries: `/${rootPaths.pageRoot}/enquiries/general`,
  careersApplications: `/${rootPaths.pageRoot}/enquiries/careers`,
  publicForms: `/${rootPaths.pageRoot}/public-forms`,
  signin: `/${rootPaths.authRoot}/signin`,
  pixelEyeLeads: `/${rootPaths.pageRoot}/d/:clientKey/leads`,
  pixelEyeFollowUps: `pixel-eye/follow-ups`,
  pixelEyeScopedFollowUps: `/${rootPaths.pageRoot}/d/:clientKey/follow-ups`,
  pixelEyeLeadDetail: `pixel-eye/leads/:leadId`,
  pixelEyeScopedLeadDetail: `/${rootPaths.pageRoot}/d/:clientKey/pixel-eye/leads/:leadId`,
  pixelEyeWebsiteLeads: `pixel-eye/website-leads`,
  pixelEyeScopedWebsiteLeads: `/${rootPaths.pageRoot}/d/:clientKey/pixel-eye/website-leads`,
  namokarWebsiteLeads: `/${rootPaths.pageRoot}/d/:clientKey/namokar/website-leads`,
    namokarOculoplastyLeads: `/${rootPaths.pageRoot}/d/:clientKey/namokar/oculoplasty-leads`,
  notificationTracker: `/${rootPaths.pageRoot}/d/:clientKey/notification-tracker`,
  notificationDetails: `/${rootPaths.pageRoot}/d/:clientKey/notification/:notificationId`,
  aaravEyeCare: (clientKey: string) =>
    `/${rootPaths.pageRoot}/d/${clientKey}/aarav-eye-care`,
  antardrashtiNetralaya: (clientKey: string) =>
    `/${rootPaths.pageRoot}/d/${clientKey}/antardrashti-netralaya`,
  rio: (clientKey: string) => `/${rootPaths.pageRoot}/d/${clientKey}/rio`,
  shantiEyeTech: (clientKey: string) =>
    `/${rootPaths.pageRoot}/d/${clientKey}/shanti-eye-tech`,
  phoenixFitness: (clientKey: string) => `/${rootPaths.pageRoot}/d/${clientKey}/phoenix-fitness`,
  vlsMactMasterClass: `/${rootPaths.pageRoot}/d/:clientKey/vls/mact-master-class`,
  vlsConstitutionalBootcamp: `/${rootPaths.pageRoot}/d/:clientKey/vls/constitutional-bootcamp`,
  vlsLawPractice: `/${rootPaths.pageRoot}/d/:clientKey/vls/law-practice`,
  vlsConsumerProtectionLawMasterClass: `/${rootPaths.pageRoot}/d/:clientKey/vls/consumer-protection-law-master-class`,
  vlsTaxationLaw: `/${rootPaths.pageRoot}/d/:clientKey/vls/taxation-law`,
  vlsBusinessLaw: `/${rootPaths.pageRoot}/d/:clientKey/vls/business-law`,
  vlsEconomicLaws: `/${rootPaths.pageRoot}/d/:clientKey/vls/economic-laws`,
  vlsDecodingOfPractice: `/${rootPaths.pageRoot}/d/:clientKey/vls/decoding-of-practice-2`,
  vlsCriminalJudgeAssessment: `/${rootPaths.pageRoot}/d/:clientKey/vls/criminal-judge-assessment`,

  // Dynamic client module route
  dynamicTable: `/${rootPaths.pageRoot}/d/:clientKey?/:tableId`,

  // Client portal route family (currently Birthwave only)
  clientPortalDashboard: `/${rootPaths.pageRoot}/d/:clientKey/portal/dashboard`,
  clientPortalMyWork: `/${rootPaths.pageRoot}/d/:clientKey/portal/my-work`,
  clientPortalAttention: `/${rootPaths.pageRoot}/d/:clientKey/portal/attention`,
  clientPortalLeads: `/${rootPaths.pageRoot}/d/:clientKey/portal/leads`,
  clientPortalTeams: `/${rootPaths.pageRoot}/d/:clientKey/portal/teams`,
  clientPortalTeamMembers: `/${rootPaths.pageRoot}/d/:clientKey/portal/team-members`,
  clientPortalAssignmentRules: `/${rootPaths.pageRoot}/d/:clientKey/portal/assignment-rules`,
  clientPortalAppointments: `/${rootPaths.pageRoot}/d/:clientKey/portal/appointments`,
  clientPortalDoctors: `/${rootPaths.pageRoot}/d/:clientKey/portal/doctors`,
  clientPortalCampaignSources: `/${rootPaths.pageRoot}/d/:clientKey/portal/campaign-sources`,
  clientPortalFollowUps: `/${rootPaths.pageRoot}/d/:clientKey/portal/follow-ups`,
  clientPortalReports: `/${rootPaths.pageRoot}/d/:clientKey/portal/reports`,
  clientPortalSettings: `/${rootPaths.pageRoot}/d/:clientKey/portal/settings`,
};

export const buildClientPortalPath = (clientKey: string, page: string) =>
  `/${rootPaths.pageRoot}/d/${clientKey}/portal/${page}`;

