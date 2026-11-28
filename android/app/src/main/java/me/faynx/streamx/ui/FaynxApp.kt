package me.faynx.streamx.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Movie
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Tv
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import coil.compose.AsyncImage
import kotlinx.coroutines.delay
import me.faynx.streamx.data.AccountViewModel
import me.faynx.streamx.data.CatalogSection
import me.faynx.streamx.data.MediaItem
import me.faynx.streamx.data.MediaPage
import me.faynx.streamx.data.TmdbRepository

private val ScreenBackground = Color(0xFF080808)
private val CardBackground = Color(0xFF161616)
private val MutedText = Color(0xFF9A9A9A)
private val BrandRed = Color(0xFFE50914)

private data class TabDestination(
    val route: String,
    val label: String,
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
)

@Composable
fun FaynxApp() {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route
    val destinations = remember {
        listOf(
            TabDestination("home", "Home", Icons.Rounded.Home),
            TabDestination("movies", "Movies", Icons.Rounded.Movie),
            TabDestination("tv", "TV", Icons.Rounded.Tv),
            TabDestination("search", "Search", Icons.Rounded.Search),
            TabDestination("account", "Account", Icons.Rounded.Person),
        )
    }

    Scaffold(
        containerColor = ScreenBackground,
        bottomBar = {
            if (currentRoute in destinations.map(TabDestination::route)) {
                NavigationBar(containerColor = Color(0xFF101010)) {
                    destinations.forEach { destination ->
                        NavigationBarItem(
                            selected = currentRoute == destination.route,
                            onClick = {
                                navController.navigate(destination.route) {
                                    popUpTo("home") { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = {
                                Icon(
                                    imageVector = destination.icon,
                                    contentDescription = destination.label,
                                )
                            },
                            label = { Text(destination.label) },
                        )
                    }
                }
            }
        },
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = "home",
            modifier = Modifier.padding(padding),
        ) {
            composable("home") {
                HomeScreen(
                    onOpenMedia = { openDetails(navController, it) },
                    onBrowse = { navController.navigate(it) },
                )
            }
            composable("movies") {
                BrowseScreen("movie") { openDetails(navController, it) }
            }
            composable("tv") {
                BrowseScreen("tv") { openDetails(navController, it) }
            }
            composable("search") {
                SearchScreen { openDetails(navController, it) }
            }
            composable("account") {
                AccountScreen()
            }
            composable(
                route = "detail/{mediaType}/{id}",
                arguments = listOf(
                    navArgument("mediaType") { type = NavType.StringType },
                    navArgument("id") { type = NavType.IntType },
                ),
            ) { entry ->
                DetailScreen(
                    mediaType = entry.arguments?.getString("mediaType") ?: "movie",
                    id = entry.arguments?.getInt("id") ?: 0,
                    onBack = { navController.popBackStack() },
                    onPlay = { type, id, season, episode ->
                        navController.navigate("player/$type/$id/${season ?: 0}/${episode ?: 0}")
                    },
                )
            }
            composable(
                route = "player/{mediaType}/{id}/{season}/{episode}",
                arguments = listOf(
                    navArgument("mediaType") { type = NavType.StringType },
                    navArgument("id") { type = NavType.IntType },
                    navArgument("season") { type = NavType.IntType },
                    navArgument("episode") { type = NavType.IntType },
                ),
            ) { entry ->
                PlayerScreen(
                    mediaType = entry.arguments?.getString("mediaType") ?: "",
                    tmdbId = entry.arguments?.getInt("id") ?: 0,
                    season = entry.arguments?.getInt("season") ?: 0,
                    episode = entry.arguments?.getInt("episode") ?: 0,
                    onBack = { navController.popBackStack() },
                )
            }
        }
    }
}

private fun openDetails(
    navController: androidx.navigation.NavHostController,
    item: MediaItem,
) {
    navController.navigate("detail/${item.mediaType}/${item.id}")
}

@Composable
private fun HomeScreen(
    onOpenMedia: (MediaItem) -> Unit,
    onBrowse: (String) -> Unit,
) {
    var sections by remember { mutableStateOf<List<CatalogSection>?>(null) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    var retry by remember { mutableIntStateOf(0) }

    LaunchedEffect(retry) {
        loading = true
        error = null
        try {
            sections = TmdbRepository.homeSections()
        } catch (failure: Exception) {
            error = failure.message ?: "Could not load the catalog."
        } finally {
            loading = false
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(22.dp),
    ) {
        item { BrandHeader("Discover something great") }
        if (loading && sections == null) {
            item { LoadingPanel("Finding movies and shows…") }
        }
        error?.let { message ->
            item {
                NoticePanel(
                    message = message,
                    action = "Try again",
                    onAction = { retry++ },
                )
            }
        }
        val loadedSections = sections.orEmpty()
        val heroItem = loadedSections.firstOrNull()?.items?.firstOrNull()
        if (heroItem != null) {
            item {
                HeroCard(
                    item = heroItem,
                    onOpen = { onOpenMedia(heroItem) },
                )
            }
        }
        items(loadedSections, key = { it.title }) { section ->
            MediaSection(
                section = section,
                onOpenMedia = onOpenMedia,
                onSeeAll = {
                    onBrowse(if (section.title.contains("TV", ignoreCase = true)) "tv" else "movies")
                },
            )
        }
        item { Text("Movie and TV data provided by TMDB.", color = MutedText, modifier = Modifier.padding(horizontal = 20.dp)) }
    }
}

@Composable
private fun BrandHeader(subtitle: String) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 2.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(
                "FAYNX",
                color = Color.White,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Black,
            )
            Text(
                " STREAMX",
                color = BrandRed,
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Black,
            )
        }
        Text(subtitle, color = MutedText, style = MaterialTheme.typography.bodyMedium)
    }
}

@Composable
private fun HeroCard(item: MediaItem, onOpen: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp)
            .height(250.dp)
            .clip(RoundedCornerShape(22.dp))
            .background(CardBackground),
    ) {
        TmdbRepository.imageUrl(item.backdropPath, "w1280")?.let { image ->
            AsyncImage(
                model = image,
                contentDescription = item.title,
                modifier = Modifier.fillMaxSize(),
                contentScale = ContentScale.Crop,
            )
        }
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        0f to Color.Transparent,
                        0.3f to Color(0x55000000),
                        1f to Color(0xFF080808),
                    ),
                ),
        )
        Column(
            modifier = Modifier
                .align(Alignment.BottomStart)
                .padding(18.dp),
        ) {
            Text(
                item.title,
                style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
            Text(
                item.overview.ifBlank { "Explore the latest movies and shows." },
                color = Color(0xFFD0D0D0),
                style = MaterialTheme.typography.bodySmall,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
                modifier = Modifier.padding(top = 4.dp, bottom = 12.dp),
            )
            Button(
                onClick = onOpen,
                colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
                contentPadding = PaddingValues(horizontal = 18.dp, vertical = 10.dp),
            ) {
                Text("View title")
            }
        }
    }
}

