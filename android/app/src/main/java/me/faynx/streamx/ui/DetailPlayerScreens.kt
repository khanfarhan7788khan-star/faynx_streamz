package me.faynx.streamx.ui

import android.app.Activity
import android.graphics.Color as AndroidColor
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.horizontalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.navigation.NavHostController
import coil.compose.AsyncImage
import me.faynx.streamx.data.Episode
import me.faynx.streamx.data.MediaDetails
import me.faynx.streamx.data.TmdbRepository
import me.faynx.streamx.data.playbackUrl

@Composable
fun DetailScreen(
    mediaType: String,
    id: Int,
    onBack: () -> Unit,
    onPlay: (mediaType: String, id: Int, season: Int?, episode: Int?) -> Unit,
) {
    var details by remember(mediaType, id) { mutableStateOf<MediaDetails?>(null) }
    var loading by remember(mediaType, id) { mutableStateOf(true) }
    var error by remember(mediaType, id) { mutableStateOf<String?>(null) }
    var selectedSeason by rememberSaveable(mediaType, id) { mutableIntStateOf(1) }
    var episodes by remember(mediaType, id) { mutableStateOf<List<Episode>>(emptyList()) }
    var episodesLoading by remember(mediaType, id) { mutableStateOf(false) }
    var episodesError by remember(mediaType, id) { mutableStateOf<String?>(null) }
    var retry by remember(mediaType, id) { mutableIntStateOf(0) }

    LaunchedEffect(mediaType, id, retry) {
        loading = true
        error = null
        try {
            details = TmdbRepository.details(mediaType, id)
            selectedSeason = details?.seasons?.firstOrNull()?.number ?: 1
        } catch (failure: Exception) {
            error = failure.message ?: "Could not load this title."
        } finally {
            loading = false
        }
    }

    LaunchedEffect(mediaType, id, selectedSeason, details) {
        if (mediaType == "tv" && details?.seasons?.any { it.number == selectedSeason } == true) {
            episodesLoading = true
            episodesError = null
            try {
                episodes = TmdbRepository.season(id, selectedSeason)
            } catch (failure: Exception) {
                episodesError = failure.message ?: "Could not load this season."
            } finally {
                episodesLoading = false
            }
        } else {
            episodes = emptyList()
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = 24.dp),
    ) {
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 8.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Go back")
                }
                Text(
                    if (mediaType == "movie") "Movie details" else "TV details",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }

        if (loading) {
            item { DetailLoading() }
        } else if (error != null) {
            item {
                DetailError(error.orEmpty()) { retry++ }
            }
        } else {
            details?.let { detail ->
                item { DetailHero(detail) }
                item {
                    DetailMetadata(
                        details = detail,
                        onPlay = {
                            if (mediaType == "movie") {
                                onPlay(mediaType, id, null, null)
                            } else if (episodes.isNotEmpty()) {
                                onPlay(mediaType, id, selectedSeason, episodes.first().number)
                            }
                        },
                        canPlay = mediaType == "movie" || episodes.isNotEmpty(),
                        loadingEpisodes = episodesLoading,
                    )
                }
                if (mediaType == "tv" && detail.seasons.isNotEmpty()) {
                    item {
                        SeasonPicker(
                            seasons = detail.seasons,
                            selectedSeason = selectedSeason,
                            onSelect = { selectedSeason = it },
                        )
                    }
                    if (episodesLoading) {
                        item { DetailLoading("Loading episodes…") }
                    } else if (episodesError != null) {
                        item { DetailError(episodesError.orEmpty()) { retry++ } }
                    } else if (episodes.isEmpty()) {
                        item { Text("No episodes listed for this season.", color = Color.LightGray, modifier = Modifier.padding(20.dp)) }
                    } else {
                        items(episodes, key = { "${selectedSeason}-${it.number}" }) { episode ->
                            EpisodeRow(
                                episode = episode,
                                season = selectedSeason,
                                onClick = {
                                    onPlay(mediaType, id, selectedSeason, episode.number)
                                },
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun DetailHero(details: MediaDetails) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(270.dp)
            .background(Color(0xFF171717)),
    ) {
        TmdbRepository.imageUrl(details.item.backdropPath, "w1280")?.let { image ->
            AsyncImage(
                model = image,
                contentDescription = details.item.title,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop,
            )
        }
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0f to Color(0x22000000),
                        0.45f to Color(0x66000000),
                        1f to Color(0xFF080808),
                    ),
                ),
        )
        Text(
            details.item.title,
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Black,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier
                .align(Alignment.BottomStart)
                .padding(start = 20.dp, end = 20.dp, bottom = 22.dp),
        )
    }
}

@Composable
private fun DetailMetadata(
    details: MediaDetails,
    onPlay: () -> Unit,
    canPlay: Boolean,
    loadingEpisodes: Boolean,
) {
    Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            InfoBadge(if (details.item.mediaType == "movie") "MOVIE" else "TV SERIES")
            details.item.releaseDate.take(4).takeIf { it.length == 4 }?.let { InfoBadge(it) }
            if (details.item.rating > 0) {
                Surface(color = Color(0xFF202020), shape = RoundedCornerShape(8.dp)) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(
                            Icons.Rounded.Star,
                            contentDescription = null,
                            tint = Color(0xFFFFD166),
                            modifier = Modifier.size(14.dp),
                        )
                        Text(
                            " ${"%.1f".format(details.item.rating)}",
                            color = Color.White,
                            style = MaterialTheme.typography.labelMedium,
                        )
                    }
                }
            }
        }
        if (details.tagline.isNotBlank()) {
            Text(
                details.tagline,
                color = Color(0xFFDD7777),
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(top = 12.dp),
            )
        }
        if (details.item.overview.isNotBlank()) {
            Text(
                details.item.overview,
                color = Color(0xFFCCCCCC),
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(top = 12.dp),
            )
        }
        if (details.genres.isNotEmpty()) {
            Row(
                modifier = Modifier
                    .horizontalScroll(rememberScrollState())
                    .padding(top = 14.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                details.genres.forEach { genre -> InfoBadge(genre) }
            }
        }
        if (details.runtimeMinutes > 0) {
            Text(
                "${details.runtimeMinutes / 60}h ${details.runtimeMinutes % 60}m",
                color = Color.LightGray,
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.padding(top = 12.dp),
            )
        }
        Button(
            onClick = onPlay,
            enabled = canPlay && !loadingEpisodes,
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 18.dp)
                .height(52.dp),
            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE50914)),
        ) {
            Icon(Icons.Rounded.PlayArrow, contentDescription = null)
            Text(
                when {
                    loadingEpisodes -> "Loading episodes…"
                    details.item.mediaType == "movie" -> "Play movie"
                    canPlay -> "Play first episode"
                    else -> "No episode available"
                },
                modifier = Modifier.padding(start = 6.dp),
            )
        }
    }
}

