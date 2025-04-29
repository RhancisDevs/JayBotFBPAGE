const axios = require("axios");

module.exports.config = {
  name: "Summarize",
  version: "1.0",
  author: "Jay Devs",
  description: "Summarize the provided text.",
  category: "Utility",
  cooldowns: 30,
  usePrefix: true,
  adminOnly: false
};

module.exports.run = async function ({ event, args }) {
  const inputText = args.join(" ");
  
  if (!inputText) {
    return api.sendMessage("⚠️ Please provide some text to summarize.", event.threadID, event.messageID);
  }

  api.sendTypingIndicator(event.sender.id);

  try {
    const response = await axios.get(`https://kaiz-apis.gleeze.com/api/summarizer`, {
      params: { text: inputText }
    });

    const summary = response.data.summary;

    if (summary) {
      api.sendMessage(`📝 Summary:\n${summary}`, event.sender.id);
    } else {
      api.sendMessage("❌ Couldn't generate a summary. Please try again later.", event.sender.id);
    }
  } catch (error) {
    console.error("Summarizer API Error:", error.response?.data || error.message || error);
    api.sendMessage("❌ An error occurred while summarizing. Please check your input or try again later.", event.sender.id);
  }
};