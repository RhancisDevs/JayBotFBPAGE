const axios = require("axios");

module.exports.config = {
  name: "Jay",
  author: "Jay Devs",
  version: "1.0",
  category: "AI",
  description: "Chat with GPT",
  adminOnly: false,
  usePrefix: false,
  cooldown: 10,
};

module.exports.run = async function ({ event, args }) {

  async function ai(prompt) {
    const options = {
      method: 'POST',
      url: 'https://chatgpt-42.p.rapidapi.com/gpt4',
      headers: {
        'x-rapidapi-key': '4c1740182amsh98725e4bc9a1ff3p1919bajsn5f13fc90873e',
        'x-rapidapi-host': 'chatgpt-42.p.rapidapi.com',
        'Content-Type': 'application/json'
      },
      data: {
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        web_access: false
      }
    };

    try {
      const response = await axios.request(options);
      const result = response.data.result || "No response from AI.";
      await api.sendMessage(result, event.sender.id);
    } catch (err) {
      console.error("Error calling AI API:", err);
      await api.sendMessage("Sorry, I couldn't get a response.", event.sender.id);
    }
  }

  if (event.type === "message") {
    const prompt = args.join(" ");
    if (!prompt) {
      return api.sendMessage("Is there anything I can help you with?", event.sender.id);
    }

    api.sendTypingIndicator(event.sender.id);
    await ai(prompt);

  } else if (event.type === "message_reply") {
    const prompt = `Message: "${args.join(" ")}"\n\nReplying to: "${event.messageReply?.body || 'Unknown message'}"`;

    api.sendTypingIndicator(event.sender.id);
    await ai(prompt);
  }
};