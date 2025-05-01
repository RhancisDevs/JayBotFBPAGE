const fs = require("fs");
const path = require("path");
const axios = require("axios");
const ytSearch = require("yt-search");

module.exports.config = {
  name: "Music",
  version: "1.0",
  author: "Jay Devs",
  description: "Play music from YouTube",
  category: "Utility",
  cooldowns: 30,
  usePrefix: true,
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

    const video = result.videos[0].videoId;
    const title = result.videos[0].title;
    const link = `https://youtu.be/${video}`;

    const ytdlResponse = await axios.get(`https://kaiz-apis.gleeze.com/api/mp3yt?url=${link}`);
    console.log(ytdlResponse.data);
    const audioUrl = ytdlResponse.data.download_url;

    if (!audioUrl) {
      api.sendMessage(
        "Error: No music found in your provided title.",
        event.sender.id
      );
      return;
    }

    const tempFilePath = path.join("/tmp", "audio.mp3");
    const writer = fs.createWriteStream(tempFilePath);
    const response = await axios.get(audioUrl, { responseType: 'stream' });

    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    await api.sendMessage(`Here's your music, enjoy! 🎶\n\nBy Jay AI\nTitle: ${title}`, event.sender.id);
    await api.sendAttachment("audio", tempFilePath, event.sender.id);
    fs.unlinkSync(tempFilePath);
    console.log("Sent Successfully!");
  } catch (error) {
    console.error("[ERROR]", error);
    api.sendMessage(
      "Error: An unexpected error occurred during the process.",
      event.sender.id
    );
  }
};
