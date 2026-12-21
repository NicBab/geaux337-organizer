export type AdmissionStatus = "valid" | "used" | "refunded";
export type Admission = {
  code: string;
  status: AdmissionStatus;
  checkedInAt?: string;
};
export type CheckInEvent = {
  id: string;
  title: string;
  venue: string;
  startsAt: string;
  capacity: number;
  tickets: Admission[];
};
export type StaffOrganization = {
  id: string;
  name: string;
  events: CheckInEvent[];
};
export type StaffCatalog = {
  organizations: StaffOrganization[];
  preview: boolean;
  unavailable: boolean;
};
export type SalesEvent = Omit<CheckInEvent, "tickets"> & {
  sold: number;
  checkedIn: number;
  refunded: number;
  salesCents: number;
  refundedCents: number;
  platformFeeCents: number;
};
export type SalesCatalog = {
  organizerName?: string;
  events: SalesEvent[];
  preview: boolean;
  unavailable: boolean;
};
export type ScanResult = {
  status: "accepted" | "already_used" | "wrong_event" | "invalid" | "refunded";
  code: string;
  checkedInAt?: string;
};
