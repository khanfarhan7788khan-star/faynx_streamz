export interface TMDBMovie { id:number;title:string;original_title:string;overview:string;poster_path:string|null;backdrop_path:string|null;release_date:string;vote_average:number;vote_count:number;genre_ids:number[];genres?:TMDBGenre[];runtime?:number;status?:string;tagline?:string;budget?:number;revenue?:number;popularity:number;adult:boolean;video:boolean;original_language:string; }
export interface TMDBTVShow { id:number;name:string;original_name:string;overview:string;poster_path:string|null;backdrop_path:string|null;first_air_date:string;vote_average:number;vote_count:number;genre_ids:number[];genres?:TMDBGenre[];number_of_seasons?:number;number_of_episodes?:number;seasons?:TMDBSeason[];status?:string;tagline?:string;networks?:{id:number;name:string;logo_path:string|null}[];created_by?:{id:number;name:string;profile_path:string|null}[];episode_run_time?:number[];popularity:number;original_language:string; }
export interface TMDBSeason { id:number;name:string;overview:string;poster_path:string|null;season_number:number;episode_count:number;air_date:string;episodes?:TMDBEpisode[]; }
export interface TMDBEpisode { id:number;name:string;overview:string;still_path:string|null;episode_number:number;season_number:number;air_date:string;vote_average:number;runtime?:number; }
export interface TMDBGenre { id:number;name:string; }
export interface TMDBCredits { cast:{id:number;name:string;character:string;profile_path:string|null;order:number}[];crew:{id:number;name:string;job:string;department:string;profile_path:string|null}[]; }
export interface TMDBVideo { id:string;key:string;name:string;site:string;type:string;official:boolean; }
export interface TMDBPaginatedResponse<T> { page:number;results:T[];total_pages:number;total_results:number; }
export type MediaType="movie"|"tv";
export interface SearchResult { id:number;media_type:MediaType;title?:string;name?:string;poster_path:string|null;backdrop_path:string|null;overview:string;release_date?:string;first_air_date?:string;vote_average:number;genre_ids:number[];popularity:number; }
export interface WatchlistItem { id:number;mediaType:MediaType;title:string;posterPath:string|null;addedAt:number; }

export type ManualPremiumPlan = "weekly" | "monthly" | "yearly";
export type PaymentMethod = "upi" | "qr" | "bank_transfer";
export type PaymentStatus = "pending" | "verified" | "rejected" | "activated";
export type CodeStatus = "generated" | "used" | "expired";

export interface PremiumPlanConfig {
	id: ManualPremiumPlan;
	name: string;
	amount: number;
	currency: string;
	durationDays: number;
}

export interface PaymentSettings {
	upiId: string;
	qrCode: string;
	instructions: string;
	supportedCurrencies: string[];
	prices: Record<string, Record<ManualPremiumPlan, number>>;
	durations: Record<ManualPremiumPlan, number>;
}
