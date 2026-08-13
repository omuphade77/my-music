import { useEffect, useState } from "react";
import "./App.css";
import { extractMetadata } from "./utils/metadata";
import { useMusicPlayer } from "./hooks/useMusicPlayer";
import {
  getSongs,
  saveSongs,
  deleteSong,
  clearSongs,
  updateSong,
} from "./utils/storage";
function App() {
  const [songs, setSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFavorites, setShowFavorites] = useState(false);
  useEffect(() => {
    const loadSongs = async () => {
      try {
        const savedSongs = await getSongs();

        const songsWithUrls = savedSongs.map((song) => {
          let artwork = null;

          if (song.artworkBlob) {
            artwork = URL.createObjectURL(song.artworkBlob);
          }

          return {
            ...song,

            url: URL.createObjectURL(song.file),

            artwork,
          };
        });

        setSongs(songsWithUrls);
      } catch (error) {
        console.error("Failed to load songs:", error);
      }
    };

    loadSongs();
  }, []);
  const {
    currentSong,
    isPlaying,
    isShuffle,
    isRepeat,
    currentTime,
    duration,
    volume,
    queue,
    playSong,
    togglePlay,
    nextSong,
    previousSong,
    seek,
    changeVolume,
    toggleShuffle,

    toggleRepeat,
  } = useMusicPlayer(songs);

  const handleUpload = async (event) => {
    const files = Array.from(event.target.files);

    const audioFiles = files.filter((file) => file.type.startsWith("audio/"));

    if (audioFiles.length === 0) return;

    const newSongs = [];

    for (const file of audioFiles) {
      const metadata = await extractMetadata(file);

      let artwork = null;

      if (metadata.artworkBlob) {
        artwork = URL.createObjectURL(metadata.artworkBlob);
      }

      newSongs.push({
        id: `${Date.now()}-${Math.random()}`,

        name: metadata.title,
        artist: metadata.artist,
        album: metadata.album,
        year: metadata.year,

        artwork,
        artworkBlob: metadata.artworkBlob,

        file,

        url: URL.createObjectURL(file),

        favorite: false,
      });
    }

    try {
      await saveSongs(newSongs);

      setSongs((previous) => [...previous, ...newSongs]);
    } catch (error) {
      console.error("Failed to save songs:", error);
    }

    event.target.value = "";
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
  };
  const removeSong = async (songId) => {
    try {
      await deleteSong(songId);

      setSongs((previous) => {
        const songToRemove = previous.find((song) => song.id === songId);

        if (songToRemove) {
          URL.revokeObjectURL(songToRemove.url);
        }

        return previous.filter((song) => song.id !== songId);
      });
    } catch (error) {
      console.error("Failed to remove song:", error);
    }
  };

  const removeAllSongs = async () => {
    const confirmed = window.confirm("Remove all songs from your library?");

    if (!confirmed) return;

    try {
      await clearSongs();

      songs.forEach((song) => {
        URL.revokeObjectURL(song.url);
      });

      setSongs([]);
    } catch (error) {
      console.error("Failed to clear library:", error);
    }
  };

  const toggleFavorite = async (songId) => {
    const song = songs.find((item) => item.id === songId);

    if (!song) return;

    const updatedSong = {
      ...song,
      favorite: !song.favorite,
    };

    try {
      await updateSong(updatedSong);

      setSongs((previous) =>
        previous.map((item) => (item.id === songId ? updatedSong : item)),
      );
    } catch (error) {
      console.error("Failed to update favorite:", error);
    }
  };
  const filteredSongs = songs.filter((song) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      song.name?.toLowerCase().includes(query) ||
      song.artist?.toLowerCase().includes(query) ||
      song.album?.toLowerCase().includes(query);

    const matchesFavorite = !showFavorites || song.favorite;

    return matchesSearch && matchesFavorite;
  });
  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="brand-icon">♫</div>

          <div>
            <h1>My Music</h1>
            <p>Your music. Your rules.</p>
          </div>
        </div>

        <label className="upload-button">
          <span>＋</span>
          Add Songs
          <input
            type="file"
            accept="audio/*"
            multiple
            onChange={handleUpload}
          />
        </label>
      </header>

      <main className="main-content">
        <section className="hero">
          <div className="hero-text">
            <p className="eyebrow">YOUR PERSONAL PLAYER</p>

            <h2>
              Your music,
              <br />
              <span>without interruptions.</span>
            </h2>

            <p className="hero-description">
              Add your favorite songs and let them play randomly, one after
              another.
            </p>

            <label className="hero-upload">
              <span>＋</span>
              Add your songs
              <input
                type="file"
                accept="audio/*"
                multiple
                onChange={handleUpload}
              />
            </label>
          </div>

          <div className="hero-art">
            <div className="vinyl">
              <div className="vinyl-center">♫</div>
            </div>
          </div>
        </section>

        <section className="library-section">
          <div className="library-top">
            <div className="section-header">
              <div>
                <p className="eyebrow">LIBRARY</p>

                <h2>Your Songs</h2>
              </div>

              <div className="library-actions">
                <span className="song-count">
                  {songs.length} {songs.length === 1 ? "song" : "songs"}
                </span>

                {songs.length > 0 && (
                  <button className="clear-button" onClick={removeAllSongs}>
                    Clear library
                  </button>
                )}
              </div>
            </div>

            <div className="library-tools">
              <div className="search-box">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search your music..."
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />

                {searchQuery && (
                  <button onClick={() => setSearchQuery("")}>×</button>
                )}
              </div>

              <button
                className={`favorite-filter ${
                  showFavorites ? "favorite-filter-active" : ""
                }`}
                onClick={() => setShowFavorites((previous) => !previous)}
              >
                ♥ Favorites
              </button>
            </div>
          </div>

          {songs.length === 0 ? (
            <div className="empty-library">
              <div className="empty-icon">♫</div>

              <h3>Your library is empty</h3>

              <p>Add your downloaded songs to start listening.</p>
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="empty-library">
              <div className="empty-icon">🔍</div>

              <h3>No songs found</h3>

              <p>Try a different search or check your favorites.</p>
            </div>
          ) : (
            <div className="song-list">
              {filteredSongs.map((song, index) => (
                <div
                  key={song.id}
                  className={`song-item ${
                    currentSong?.id === song.id ? "active" : ""
                  }`}
                  onClick={() => {
                    const actualIndex = songs.findIndex(
                      (item) => item.id === song.id,
                    );

                    playSong(actualIndex);
                  }}
                >
                  <span className="song-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="song-cover">
                    {song.artwork ? <img src={song.artwork} alt="" /> : "♫"}
                  </div>

                  <div className="song-details">
                    <h3>{song.name}</h3>

                    <p>{song.artist || "Unknown Artist"}</p>
                  </div>

                  <div className="song-actions">
                    <button
                      className={`favorite-button ${
                        song.favorite ? "favorite-active" : ""
                      }`}
                      onClick={(event) => {
                        event.stopPropagation();

                        toggleFavorite(song.id);
                      }}
                    >
                      {song.favorite ? "♥" : "♡"}
                    </button>

                    <span className="song-action">
                      {currentSong?.id === song.id && isPlaying ? "▶" : "♪"}
                    </span>

                    <button
                      className="delete-song"
                      onClick={(event) => {
                        event.stopPropagation();

                        removeSong(song.id);
                      }}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* UP NEXT */}
        <section className="queue-section">
          <div className="section-header">
            <div>
              <p className="eyebrow">QUEUE</p>

              <h2>Up Next</h2>
            </div>

            <span className="song-count">{queue.length} songs</span>
          </div>

          {queue.length === 0 ? (
            <div className="queue-empty">
              <span>♫</span>
              <p>Your next songs will appear here.</p>
            </div>
          ) : (
            <div className="queue-list">
              {queue.map((song, index) => (
                <div className="queue-item" key={song.id}>
                  <span className="queue-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="queue-cover">
                    {song.artwork ? <img src={song.artwork} alt="" /> : "♫"}
                  </div>

                  <div className="queue-info">
                    <h3>{song.name}</h3>

                    <p>{song.artist || "Unknown Artist"}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {currentSong && (
        <div className="bottom-player">
          <div className="now-playing">
            <div className="mini-cover">
              {currentSong.artwork ? (
                <img src={currentSong.artwork} alt="" />
              ) : (
                "♫"
              )}
            </div>

            <div className="now-playing-info">
              <h3>{currentSong.name}</h3>
              <p>{currentSong.artist || "Unknown Artist"}</p>
            </div>
          </div>

          <div className="main-player">
            <div className="player-controls">
              <button
                className={isShuffle ? "control-active" : ""}
                onClick={toggleShuffle}
                title="Shuffle"
              >
                🔀
              </button>

              <button onClick={previousSong} title="Previous">
                ⏮
              </button>

              <button className="play-button" onClick={togglePlay}>
                {isPlaying ? "⏸" : "▶"}
              </button>

              <button onClick={nextSong} title="Next">
                ⏭
              </button>

              <button
                className={isRepeat ? "control-active" : ""}
                onClick={toggleRepeat}
                title="Repeat"
              >
                🔁
              </button>
            </div>

            <div className="progress-container">
              <span>{formatTime(currentTime)}</span>

              <input
                type="range"
                min="0"
                max={duration || 0}
                value={currentTime}
                onChange={(event) => seek(Number(event.target.value))}
              />

              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="volume-control">
            <span>🔊</span>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => changeVolume(event.target.value)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
