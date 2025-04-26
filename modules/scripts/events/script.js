module.exports.config = {
  name: 'Newbie',
  author: 'Jay Devs',
  version: '1.0',
  description: 'Guide newbie',
  selfListen: false,
};

let enter = false;

module.exports.run = async function({ event, args }) {
  if (event.type === 'message' && !enter) {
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
                title: 'Hey there buddy!', // The title of the generic message
                subtitle: 'Thank you for using Jay AI. Use /help commands to list all commands', // The subtitle of the message
                image_url: 'https://i.ibb.co/tp6FZQC/static-3.png', // The image URL
                buttons: [
                  {
                    type: 'web_url',
                    url: 'https://www.facebook.com/Jaydevsss',
                    title: 'Check my Profile'
                  },
                  {
                    type: 'postback',
                    title: `${PREFIX}help`,
                    payload: 'HELP_PAYLOAD'
                  }
                ]
              }
            ]
          }
        }
      }
    });
    enter = true;
  };

  /** EVENT TYPES
   * postback
   * quick_reply
   * message_reaction
   * message_reply
   * message
   * mark_as_seen*/
};