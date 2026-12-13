export type Genre = "kpop" | "bollywood" | "bangla";
export type Track = {
  id: string;
  title: string;
  originalTitle?: string;
  artists: string[];
  album?: string;
  film?: string;
  releaseYear?: number;
  genre: Genre;
  collections: string[];
  moods: string[];
  providerTrackId: string;
  officialUrl: string;
  verified: boolean;
};