@Composable
private fun MediaSection(
    section: CatalogSection,
    onOpenMedia: (MediaItem) -> Unit,
    onSeeAll: () -> Unit,
) {
    Column {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                section.title,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f),
            )
            TextButton(onClick = onSeeAll) {
                Text("See all", color = Color(0xFFFF6B6B))
            }
        }
        LazyRow(
            contentPadding = PaddingValues(horizontal = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            items(section.items, key = { "${it.mediaType}-${it.id}" }) { item ->
                MediaCard(item = item, onClick = { onOpenMedia(item) })
            }
        }
    }
}

@Composable
private fun MediaCard(
    item: MediaItem,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .width(132.dp)
            .clickable(onClick = onClick),
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(2f / 3f)
                .clip(RoundedCornerShape(14.dp))
                .background(CardBackground),
        ) {
            TmdbRepository.imageUrl(item.posterPath)?.let { image ->
                AsyncImage(
                    model = image,
                    contentDescription = item.title,
                    modifier = Modifier.fillMaxSize(),
                    contentScale = ContentScale.Crop,
                )
            } ?: Text(
                "F",
                color = BrandRed,
                style = MaterialTheme.typography.headlineLarge,
                modifier = Modifier.align(Alignment.Center),
            )
            Surface(
                color = Color(0xCC080808),
                shape = RoundedCornerShape(bottomStart = 10.dp),
                modifier = Modifier.align(Alignment.TopEnd),
            ) {
                Text(
                    if (item.rating > 0) "★ ${"%.1f".format(item.rating)}" else item.mediaType.uppercase(),
                    color = Color(0xFFFFD166),
                    style = MaterialTheme.typography.labelSmall,
                    modifier = Modifier.padding(horizontal = 7.dp, vertical = 5.dp),
                )
            }
        }
        Text(
            item.title,
            style = MaterialTheme.typography.bodySmall,
            fontWeight = FontWeight.SemiBold,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(top = 7.dp),
        )
        item.releaseDate.take(4).takeIf { it.length == 4 }?.let { year ->
            Text(year, color = MutedText, style = MaterialTheme.typography.labelSmall)
        }
    }
}

private data class BrowseFilter(val key: String, val label: String)

