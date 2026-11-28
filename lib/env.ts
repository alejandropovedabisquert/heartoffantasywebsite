import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Falta la variable de entorno ${name}`);
  return value;
}

function optional(name: string): string | undefined {
  return process.env[name] || undefined;
}

// Se leen bajo demanda (funciones) para que el build no falle si una variable
// solo existe en runtime, y para que el error indique exactamente qué falta.
export const env = {
  apiUrl: () => required("API_URL"),
  // Clave compartida con el backend. Mientras el backend no la exija es opcional,
  // pero en cuanto la valide debe definirse en todos los entornos.
  apiInternalKey: () => optional("API_INTERNAL_KEY"),
  twitchClientId: () => required("TWITCH_CLIENT_ID"),
  twitchClientSecret: () => required("TWITCH_CLIENT_SECRET"),
  turnstileSecret: () => required("TURNSTILE_SECRET_KEY"),
  youtubeApiKey: () => required("YT_API_KEY"),
  youtubeApiUrl: () => required("YT_API_URL"),
  youtubeChannelId: () => required("YT_CHANNEL_ID"),
  youtubePlaylistId: () => required("YT_PLAYLIST_ID"),
};
