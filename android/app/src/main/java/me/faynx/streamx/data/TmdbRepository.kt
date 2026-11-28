package me.faynx.streamx.data

import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import me.faynx.streamx.BuildConfig
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

data class MediaItem(
    val id: Int,
    val mediaType: String,
    val title: String,
    val overview: String,
    val posterPath: String?,
    val backdropPath: String?,
    val rating: Double,
    val releaseDate: String,
)

data class MediaPage(
    val items: List<MediaItem>,
    val page: Int,
    val totalPages: Int,
)

data class CatalogSection(val title: String, val items: List<MediaItem>)

data class SeasonInfo(
    val number: Int,
    val name: String,
    val episodeCount: Int,
)

data class MediaDetails(
    val item: MediaItem,
    val tagline: String,
    val genres: List<String>,
    val runtimeMinutes: Int,
    val status: String,
    val seasons: List<SeasonInfo>,
)

data class Episode(
    val number: Int,
    val name: String,
    val overview: String,
    val stillPath: String?,
    val airDate: String,
)

object TmdbRepository {
    private const val API_BASE = "https://api.themoviedb.org/3"
    private const val IMAGE_BASE = "https://image.tmdb.org/t/p"

    suspend fun homeSections(): List<CatalogSection> = coroutineScope {
        val trendingMovies = async { list("/trending/movie/week", "movie") }
        val trendingShows = async { list("/trending/tv/week", "tv") }
        val popularMovies = async { list("/movie/popular", "movie") }
        val popularShows = async { list("/tv/popular", "tv") }

        listOf(
            CatalogSection("Trending movies", trendingMovies.await()),
            CatalogSection("Trending TV", trendingShows.await()),
            CatalogSection("Popular movies", popularMovies.await()),
            CatalogSection("Popular TV", popularShows.await()),
        )
    }

    suspend fun browse(
        mediaType: String,
        filter: String,
        page: Int,
    ): MediaPage {
        require(mediaType == "movie" || mediaType == "tv")
        val endpoint = when (mediaType) {
            "movie" -> when (filter) {
                "top_rated" -> "/movie/top_rated"
                "now_playing" -> "/movie/now_playing"
                "upcoming" -> "/movie/upcoming"
                "trending" -> "/trending/movie/week"
                else -> "/movie/popular"
            }
            else -> when (filter) {
                "top_rated" -> "/tv/top_rated"
                "on_air" -> "/tv/on_the_air"
                "trending" -> "/trending/tv/week"
                else -> "/tv/popular"
            }
        }
        return mediaPage(getJson(endpoint, mapOf("page" to page.toString())), mediaType)
    }

    suspend fun search(query: String, page: Int = 1): MediaPage {
        val json = getJson(
            "/search/multi",
            mapOf(
                "query" to query.trim(),
                "page" to page.toString(),
                "include_adult" to "false",
            ),
        )
        return mediaPage(json, defaultType = null)
    }

    suspend fun details(mediaType: String, id: Int): MediaDetails {
        require(mediaType == "movie" || mediaType == "tv")
        require(id > 0)
        val json = getJson("/$mediaType/$id")
        val item = parseItem(json, mediaType)
        val genresJson = json.optJSONArray("genres") ?: JSONArray()
        val seasonsJson = json.optJSONArray("seasons") ?: JSONArray()
        val seasons = buildList {
            for (index in 0 until seasonsJson.length()) {
                val season = seasonsJson.optJSONObject(index) ?: continue
                val number = season.optInt("season_number", -1)
                if (number > 0) {
                    add(
                        SeasonInfo(
                            number = number,
                            name = season.optString("name").ifBlank { "Season $number" },
                            episodeCount = season.optInt("episode_count"),
                        ),
                    )
                }
            }
        }

        return MediaDetails(
            item = item,
            tagline = json.optString("tagline"),
            genres = buildList {
                for (index in 0 until genresJson.length()) {
                    genresJson.optJSONObject(index)?.optString("name")
                        ?.takeIf(String::isNotBlank)?.let(::add)
                }
            },
            runtimeMinutes = json.optInt("runtime"),
            status = json.optString("status"),
            seasons = seasons,
        )
    }

