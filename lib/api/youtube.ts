import "server-only";
import type YoutubeResponse from "@/types/youtube";
import { env } from "@/lib/env";

export async function getYoutubeVideos(): Promise<YoutubeResponse> {
    const params = new URLSearchParams({
        key: env.youtubeApiKey(),
        channelId: env.youtubeChannelId(),
        playlistId: env.youtubePlaylistId(),
        part: "snippet",
        maxResults: "6",
    });

    const response = await fetch(`${env.youtubeApiUrl()}?${params}`, {
        next: { revalidate: 604800 },
    });

    if (!response.ok) {
        throw new Error(`Failed to fetch videos: ${response.status}`);
    }

    return (await response.json()) as YoutubeResponse;
}