@Composable
private fun BrowseScreen(
    mediaType: String,
    onOpenMedia: (MediaItem) -> Unit,
) {
    val filters = if (mediaType == "movie") {
        listOf(
            BrowseFilter("popular", "Popular"),
            BrowseFilter("trending", "Trending"),
            BrowseFilter("top_rated", "Top rated"),
            BrowseFilter("now_playing", "Now playing"),
            BrowseFilter("upcoming", "Upcoming"),
        )
    } else {
        listOf(
            BrowseFilter("popular", "Popular"),
            BrowseFilter("trending", "Trending"),
            BrowseFilter("top_rated", "Top rated"),
            BrowseFilter("on_air", "On air"),
        )
    }
    var selectedFilter by rememberSaveable(mediaType) { mutableStateOf(filters.first().key) }
    var page by rememberSaveable(mediaType) { mutableIntStateOf(1) }
    var response by remember { mutableStateOf<MediaPage?>(null) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    var retry by remember { mutableIntStateOf(0) }

    LaunchedEffect(mediaType, selectedFilter, page, retry) {
        loading = true
        error = null
        try {
            val nextPage = TmdbRepository.browse(mediaType, selectedFilter, page)
            response = if (page == 1 || response == null) {
                nextPage
            } else {
                nextPage.copy(items = response!!.items + nextPage.items)
            }
        } catch (failure: Exception) {
            error = failure.message ?: "Could not load titles."
        } finally {
            loading = false
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        BrandHeader(if (mediaType == "movie") "Movies for every mood" else "Explore TV series")
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            filters.forEach { filter ->
                NativeFilterChip(
                    label = filter.label,
                    selected = selectedFilter == filter.key,
                    onClick = {
                        if (selectedFilter != filter.key) {
                            selectedFilter = filter.key
                            page = 1
                            response = null
                        }
                    },
                )
            }
        }

        when {
            loading && response == null -> LoadingPanel("Loading titles…", Modifier.weight(1f))
            error != null && response == null -> NoticePanel(
                message = error.orEmpty(),
                action = "Try again",
                onAction = { retry++ },
                modifier = Modifier.weight(1f),
            )
            else -> LazyVerticalGrid(
                columns = GridCells.Adaptive(minSize = 108.dp),
                modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp),
            ) {
                items(response?.items.orEmpty(), key = { "${it.mediaType}-${it.id}" }) { item ->
                    MediaCard(
                        item = item,
                        onClick = { onOpenMedia(item) },
                        modifier = Modifier.fillMaxWidth(),
                    )
                }
                if (error != null) {
                    item(span = { GridItemSpan(maxLineSpan) }) {
                        Text(
                            error.orEmpty(),
                            color = Color(0xFFFF8B8B),
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                }
                if (page < (response?.totalPages ?: 1)) {
                    item(span = { GridItemSpan(maxLineSpan) }) {
                        Button(
                            onClick = { page++ },
                            enabled = !loading,
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF242424)),
                        ) {
                            Text(if (loading) "Loading…" else "Load more")
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun SearchScreen(onOpenMedia: (MediaItem) -> Unit) {
    var query by rememberSaveable { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf("all") }
    var response by remember { mutableStateOf<MediaPage?>(null) }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val keyboard = LocalSoftwareKeyboardController.current

    LaunchedEffect(query) {
        val cleaned = query.trim()
        if (cleaned.isBlank()) {
            response = null
            error = null
            loading = false
        } else {
            delay(350)
            loading = true
            error = null
            try {
                response = TmdbRepository.search(cleaned)
            } catch (failure: Exception) {
                error = failure.message ?: "Search failed."
                response = null
            } finally {
                loading = false
            }
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        BrandHeader("Find your next watch")
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            label = { Text("Movies and TV shows") },
            singleLine = true,
            shape = RoundedCornerShape(16.dp),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Text,
                imeAction = ImeAction.Search,
            ),
            keyboardActions = KeyboardActions(onSearch = { keyboard?.hide() }),
            leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null) },
        )
        if (!query.isBlank()) {
            Row(
                modifier = Modifier
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                listOf("all" to "All", "movie" to "Movies", "tv" to "TV").forEach { (key, label) ->
                    NativeFilterChip(
                        label = label,
                        selected = filter == key,
                        onClick = { filter = key },
                    )
                }
            }
        }

        when {
            query.isBlank() -> EmptyMessage("Search by title, actor, or keyword.")
            loading && response == null -> LoadingPanel("Searching…", Modifier.weight(1f))
            error != null -> NoticePanel(error.orEmpty(), modifier = Modifier.weight(1f))
            else -> {
                val filtered = response?.items.orEmpty().filter {
                    filter == "all" || it.mediaType == filter
                }
                if (filtered.isEmpty()) {
                    EmptyMessage("No matching titles. Try another search.")
                } else {
                    MediaGrid(filtered, onOpenMedia)
                }
            }
        }
    }
}

@Composable
private fun MediaGrid(items: List<MediaItem>, onOpenMedia: (MediaItem) -> Unit) {
    LazyVerticalGrid(
        columns = GridCells.Adaptive(minSize = 108.dp),
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
        items(items, key = { "${it.mediaType}-${it.id}" }) { item ->
            MediaCard(
                item = item,
                onClick = { onOpenMedia(item) },
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

@Composable
private fun NativeFilterChip(label: String, selected: Boolean, onClick: () -> Unit) {
    FilterChip(
        selected = selected,
        onClick = onClick,
        label = { Text(label) },
        colors = FilterChipDefaults.filterChipColors(
            selectedContainerColor = Color(0xFF3A1114),
            selectedLabelColor = Color.White,
        ),
    )
}

@Composable
private fun LoadingPanel(message: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        CircularProgressIndicator(color = BrandRed, modifier = Modifier.size(36.dp))
        Text(message, color = MutedText, modifier = Modifier.padding(top = 14.dp))
    }
}

@Composable
private fun NoticePanel(
    message: String,
    action: String? = null,
    onAction: (() -> Unit)? = null,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Text(message, color = Color(0xFFFFA0A0), style = MaterialTheme.typography.bodyMedium)
        if (action != null && onAction != null) {
            TextButton(onClick = onAction) { Text(action, color = Color(0xFFFF6B6B)) }
        }
    }
}

@Composable
private fun EmptyMessage(message: String) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(32.dp),
        contentAlignment = Alignment.Center,
    ) {
        Text(message, color = MutedText)
    }
}

@Composable
private fun AccountScreen() {
    val accountViewModel: AccountViewModel = viewModel()
    val state by accountViewModel.state.collectAsStateWithLifecycle()
    AccountContent(state, accountViewModel)
}

@Composable
private fun AccountContent(
    state: me.faynx.streamx.data.AccountUiState,
    viewModel: AccountViewModel,
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
    ) {
        BrandHeader("Your FAYNX account")
        if (state.loading && state.session == null && state.error == null) {
            LoadingPanel("Checking your account…", Modifier.weight(1f))
        } else if (state.session != null) {
            val session = state.session
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 28.dp),
            ) {
                Text(
                    session.displayName.ifBlank { "Welcome back" },
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.Bold,
                )
                Text(session.email, color = MutedText, modifier = Modifier.padding(top = 6.dp))
                Button(
                    onClick = viewModel::signOut,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 22.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF252525)),
                ) {
                    Text("Sign out")
                }
            }
        } else {
            AuthForm(state, viewModel)
        }
        Spacer(Modifier.weight(1f))
        Text(
            text = androidx.compose.ui.res.stringResource(me.faynx.streamx.R.string.tmdb_attribution),
            color = MutedText,
            style = MaterialTheme.typography.labelSmall,
            modifier = Modifier.padding(vertical = 18.dp),
        )
    }
}

