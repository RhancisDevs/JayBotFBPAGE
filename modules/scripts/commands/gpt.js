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
    try {
      const r = await axios.get(`https://ap-is-ivory.vercel.app/api/jayai?userMessage=${encodeURIComponent(prompt)}`);
      return r.data.result;
    } catch (err) {
      console.error("Error calling AI API:", err);
      return "Sorry, I couldn't get a response.";
    }
  }

  if (event.type === "message") {
    const prompt = args.join(" ");
    if (!prompt) {
      return api.sendMessage("Is there anything I can help you with?", event.sender.id);
    }

    api.sendTypingIndicator(event.sender.id);

    try {
      const reply = await ai(prompt);
      await api.sendMessage(reply, event.sender.id);
    } catch (err) {
      console.error("Failed to send AI response:", err);
      await api.sendMessage("An error occurred while processing your request.", event.sender.id);
    }

  } else if (event.type === "message_reply") {
    const prompt = `Message: "${args.join(" ")}"\n\nReplying to: "${event.messageReply?.body || 'Unknown message'}"`;

    try {
      const reply = await ai(prompt);
      await api.sendMessage(reply, event.sender.id);
    } catch (err) {
      console.error("Failed to send AI response:", err);
      await api.sendMessage("An error occurred while processing your request.", event.sender.id);
    }
  }
};