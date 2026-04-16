export const ACTIVITY_TYPES = {
  COLLEGE_VISIT: { label: "College Visit", color: "blue", icon: "Building2" },
  AGENT_MEETING: { label: "Agent Meeting", color: "purple", icon: "Handshake" },
  SEMINAR_EVENT: { label: "Seminar / Event", color: "emerald", icon: "Users" },
  TRAINING: { label: "Training", color: "amber", icon: "GraduationCap" },
} as const;

export const ACTIVITY_STATUS = {
  DRAFT: { label: "Draft", color: "slate" },
  SUBMITTED: { label: "Submitted", color: "blue" },
  APPROVED: { label: "Approved", color: "emerald" },
  REJECTED: { label: "Rejected", color: "red" },
} as const;

export const ROLES = {
  ICR: { label: "In-Country Representative", shortLabel: "ICR" },
  TEAM_MANAGER: { label: "Team Manager", shortLabel: "TM" },
  EXEC_MANAGER: { label: "Executive Manager", shortLabel: "EM" },
  UNIVERSITY_COUNTERPART: {
    label: "University Counterpart",
    shortLabel: "UC",
  },
} as const;

export const EDIT_WINDOW_DAYS = 7;

export const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
