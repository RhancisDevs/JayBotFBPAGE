module.exports.config = {
  name: "Test",
  author: "Jay Devs",
  version: "1.0",
  category: "AI",
  description: "TRY LANGGFGGGGGGGG!!!!",
  adminOnly: false,
  usePrefix: false,
  cooldown: 10,
};

module.exports.run = async function({ event }) {
  api.graph({
  recipient: {
    id: event.sender.id
  },
  message: {
    attachment: {
      type: 'template',
      payload: {
        template_type: 'generic',
        elements: [
          {
            title: 'Chat a stranger',
            subtitle: 'Looking for a chatmate? Try "/chat" to find your future partner!',
            image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcUXIuQOSd6AwHJQbXFX7bOB3H3KM8G0svB8uKXIXogbrdHeOWuS5HJJ7N&s=10',
            buttons: [
              {
                type: 'postback',
                title: '/chat',
                payload: 'CHAT_PAYLOAD'
              }
            ]
          },
          {
            title: 'Play a music game',
            subtitle: 'Try "/music" to play music-based games.',
            image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcUXIuQOSd6AwHJQbXFX7bOB3H3KM8G0svB8uKXIXogbrdHeOWuS5HJJ7N&s=10',
            buttons: [
              {
                type: 'postback',
                title: '/music',
                payload: 'MUSIC_PAYLOAD'
              }
            ]
          },
          {
            title: 'More Commands',
            subtitle: 'Click here for all available commands.',
            image_url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcUXIuQOSd6AwHJQbXFX7bOB3H3KM8G0svB8uKXIXogbrdHeOWuS5HJJ7N&s=10',
            buttons: [
              {
                type: 'postback',
                title: '/commands',
                payload: 'COMMANDS_PAYLOAD'
              }
            ]
          }
        ]
      }
    }
  }
});

}