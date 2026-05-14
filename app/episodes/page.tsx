import { EpisodesClient } from "@/components/episodes-client";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function EpisodesPage() {
  return <EpisodesClient initialCards={store.episodeCards} />;
}
