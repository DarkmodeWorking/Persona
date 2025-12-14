import Slider from "@react-native-community/slider";
import { Audio, InterruptionModeAndroid } from "expo-av";
import { Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  Modal,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import songs from "../../data/songs.json";

export default function App() {
  const [sound, setSound] = useState(null);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(1);
  const [showPlayer, setShowPlayer] = useState(false);

  // 🎧 Background playback
  
Audio.setAudioModeAsync({
  staysActiveInBackground: true,
  shouldDuckAndroid: false,
  interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
});

  useEffect(() => {
    return () => sound && sound.unloadAsync();
  }, [sound]);

  const onPlaybackStatusUpdate = (status) => {
    if (!status.isLoaded) return;
    setPosition(status.positionMillis);
    setDuration(status.durationMillis || 1);
    setIsPlaying(status.isPlaying);
  };

  const playPauseSong = async (song) => {
    if (currentSong?.id === song.id && sound) {
      isPlaying ? await sound.pauseAsync() : await sound.playAsync();
      return;
    }

    if (sound) await sound.unloadAsync();

    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: song.audio },
      { shouldPlay: true },
      onPlaybackStatusUpdate
    );

    setSound(newSound);
    setCurrentSong(song);
    setShowPlayer(true);
  };

  const seekAudio = async (value) => {
    if (sound) {
      await sound.setPositionAsync(value);
    }
  };

  const formatTime = (ms) => {
    const min = Math.floor(ms / 60000);
    const sec = Math.floor((ms % 60000) / 1000);
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  const SongItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => playPauseSong(item)}
      className="flex-row items-center bg-neutral-900 p-3 rounded-xl mb-3"
    >
      <Image source={{ uri: item.image }} className="w-14 h-14 rounded-lg mr-3" />
      <View className="flex-1">
        <Text className="text-white font-semibold">{item.title}</Text>
        <Text className="text-gray-400 text-sm">{item.artist}</Text>
      </View>
      <Text className="text-[#BF00FF] text-xl pr-4">
        {currentSong?.id === item.id && isPlaying ? <Pause size={15} color="#BF00FF" /> : <Play size={15} color="white" />}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-black pt-12 px-4">
      <Text className="text-[#BF00FF] font-black text-4xl  mb-6 text-center">
        PERSONA
      </Text>

      <FlatList
        data={songs}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <SongItem item={item} />}
        contentContainerStyle={{ paddingBottom: 120 }}
      />

      {/* 🎧 MINI PLAYER */}
      {currentSong && (
        <TouchableOpacity
          onPress={() => setShowPlayer(true)}
          className="absolute bottom-0 left-0 right-0 bg-neutral-900 px-6 py-3 flex-row items-center"
        >
          <Image source={{ uri: currentSong.image }} className="w-12 h-12 rounded-lg mr-3" />
          <View className="flex-1">
            <Text className="text-white">{currentSong.title}</Text>
            <Text className="text-gray-400 text-sm">{currentSong.artist}</Text>
          </View>
          <TouchableOpacity onPress={() => playPauseSong(currentSong)}>
            <Text className="text-[#BF00FF] text-2xl">
              {isPlaying ? <Pause size={25} color="#BF00FF" /> : <Play size={25} color="#BF00FF" />}
            </Text>
          </TouchableOpacity>
        </TouchableOpacity>
      )}

      {/* 🎵 FULL PLAYER (Spotify-style) */}
      <Modal visible={showPlayer} animationType="slide">
        <View className="flex-1 bg-black px-6 pt-16">
          <TouchableOpacity onPress={() => setShowPlayer(false)}>
            <Text className="bg-[#BF00FF] text-xl font-bold mx-10 rounded-xl text-black text-center mb-6">⬇ COLLAPSE ⬇</Text>
          </TouchableOpacity>

          <Image
            source={{ uri: currentSong?.image }}
            className="w-full h-80 rounded-2xl mb-6"
          />

          <Text className="text-white text-2xl font-bold text-center">
            {currentSong?.title}
          </Text>
          <Text className="text-gray-400 text-center mb-6">
            {currentSong?.artist}
          </Text>

          {/* ⏱ Progress bar */}
          <Slider
            minimumValue={0}
            maximumValue={duration}
            value={position}
            onSlidingComplete={seekAudio}
            minimumTrackTintColor="#BF00FF"
            maximumTrackTintColor="#BF00FF"
            thumbTintColor="#BF00FF"
          />

          <View className="flex-row justify-between">
            <Text className="text-gray-400 text-xs">{formatTime(position)}</Text>
            <Text className="text-gray-400 text-xs">{formatTime(duration)}</Text>
          </View>

          {/* ▶ Controls */}
          <TouchableOpacity
            onPress={() => playPauseSong(currentSong)}
            className="bg-[#BF00FF] w-20 h-20 rounded-full items-center justify-center self-center mt-10"
          >
            <Text className="text-black text-3xl font-bold">
              {isPlaying ? <Pause size={25} color="black" /> : <Play size={25} color="black" />}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}
