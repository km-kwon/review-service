import { ProfileClient } from "@/components/profile-client";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function ProfilePage() {
  return (
    <ProfileClient
      initialProfile={store.profile}
      episodeCards={store.episodeCards}
    />
  );
}
