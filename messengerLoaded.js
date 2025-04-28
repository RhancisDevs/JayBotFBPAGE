const fs = require('fs');
const path = require('path');
const axios = require('axios');

const COMMANDS_PATH = path.join(__dirname, 'modules', 'scripts', 'commands');
const PAGE_ACCESS_TOKEN = "EAB8ZAYcwYcE0BOwuVZCyaPeJmoZAiiHhIqwnfpZBZCti3CZA7WXARhtqy1qi0DE16b3F0qAyq3d4Lh6BwLspZBTeHmH40VzRGMqik1rFzZB4DU8kOE66GN6kpFtxsKogleSZCQzKn4ddhZAwqK17Ts8gUfGRxuMlW7G9yzJZAHPBn9HL7W0YfqYTvMCNJFw1YejJpUInAZDZD";

const sendMessengerProfileRequest = async (method, url, data = null) => {
  try {
    const response = await axios({
      method,
      url: `https://graph.facebook.com/v22.0${url}?access_token=${PAGE_ACCESS_TOKEN}`,
      headers: { 'Content-Type': 'application/json' },
      data
    });
    return response.data;
  } catch (error) {
    console.error(`Error in ${method.toUpperCase()} request:`, error.response?.data || error.message);
    throw error;
  }
};

const loadCommands = () => {
  return fs.readdirSync(COMMANDS_PATH)
    .filter(file => file.endsWith('.js'))
    .map(file => {
      delete require.cache[require.resolve(path.join(COMMANDS_PATH, file))];
      const command = require(path.join(COMMANDS_PATH, file));
      const config = command.config;
      
  const commandName = config && config.name && config.description ? (
    config.usePrefix ? `/${config.name}` : config.name
  ) : null;

  return commandName ? { name: commandName, description: config.description } : null;
  })
  .filter(Boolean);
};

const loadMenuCommands = async (isReload = false) => {
  const commands = loadCommands();

  if (isReload) {
    await sendMessengerProfileRequest('delete', '/me/messenger_profile', { fields: ['commands'] });
    console.log('Menu commands deleted successfully.');
  }

  await sendMessengerProfileRequest('post', '/me/messenger_profile', {
    commands: [{ locale: 'default', commands }],
  });

  console.log('Menu commands loaded successfully.');
};

const watchCommands = () => {
  fs.watch(COMMANDS_PATH, (eventType, filename) => {
    if (['change', 'rename'].includes(eventType) && filename.endsWith('.js')) {
      loadMenuCommands(true).catch(error => {
        console.error('Error reloading menu commands:', error);
      });
    }
  });
};

module.exports = {
  loadMenuCommands,
  watchCommands
};