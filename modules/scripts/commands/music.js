const fs = require("fs");
const path = require("path");
const axios = require("axios");
const ytSearch = require("yt-search");

module.exports.config = {
  name: "music",
  version: "1.0",
  author: "Jay Devs",
  description: "Play music from YouTube",
  category: "Utility",
  cooldowns: 30,
  usePrefix: false,
  adminOnly: false
};

module.exports.run = async function ({ event, args }) {
  const text = args.join(" ");

  if (!text) {
    api.sendMessage(
      "⚠️ Please provide the title or name of the music.",
      event.sender.id
    );
    return;
  }

  api.sendMessage(`🔍 Searching for "${text}"...`, event.sender.id);

  try {
    const result = await ytSearch(text);

    if (!result || !result.videos.length) {
      api.sendMessage(
        "Error: No music found with the provided title.",
        event.sender.id
      );
      return;
    }

    const videoId = result.videos[0].videoId;
    const link = `https://youtu.be/${videoId}`;

    const ytdlResponse = await axios.get(`https://yt-video-production.up.railway.app/ytdl?url=${link}`);

    const audioUrl = ytdlResponse.data.audio;

    if (!audioUrl) {
      api.sendMessage(
        "Error: No music found in your provided title.",
        event.sender.id
      );
      return;
    }

    try {
      await api.sendAttachment("url", audioUrl, event.sender.id);
    } catch (sendErr) {
      console.error("[Attachment ERROR]", sendErr);
      api.sendMessage(
        "Error: Failed to send the audio file.",
        event.sender.id
      );
    }

  } catch (error) {
    console.error("[ERROR]", error);
    api.sendMessage(
      "Error: An unexpected error occurred during the process.",
      event.sender.id
    );
  }
};