@Composable
private fun InfoBadge(label: String) {
    Surface(color = Color(0xFF202020), shape = RoundedCornerShape(8.dp)) {
        Text(
            label,
            color = Color(0xFFE6E6E6),
            style = MaterialTheme.typography.labelSmall,
            modifier = Modifier.padding(horizontal = 9.dp, vertical = 6.dp),
        )
    }
}

@Composable
private fun SeasonPicker(
    seasons: List<me.faynx.streamx.data.SeasonInfo>,
    selectedSeason: Int,
    onSelect: (Int) -> Unit,
) {
    Column(modifier = Modifier.padding(top = 18.dp)) {
        Text(
            "Episodes",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp),
        )
        Row(
            modifier = Modifier
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            seasons.forEach { season ->
                FilterChip(
                    selected = selectedSeason == season.number,
                    onClick = { onSelect(season.number) },
                    label = { Text("Season ${season.number}") },
                )
            }
        }
    }
}

@Composable
private fun EpisodeRow(episode: Episode, season: Int, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 20.dp, vertical = 9.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(
            modifier = Modifier
                .width(112.dp)
                .aspectRatio(16f / 9f)
                .clip(RoundedCornerShape(10.dp))
                .background(Color(0xFF202020)),
            contentAlignment = Alignment.Center,
        ) {
            TmdbRepository.imageUrl(episode.stillPath, "w300")?.let { image ->
                AsyncImage(
                    model = image,
                    contentDescription = episode.name,
                    modifier = Modifier.fillMaxSize(),
                    contentScale = ContentScale.Crop,
                )
            } ?: Icon(Icons.Rounded.PlayArrow, contentDescription = null, tint = Color.White)
            Surface(
                color = Color(0xDD080808),
                shape = RoundedCornerShape(topStart = 8.dp),
                modifier = Modifier.align(Alignment.BottomEnd),
            ) {
                Text(
                    "S$season E${episode.number}",
                    color = Color.White,
                    style = MaterialTheme.typography.labelSmall,
                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp),
                )
            }
        }
        Column(
            modifier = Modifier
                .weight(1f)
                .padding(start = 12.dp),
        ) {
            Text(
                episode.name,
                fontWeight = FontWeight.SemiBold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            if (episode.airDate.isNotBlank()) {
                Text(episode.airDate, color = Color(0xFF9A9A9A), style = MaterialTheme.typography.labelSmall)
            }
            if (episode.overview.isNotBlank()) {
                Text(
                    episode.overview,
                    color = Color(0xFFAAAAAA),
                    style = MaterialTheme.typography.bodySmall,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.padding(top = 3.dp),
                )
            }
        }
    }
}

