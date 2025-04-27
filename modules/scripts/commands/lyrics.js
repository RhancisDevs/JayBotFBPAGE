const axios = require('axios');

module.exports.config = {
  name: "lyrics",
  version: "1.0",
  author: "Jay Devs",
  description: "Search lyrics",
  category: "Utility",
  adminOnly: false,
  cooldowns: 30,
  usePrefix: false
};

module.exports.run = async function ({ event, args }) {
  var title = args.join('');

  if (!title) {
    return api.sendMessage("Please input song title").catch(err => {
      console.log(err);
  })
  }

  try {
  api.sendMessage("Searching for lyrics...", event.sender.id).catch(err => {
        console.log(err);
    });
  const response = await axios.get(`https://jaysapi.netlify.app/.netlify/functions/lyrics?title=${title}`);
    var data = response.data;
    var message = `Title: ${data.title} By ${data.artist}\nLyrics: ${data.lyrics}`;

api.sendMessage(message, event.sender.id)
  } catch(error) {
    api.sendMessage("Error while searching for lyrics")
  }
};