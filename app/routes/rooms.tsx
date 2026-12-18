import { redirect } from "react-router";
import type { Route } from "./+types/rooms";
import { db, formAction, requireMember, roomCookie } from "../lib/http.server";
import { AppError, createRoom, getMembership } from "../lib/service";

// POST only: switch the current room, or start a new one. The room lives in a cookie, so URLs stay the same.
export async function action({ request }: Route.ActionArgs) {
  const { user, group } = await requireMember(request);
  const f = await request.formData();
  return formAction(async () => {
    if (f.get("intent") === "create") {
      const { groupId } = await createRoom(db(), user, { name: String(f.get("name") ?? ""), timezone: String(f.get("timezone") || group.timezone) });
      throw redirect("/group", { headers: { "Set-Cookie": roomCookie(request, groupId) } });
    }
    const roomId = String(f.get("roomId") ?? "");
    if (!(await getMembership(db(), user.id, roomId))) throw new AppError(403, "You're not in that room");
    throw redirect("/", { headers: { "Set-Cookie": roomCookie(request, roomId) } });
  });
}