@Composable
private fun DetailLoading(message: String = "Loading title…") {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(40.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        CircularProgressIndicator(color = Color(0xFFE50914))
        Text(message, color = Color(0xFFAAAAAA))
    }
}

@Composable
private fun DetailError(message: String, onRetry: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(28.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Text(message, color = Color(0xFFFF8B8B))
        Button(onClick = onRetry, modifier = Modifier.padding(top = 12.dp)) {
            Text("Try again")
        }
    }
}

@Composable
fun PlayerScreen(
    mediaType: String,
    tmdbId: Int,
    season: Int,
    episode: Int,
    onBack: () -> Unit,
) {
    val context = LocalContext.current
    val url = remember(mediaType, tmdbId, season, episode) {
        playbackUrl(
            mediaType = mediaType,
            tmdbId = tmdbId,
            season = season.takeIf { it > 0 },
            episode = episode.takeIf { it > 0 },
        )
    }
    var webView by remember { mutableStateOf<WebView?>(null) }
    var loadError by remember { mutableStateOf<String?>(null) }

    BackHandler {
        if (webView?.canGoBack() == true) {
            webView?.goBack()
        } else {
            onBack()
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            webView?.stopLoading()
            webView?.destroy()
            webView = null
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(Color.Black)) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF101010))
                .padding(end = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Go back")
            }
            Text(
                if (mediaType == "movie") "Movie player" else "Episode player",
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.SemiBold,
            )
        }

        if (url == null) {
            Text(
                "This title has an invalid playback request.",
                color = Color.White,
                modifier = Modifier.padding(24.dp),
            )
        } else {
            AndroidView(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                factory = {
                    WebView(context).apply {
                        setBackgroundColor(AndroidColor.BLACK)
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.mediaPlaybackRequiresUserGesture = false
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                        settings.setSupportZoom(false)
                        webViewClient = object : WebViewClient() {
                            override fun shouldOverrideUrlLoading(
                                view: WebView,
                                request: WebResourceRequest,
                            ): Boolean = request.url.host !in setOf("nxsha.space", "www.nxsha.space")

                            override fun onReceivedError(
                                view: WebView,
                                request: WebResourceRequest,
                                error: android.webkit.WebResourceError,
                            ) {
                                if (request.isForMainFrame) {
                                    loadError = "The video provider could not load this title. Check your connection or try again later."
                                }
                            }
                        }
                        webChromeClient = WebChromeClient()
                        loadUrl(url)
                        webView = this
                    }
                },
            )
            if (loadError != null) {
                Text(
                    loadError.orEmpty(),
                    color = Color(0xFFFFA0A0),
                    style = MaterialTheme.typography.bodySmall,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                )
            }
            Text(
                "Playback is supplied by the authorized provider. Availability may vary by title.",
                color = Color(0xFFAAAAAA),
                style = MaterialTheme.typography.labelSmall,
                modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
            )
        }
    }
}
