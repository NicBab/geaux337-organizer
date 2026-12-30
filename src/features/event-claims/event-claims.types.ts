export type ClaimStatus = "PENDING" | "APPROVED" | "TRANSFERRED" | "REJECTED";
export type ClaimEvent = {
  id: string;
  title: string;
  venueName: string;
  address: string;
  city: string;
  startsAt: string | null;
  endsAt: string | null;
  version: number;
  importSourceUrl: string | null;
};
export type Claim = {
  id: string;
  status: ClaimStatus;
  eventVersion: number;
  venueName: string;
  venueAddress: string;
  venueCity: string;
  relationship: string;
  evidence: string;
  officialUrl: string;
  requestVenueVerification: boolean;
  verifyVenue: boolean;
  reviewedAt: string | null;
  reviewReason: string | null;
  transferredAt: string | null;
  createdAt: string;
  event: ClaimEvent;
  application: {
    id: string;
    organization: string;
    contactEmail: string;
    status: "PENDING" | "APPROVED" | "ACTIVE" | "REJECTED";
  };
  history: {
    status: ClaimStatus;
    reason: string | null;
    createdAt: string;
    actorUserId: string;
  }[];
};
export type Venue = {
  id: string;
  venueName: string;
  address: string;
  city: string;
};
