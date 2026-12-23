export type TeamMember = {
  id: string;
  name: string;
  phone?: string;
  role: "owner" | "staff";
  status: "active" | "invited" | "revoked";
};
export type TeamCatalog = {
  members: TeamMember[];
  preview: boolean;
  unavailable: boolean;
};

export type OrganizationMembership = {
  id: string;
  name: string;
  role: "OWNER" | "STAFF";
  permissions: readonly string[];
};

export type StaffMember = {
  userId: string;
  role: "OWNER" | "STAFF";
  displayName: string | null;
  invitedPhone: string | null;
  createdAt: string;
  status: "ACTIVE" | "REVOKED";
};

export type StaffInvitation = {
  id: string;
  organizationId: string;
  displayName: string;
  phone: string;
  status: "PENDING" | "EXPIRED" | "CANCELED";
  expiresAt: string;
  issuedAt: string;
};

export type StaffRoster = {
  members: StaffMember[];
  invitations: StaffInvitation[];
};

export type InviteInput = {
  phone: string;
  name: string;
  smsConsent: true;
};
