const axios = require("axios");

module.exports.config = {
  name: "paraphrase",
  version: "1.0",
  author: "Jay Devs",
  description: "Paraphrase the provided text.",
  category: "Utility",
  cooldowns: 30,
  usePrefix: true,
  adminOnly: false
};

module.exports.run = async function ({ event, args }) {
  const inputText = args.join(" ").trim();

  if (!inputText) {
    return api.sendMessage("⚠️ Please provide some text to paraphrase.", event.sender.id);
  }

  api.sendTypingIndicator(event.sender.id);

  try {
    const response = await axios.get(`https://kaiz-apis.gleeze.com/api/paraphrase`, {
      params: { text: inputText }
    });

    const paraphrased = response.data.response;

    if (paraphrased) {
      api.sendMessage(`✍️ Paraphrased Text:\n${paraphrased}`, event.sender.id);
    } else {
      api.sendMessage("❌ Couldn't paraphrase your text. Please try again later.", event.sender.id);
    }
  } catch (error) {
    console.error("Paraphrase API Error:", error.response?.data || error.message || error);
    api.sendMessage("❌ An error occurred while paraphrasing. Please try again later.", event.sender.id);
  }
};
