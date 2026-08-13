import { useEffect, useRef, useState } from "react";

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ];
  }

  return shuffled;
};

export function useMusicPlayer(songs) {
  const audioRef = useRef(new Audio());
  const shuffleQueueRef = useRef([]);
  const playedRef = useRef([]);

  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isShuffle, setIsShuffle] = useState(true);
  const [isRepeat, setIsRepeat] = useState(false);
const [queue, setQueue] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  const currentSong =
    currentIndex >= 0 &&
    currentIndex < songs.length
      ? songs[currentIndex]
      : null;

  useEffect(() => {
    audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
    };

    const updateDuration = () => {
      setDuration(audio.duration || 0);
    };

    audio.addEventListener(
      "timeupdate",
      updateTime
    );

    audio.addEventListener(
      "loadedmetadata",
      updateDuration
    );

    return () => {
      audio.removeEventListener(
        "timeupdate",
        updateTime
      );

      audio.removeEventListener(
        "loadedmetadata",
        updateDuration
      );
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;

    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play();
        return;
      }

      nextSong();
    };

    audio.addEventListener(
      "ended",
      handleEnded
    );

    return () => {
      audio.removeEventListener(
        "ended",
        handleEnded
      );
    };
  }, [
    songs,
    currentIndex,
    isShuffle,
    isRepeat,
  ]);

  useEffect(() => {
    if (!currentSong) return;

    const audio = audioRef.current;

    audio.src = currentSong.url;
    audio.load();

    setCurrentTime(0);

    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [currentSong]);

  useEffect(() => {
    if (songs.length === 0) {
      setCurrentIndex(-1);
      setIsPlaying(false);

      shuffleQueueRef.current = [];
      playedRef.current = [];

      return;
    }

    if (
      currentIndex >= songs.length
    ) {
      setCurrentIndex(
        songs.length - 1
      );
    }
  }, [
    songs.length,
    currentIndex,
  ]);

 const createShuffleQueue = (currentSongIndex = -1) => {
  const indexes = songs
    .map((_, index) => index)
    .filter((index) => index !== currentSongIndex);

  const shuffled = shuffleArray(indexes);

  shuffleQueueRef.current = shuffled;

  playedRef.current =
    currentSongIndex >= 0
      ? [currentSongIndex]
      : [];

  setQueue(
    shuffled.map((index) => songs[index])
  );
};

  const playSong = (index) => {
    if (
      index < 0 ||
      index >= songs.length
    ) {
      return;
    }

    if (isShuffle) {
      createShuffleQueue(index);
    }

    setCurrentIndex(index);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (!currentSong) return;

    const audio = audioRef.current;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => {});
      setIsPlaying(true);
    }
  };

const getNextShuffleIndex = () => {
  if (shuffleQueueRef.current.length === 0) {
    createShuffleQueue(currentIndex);
  }

  const nextIndex =
    shuffleQueueRef.current.shift();

  playedRef.current.push(nextIndex);

  setQueue(
    shuffleQueueRef.current.map(
      (index) => songs[index]
    )
  );

  return nextIndex;
};
const nextSong = () => {
  if (songs.length === 0) return;

  let nextIndex;

  if (isShuffle) {
    nextIndex = getNextShuffleIndex();
  } else {
    nextIndex =
      (currentIndex + 1) % songs.length;

    setQueue(
      songs.slice(nextIndex + 1)
    );
  }

  setCurrentIndex(nextIndex);
  setIsPlaying(true);
};
  const previousSong = () => {
    if (songs.length === 0) return;

    if (
      currentTime > 3
    ) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    const previousIndex =
      currentIndex <= 0
        ? songs.length - 1
        : currentIndex - 1;

    setCurrentIndex(
      previousIndex
    );

    setIsPlaying(true);
  };

  const seek = (time) => {
    audioRef.current.currentTime =
      time;

    setCurrentTime(time);
  };

  const changeVolume = (value) => {
    const newVolume =
      Number(value);

    audioRef.current.volume =
      newVolume;

    setVolume(newVolume);
  };

const toggleShuffle = () => {
  setIsShuffle((previous) => {
    const newValue = !previous;

    if (newValue) {
      createShuffleQueue(currentIndex);
    } else {
      shuffleQueueRef.current = [];
      playedRef.current = [];

      setQueue([]);
    }

    return newValue;
  });
};
  const toggleRepeat = () => {
    setIsRepeat(
      (previous) => !previous
    );
  };

  return {
  currentSong,
  currentIndex,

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
};
}