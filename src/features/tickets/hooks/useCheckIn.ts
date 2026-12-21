"use client";
import { useReducer } from "react";
import type { ScanResult, StaffOrganization } from "../tickets.types";

type State = { organizations: StaffOrganization[]; result: ScanResult | null };
type Action =
  | {
      type: "scan";
      organizationId: string;
      eventId: string;
      code: string;
      at: string;
    }
  | { type: "clear" };
function reducer(state: State, action: Action): State {
  if (action.type === "clear") return { ...state, result: null };
  const code = action.code.trim();
  const event = state.organizations
    .find((org) => org.id === action.organizationId)
    ?.events.find((item) => item.id === action.eventId);
  const result = (
    status: ScanResult["status"],
    checkedInAt?: string,
  ): State => ({ ...state, result: { status, code, checkedInAt } });
  if (!event || !code) return result("invalid");
  const ticket = event.tickets.find((item) => item.code === code);
  if (!ticket)
    return result(
      state.organizations.some((org) =>
        org.events.some((item) =>
          item.tickets.some((entry) => entry.code === code),
        ),
      )
        ? "wrong_event"
        : "invalid",
    );
  if (ticket.status === "refunded") return result("refunded");
  if (ticket.status === "used")
    return result("already_used", ticket.checkedInAt);
  return {
    organizations: state.organizations.map((org) =>
      org.id !== action.organizationId
        ? org
        : {
            ...org,
            events: org.events.map((item) =>
              item.id !== action.eventId
                ? item
                : {
                    ...item,
                    tickets: item.tickets.map((entry) =>
                      entry.code !== code
                        ? entry
                        : { ...entry, status: "used", checkedInAt: action.at },
                    ),
                  },
            ),
          },
    ),
    result: { status: "accepted", code, checkedInAt: action.at },
  };
}
export function useCheckIn(organizations: StaffOrganization[]) {
  const [state, dispatch] = useReducer(reducer, {
    organizations,
    result: null,
  });
  return {
    ...state,
    clear: () => dispatch({ type: "clear" }),
    scan: (organizationId: string, eventId: string, code: string) =>
      dispatch({
        type: "scan",
        organizationId,
        eventId,
        code,
        at: new Date().toISOString(),
      }),
  };
}