    suspend fun season(showId: Int, seasonNumber: Int): List<Episode> {
        require(showId > 0 && seasonNumber > 0)
        val episodes = getJson("/tv/$showId/season/$seasonNumber")
            .optJSONArray("episodes") ?: JSONArray()
        return buildList {
            for (index in 0 until episodes.length()) {
                val episode = episodes.optJSONObject(index) ?: continue
                val number = episode.optInt("episode_number", -1)
                if (number > 0) {
                    add(
                        Episode(
                            number = number,
                            name = episode.optString("name").ifBlank { "Episode $number" },
                            overview = episode.optString("overview"),
                            stillPath = episode.optStringOrNull("still_path"),
                            airDate = episode.optString("air_date"),
                        ),
                    )
                }
            }
        }
    }

    fun imageUrl(path: String?, size: String = "w500"): String? =
        path?.takeIf(String::isNotBlank)?.let { "$IMAGE_BASE/$size$it" }

    private suspend fun list(endpoint: String, mediaType: String): List<MediaItem> =
        mediaPage(getJson(endpoint), mediaType).items

    private fun mediaPage(json: JSONObject, defaultType: String?): MediaPage {
        val results = json.optJSONArray("results") ?: JSONArray()
        val items = buildList {
            for (index in 0 until results.length()) {
                val item = results.optJSONObject(index) ?: continue
                val mediaType = item.optString("media_type").takeIf { it == "movie" || it == "tv" }
                    ?: defaultType
                    ?: continue
                val id = item.optInt("id")
                val title = if (mediaType == "movie") {
                    item.optString("title")
                } else {
                    item.optString("name")
                }
                if (id > 0 && title.isNotBlank()) add(parseItem(item, mediaType))
            }
        }
        return MediaPage(
            items = items,
            page = json.optInt("page", 1),
            totalPages = json.optInt("total_pages", 1).coerceAtLeast(1),
        )
    }

    private fun parseItem(json: JSONObject, mediaType: String): MediaItem {
        val releaseDate = if (mediaType == "movie") {
            json.optString("release_date")
        } else {
            json.optString("first_air_date")
        }
        return MediaItem(
            id = json.optInt("id"),
            mediaType = mediaType,
            title = if (mediaType == "movie") {
                json.optString("title")
            } else {
                json.optString("name")
            },
            overview = json.optString("overview"),
            posterPath = json.optStringOrNull("poster_path"),
            backdropPath = json.optStringOrNull("backdrop_path"),
            rating = json.optDouble("vote_average"),
            releaseDate = releaseDate,
        )
    }

    private suspend fun getJson(
        path: String,
        params: Map<String, String> = emptyMap(),
    ): JSONObject = withContext(Dispatchers.IO) {
        val apiKey = BuildConfig.TMDB_API_KEY.trim()
        if (apiKey.isEmpty() || apiKey == "your_tmdb_api_key_here") {
            throw IOException("Add TMDB_API_KEY to android/local.properties to load the catalog.")
        }

        val query = (mapOf("api_key" to apiKey) + params)
            .entries
            .joinToString("&") { (key, value) ->
                "${encode(key)}=${encode(value)}"
            }
        val connection = (URL("$API_BASE$path?$query").openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 12_000
            readTimeout = 15_000
            setRequestProperty("Accept", "application/json")
        }

        try {
            val status = connection.responseCode
            val stream = if (status in 200..299) connection.inputStream else connection.errorStream
            val body = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (status !in 200..299) {
                val message = when (status) {
                    401 -> "TMDB rejected the API key. Check TMDB_API_KEY."
                    429 -> "TMDB is receiving too many requests. Try again shortly."
                    else -> "TMDB request failed (HTTP $status)."
                }
                throw IOException(message)
            }
            JSONObject(body)
        } finally {
            connection.disconnect()
        }
    }

    private fun encode(value: String): String = URLEncoder.encode(value, Charsets.UTF_8.name())

    private fun JSONObject.optStringOrNull(name: String): String? =
        optString(name).takeIf { it.isNotBlank() && it != "null" }
}
