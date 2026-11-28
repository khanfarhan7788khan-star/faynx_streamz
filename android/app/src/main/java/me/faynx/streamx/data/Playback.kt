package me.faynx.streamx.data

fun playbackUrl(
    mediaType: String,
    tmdbId: Int,
    season: Int? = null,
    episode: Int? = null,
): String? {
    if (tmdbId <= 0) return null
    return when (mediaType) {
        "movie" -> "https://nxsha.space/embed/movie/$tmdbId?color=netflix"
        "tv" -> {
            if (season == null || season <= 0 || episode == null || episode <= 0) {
                null
            } else {
                "https://nxsha.space/embed/tv/$tmdbId/$season/$episode?color=netflix"
            }
        }
        else -> null
    }
}
