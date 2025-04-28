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
      return config && config.name && config.description ? {
        name: config.name,
        description: config.description
      } : null;
    })
    .filter(Boolean);
};

const loadMenuCommands = async (isReload = false) => {
  const commands = loadCommands();

  if (isReload) {
    try {
      // Delete existing menu commands first
      await sendMessengerProfileRequest('delete', '/547111781809784/messenger_profile', { fields: ['commands'] });
      console.log('Menu commands deleted successfully.');
    } catch (error) {
      console.error('Error deleting old menu commands:', error);
    }
  }

  try {
    // Load new menu commands
    await sendMessengerProfileRequest('post', '/547111781809784/messenger_profile', {
      commands: [{ locale: 'default', commands }],
    });
    console.log('Menu commands loaded successfully.');
  } catch (error) {
    console.error('Error loading new menu commands:', error);
  }
};

const watchCommands = () => {
  fs.watch(COMMANDS_PATH, (eventType, filename) => {
    if (filename.endsWith('.js')) {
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