@Composable
private fun AuthForm(
    state: me.faynx.streamx.data.AccountUiState,
    viewModel: AccountViewModel,
) {
    var creatingAccount by rememberSaveable { mutableStateOf(false) }
    var displayName by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(top = 22.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Text(
            if (creatingAccount) "Create your account" else "Sign in",
            style = MaterialTheme.typography.titleLarge,
            fontWeight = FontWeight.Bold,
        )
        if (creatingAccount) {
            OutlinedTextField(
                value = displayName,
                onValueChange = { displayName = it },
                modifier = Modifier.fillMaxWidth(),
                label = { Text("Name") },
                singleLine = true,
            )
        }
        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Email") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email),
        )
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            modifier = Modifier.fillMaxWidth(),
            label = { Text("Password") },
            singleLine = true,
            visualTransformation = androidx.compose.ui.text.input.PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
        )
        state.error?.let { Text(it, color = Color(0xFFFF8B8B)) }
        state.message?.let { Text(it, color = Color(0xFF8FE0A1)) }
        Button(
            onClick = {
                if (creatingAccount) {
                    viewModel.signUp(email, password, displayName)
                } else {
                    viewModel.signIn(email, password)
                }
            },
            enabled = !state.loading,
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
            colors = ButtonDefaults.buttonColors(containerColor = BrandRed),
        ) {
            if (state.loading) {
                CircularProgressIndicator(color = Color.White, modifier = Modifier.size(20.dp))
            } else {
                Text(if (creatingAccount) "Create account" else "Sign in")
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = { creatingAccount = !creatingAccount }) {
                Text(
                    if (creatingAccount) "Already have an account? Sign in"
                    else "New to FAYNX? Create account",
                    color = Color(0xFFFF7777),
                )
            }
        }
        if (!creatingAccount) {
            TextButton(
                onClick = { viewModel.sendPasswordReset(email) },
                enabled = !state.loading,
            ) {
                Text("Forgot password?", color = MutedText)
            }
        }
    }
}
