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
