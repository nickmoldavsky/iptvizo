import { Button, Dimensions, StyleSheet, Text, View } from "react-native";
import React from "react";

import { useLocalSearchParams } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEvent } from "expo";

const channel = () => {
  const params = useLocalSearchParams();
  const { id, uri } = params;

  const videoSource = uri;

  const player = useVideoPlayer(videoSource, (player) => {
    player.loop = true;
    player.play();
    player.timeUpdateEventInterval = 1;
  });

  const { isPlaying } = useEvent(player, "playingChange", {
    isPlaying: player.playing,
  });

  return (
    <View style={styles.container}>
      <VideoView style={styles.video} player={player} />
      <View style={styles.controlsContainer}>
        {/* <Button
          title={isPlaying ? "Pause" : "Play"}
          onPress={() => {
            if (isPlaying) {
              player.pause();
            } else {
              player.play();
            }
          }}
        /> */}
      </View>

      <View style={styles.epg}>
        <Text style={styles.text}>Loading EPG...</Text>
      </View>
      
    </View>
  );
};

export default channel;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 1,
    paddingHorizontal: 0,
  },
  video: {
    width: Dimensions.get("window").width,
    height: 300,
  },
  controlsContainer: {
    padding: 1,
  },
  epg: {
    flex: 1,
    textAlign: "center",
    justifyContent: "center",
  },
  text: {
    color: "#fff",
  },
});
