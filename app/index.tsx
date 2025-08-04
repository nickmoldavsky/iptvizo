import React, { useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  StyleSheet,
  Text,
  View,
  Button,
  FlatList,
  Dimensions,
  TouchableOpacity,
} from "react-native";

import * as SQLite from "expo-sqlite";
import { Parser } from "m3u8-parser";
import { Link, router } from "expo-router";

const index = () => {
  const [db, setDb] = useState(null);
  const [channels, setChannels] = useState([]);

  useEffect(() => {
    fetchChannels();
  }, []);

  //   if (!db) {
  //     return <Text>Loading database...</Text>;
  //   }

  const fetchChannels = async () => {
    const db = await SQLite.openDatabaseAsync("iptv.db");
    if (db) {
      const result = await db.getAllAsync(
        "SELECT id, title, uri, group_title, tvg_id, tvg_logo FROM channels GROUP BY group_title"
      );
      setChannels(result);
    } else {
      console.error("database not found!");
    }
  };

  async function processDataInLoop(dataArray) {
    //console.log('dataarray:', dataArray);
    console.log("dataarray lenth:", dataArray.lenth);
    //return;

    try {
      const db = await SQLite.openDatabaseAsync("iptv.db");
      await db.withTransactionAsync(async () => {
        for (const item of dataArray) {
          console.log("item:", item);
          const data = {};
          console.log("item.length", item.length);
          const customString = item.title;
          const pairs = customString.split(" ");

          pairs.forEach((pair) => {
            const parts = pair.split("=");
            if (parts.length === 2) {
              const key = parts[0].trim();
              let value = parts[1].trim();
              if (key === "tvg-logo") {
                value = value.split(",")[0];
              }
              const new_value = value.replace(/"/g, "");
              data[key] = new_value;
            }
          });

          console.log("data array[]:", data);
          console.log("data[group-title]:", data["group-title"]);
          console.log("data[tvg-id]:", data["tvg-id"]);
          console.log("data[tvg-logo]:", data["tvg-logo"]);
          //return;

          // Perform database operations for each item
          if (item.title && item.uri) {
            await db.runAsync(
              "INSERT INTO channels (title, uri, group_title, tvg_id, tvg_logo) VALUES (?, ?, ?, ?, ?)",
              item.title,
              item.uri,
              data["group-title"],
              data["tvg-id"],
              data["tvg-logo"]
            );
          } else {
            console.log("item data error!");
          }
        }
      });
      fetchChannels();
    } catch (error) {
      console.error("processDataInLoop error", error);
    }
  }

  const parseM3u8File = async (url: string) => {
    try {
      const db = await SQLite.openDatabaseAsync("iptv.db");
      await db.runAsync(`
        CREATE TABLE IF NOT EXISTS channels (
          id INTEGER PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          uri TEXT NOT NULL,
          group_title TEXT NOT NULL,
          tvg_id TEXT NOT NULL,
          tvg_logo TEXT NOT NULL
          );
        `);

      const response = await fetch(url);
      const m3u8Content = await response.text();

      const parser = new Parser();
      parser.push(m3u8Content);
      parser.end();

      const parsedPlaylist = parser.manifest;
      console.log("parsedPlaylist:", parsedPlaylist.segments[0]);
      processDataInLoop(parsedPlaylist.segments);
    } catch (error) {
      console.error("Error parsing M3U8:", error);
    }
  };

  const clearDbTableData = async (table: string) => {
    const db = await SQLite.openDatabaseAsync("iptv.db");
    await db.runAsync(`DROP TABLE IF EXISTS ${table}`);
  };

  const deleteDbTable = async (table: string) => {
    const db = await SQLite.openDatabaseAsync("iptv.db");
    //await db.runAsync(`DELETE FROM ${table}`);
    await db.runAsync(`DROP TABLE IF EXISTS ${table}`);
  };

  const handleNavigate = (id, group_title) => {
    router.push({
      pathname: "/group",
      params: { id, group_title },
    });
  };

  const Item = ({ item }) => (
    <TouchableOpacity onPress={() => handleNavigate(item.id, item.group_title)}>
      <View style={styles.item}>
        <Text style={styles.title}>{item.group_title}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!!!</Text>
      <StatusBar style="auto" />

      <Text style={{ fontSize: 24, marginBottom: 20 }}>
        Expo SQLite Example
      </Text>
      <Button
        title="Add Playlist"
        onPress={() => {
          parseM3u8File(
            "https://pl.ottg.app/get.php?username=uniqueiptv&password=JD9GTX36NL&type=m3u&output=hls"
          );
        }}
      />
      <Button
        title="Clear Table Data"
        onPress={() => clearDbTableData("channels")}
        color="red"
      />
      <Button
        title="Delete Table"
        onPress={() => deleteDbTable("channels")}
        color="red"
      />

      {/* <Link
        style={{ fontSize: 18, marginVertical: 5, color: "white" }}
        href={{
          pathname: "/channel",
          params: {
            id: 123,
            uri: "http://str24.ottg.app/8624/video.m3u8?token=6ea5c698a10a1ae994879edb54502af8",
          },
        }}
      >
        Go to Channel Page
      </Link> */}

      <FlatList
        data={channels}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => <Item item={item} />}
      />
    </View>
  );
};

export default index;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 2,
    justifyContent: "center",
    paddingHorizontal: 1,
  },
  backgroundVideo: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  fullScreen: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  item: {
    backgroundColor: "#fff",
    padding: 5,
    marginVertical: 1,
    marginHorizontal: 1,
  },
  title: {
    fontSize: 22,
  },
});
