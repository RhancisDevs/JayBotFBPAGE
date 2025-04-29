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
    let message = "Here’s a list of available commands:\n\n";

    for (const file of commandFiles) {
      const command = require(path.join(commandsPath, file));
      if (command.config) {
        const prefix = command.config.usePrefix ? "/" : "";
        message += `${prefix}${command.config.name}\n`;
        message += `Author: ${command.config.author}\n`;
        message += `Description: ${command.config.description}\n\n`;
        quickReplies.push({
          content_type: "text",
          title: command.config.name,
          payload: `COMMAND_${prefix}${command.config.name.toUpperCase()}`
        });
      }
    }

    message += "Feel free to use these commands. Just tap a button below.";

    await api.graph({
      messaging_type: "RESPONSE",
      recipient: {
        id: event.sender.id
      },
      message: {
        text: message
      }
    });

    await api.graph({
      messaging_type: "RESPONSE",
      recipient: {
        id: event.sender.id
      },
      message: {
        text: "Pick a command to get started:",
        quick_replies: quickReplies.slice(0, 13)
      }
    });
  }
};