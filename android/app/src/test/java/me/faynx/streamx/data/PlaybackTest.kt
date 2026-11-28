package me.faynx.streamx.data

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class PlaybackTest {
    @Test
    fun moviePlaybackUsesTheAuthorizedProviderUrl() {
        assertEquals(
            "https://nxsha.space/embed/movie/550?color=netflix",
            playbackUrl("movie", 550),
        )
    }

    @Test
    fun tvPlaybackRequiresPositiveSeasonAndEpisodeNumbers() {
        assertEquals(
            "https://nxsha.space/embed/tv/1399/1/2?color=netflix",
            playbackUrl("tv", 1399, season = 1, episode = 2),
        )
        assertNull(playbackUrl("tv", 1399, season = 0, episode = 2))
        assertNull(playbackUrl("tv", 1399, season = 1, episode = null))
    }

    @Test
    fun rejectsInvalidIdsAndUnsupportedTypes() {
        assertNull(playbackUrl("movie", 0))
        assertNull(playbackUrl("person", 1))
    }
}
