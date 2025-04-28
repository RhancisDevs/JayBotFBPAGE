const fs = require('fs');
const path = require('path');
const axios = require('axios');

const COMMANDS_PATH = path.join(__dirname, 'commands');
const PAGE_ACCESS_TOKEN = global.config.PAGE_ACCESS_TOKEN;

const sendMessengerProfileRequest = async (method, url, data = null) => {
  try {
    const response = await axios({
      method,
      url: `https://graph.facebook.com/v21.0${url}?access_token=${PAGE_ACCESS_TOKEN}`,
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
      return command.name && command.description ? { name: command.name, description: command.description } : null;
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