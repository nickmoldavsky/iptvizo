import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Image,
} from "react-native";
import React, { useEffect, useState } from "react";
import * as SQLite from "expo-sqlite";
import { router, useLocalSearchParams } from "expo-router";

const group = () => {
  const params = useLocalSearchParams();
  const { id, group_title } = params;
  const [channels, setChannels] = useState([]);

  useEffect(() => {
    fetchGroupChannels();
  }, []);

  const fetchGroupChannels = async () => {
    console.log("fetchGroupChannels group_title:", group_title);
    try {
      const db = await SQLite.openDatabaseAsync("iptv.db");
      if (db) {
        const result = await db.getAllAsync(
          `SELECT id, uri, tvg_id, tvg_logo FROM channels WHERE group_title='${group_title}'`
        );
        //console.log("fetchGroupChannels result:", result);
        setChannels(result);
      } else {
        console.error("no db !!!");
      }
    } catch (error) {
      console.error("fetchGroupChannels error:", error);
    }
  };

  const handleNavigate = (id, uri) => {
    router.push({
      pathname: "/channel",
      params: { id, uri },
    });
  };

  const Item = ({ item }) => (
    <TouchableOpacity onPress={() => handleNavigate(item.id, item.uri)}>
      <View style={styles.item}>
        <Image source={{ uri: item.tvg_logo }} style={styles.image} />
        <Text style={styles.title}>{item.tvg_id}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={channels}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Item item={item} />}
      />
    </View>
  );
};

export default group;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 2,
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  item: {
    backgroundColor: "#fff",
    padding: 5,
    marginVertical: 1,
    marginHorizontal: 1,
    flexDirection: "row", // Aligns image and text horizontally
    alignItems: "center",
    
  },
  title: {
    fontSize: 22,
  },
  image: {
    width: 30, 
    height: 30, 
    resizeMode: "cover", // Or 'contain', 'stretch', etc.
    marginBottom: 0,
  },
});
