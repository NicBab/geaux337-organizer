import { TeamPage } from "@/features/organization/components/TeamPage";
import { getTeamCatalog } from "@/features/organization/api/team-catalog";
export const metadata = { title: "Team" };
export default async function Page() {
  return <TeamPage catalog={await getTeamCatalog()} />;
}
