type YoutubeResponse = {
    items: Video[];
};

export type Thumbnail = {
    url: string;
    width: number;
    height: number;
};

export type Video = {
    id: string;
    snippet: {
        title: string;
        description: string;
        publishedAt: string;
        playlistId: string;
        // YouTube no siempre genera todas las resoluciones (p. ej. maxres en vídeos antiguos)
        thumbnails: Partial<Record<"default" | "medium" | "high" | "standard" | "maxres", Thumbnail>>;
        resourceId: {
            videoId: string;
        };
    };
};

export default YoutubeResponse;
