const { gpt } = require("gpti");

module.exports.config = {
  name: "Jay",
  author: "Jay Devs",
  version: "1.0",
  category: "AI",
  description: "Chat with gpt",
  adminOnly: false,
  usePrefix: false,
  cooldown: 10,
};

module.exports.run = async function ({ event, args, api }) {
  if (event.type === "message") {
    const prompt = args.join(" ");
    if (!prompt) {
      return api.sendMessage("Is there anything I can help you with?", event.sender.id);
    }

    api.sendTypingIndicator(event.sender.id);

    try {
      const data = await gpt.v1({
        prompt,
        model: "GPT-4",
        markdown: false
      });

      await api.sendMessage(data.gpt, event.sender.id);
    } catch (err) {
      console.error("Failed to send GPT response:", err);
    }

  } else if (event.type === "message_reply") {
    const prompt = `Message: "${args.join(" ")}"\n\nReplying to: "${event.messageReply?.body || 'Unknown message'}"`;

    try {
      const data = await gpt.v1({
        prompt,
        model: "GPT-4",
        markdown: false
      });

      await api.sendMessage(data.gpt, event.sender.id);
    } catch (err) {
      console.error("Failed to send GPT response:", err);
    }
  }
};