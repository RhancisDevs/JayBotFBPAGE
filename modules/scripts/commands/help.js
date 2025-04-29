const fs = require("fs");
const path = require("path");

module.exports.config = {
  name: "help",
  author: "Jay Devs",
  version: "1.0",
  category: "Utility",
  description: "Sends a back greeting message and lists all commands.",
  adminOnly: false,
  usePrefix: true,
  cooldown: 5,
};

module.exports.run = async function ({ event, api }) {
  if (event.type === "message" || (event.postback && event.postback.payload === "HELP_PAYLOAD")) {
    const commandsPath = path.join(__dirname, "../commands");
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

    const quickReplies = [];

    for (const file of commandFiles) {
      const command = require(path.join(commandsPath, file));
      if (command.config) {
        quickReplies.push({
          content_type: "text",
          title: command.config.name,
          payload: `COMMAND_${command.config.name.toUpperCase()}`
        });
      }
    }

    await api.graph({
      messaging_type: "RESPONSE",
      recipient: {
        id: event.sender.id
      },
      message: {
        text: "👇 Tap a command below:",
        quick_replies: quickReplies.slice(0, 13)
      }
    });
  }
};
