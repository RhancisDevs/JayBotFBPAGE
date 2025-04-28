const axios = require("axios");

module.exports.config = {
  name: "grammar",
  version: "1.0",
  author: "Jay Devs",
  description: "Check and correct grammar mistakes in the provided text.",
  category: "Utility",
  cooldowns: 30,
  usePrefix: true,
  adminOnly: false
};

module.exports.run = async function ({ event, args }) {
  const inputText = args.join(" ");

  if (!inputText) {
    return api.sendMessage("⚠️ Please provide some text to check for grammar mistakes.", event.sender.id);
  }

  const options = {
    method: 'POST',
    url: 'https://grammer-checker1.p.rapidapi.com/v1/grammer-checker',
    headers: {
      'x-rapidapi-key': '4c1740182amsh98725e4bc9a1ff3p1919bajsn5f13fc90873e',
      'x-rapidapi-host': 'grammer-checker1.p.rapidapi.com',
      'Content-Type': 'application/json'
    },
    data: {
      text: inputText
    }
  };

api.sendTypingIndicator(event.sender.id);

  try {
    const response = await axios.request(options);
    const data = response.data.errors;

    const correctedText = data.correction || "No correction provided.";
    const errorDetails = data.error || "No errors found.";

    const message = `✅ Corrected Text:\n${correctedText}\n\n❗ Error Details:\n${errorDetails}`;

    api.sendMessage(message, event.sender.id);
  } catch (error) {
    console.error("Grammar Checker API Error:", error.response?.data || error.message || error);
    api.sendMessage("❌ An error occurred while checking grammar. Please try again later.", event.sender.id);
  }
};