const axios = require('axios');
const fs = require('fs');
const path = require('path');
const FormData = require('form-data');

module.exports.config = {
  name: "ttdl",
  version: "1.0",
  author: "Jay Devs",
  description: "Download TikTok videos or photos",
  category: "Utility",
  cooldowns: 30,
  usePrefix: true,
  adminOnly: false
};

module.exports.run = async function ({ event, args, api }) {
  const tiktokUrl = args[0];
  const senderId = event.sender.id;
  const pageId = "547111781809784";
  const accessToken = "EAB8ZAYcwYcE0BOwuVZCyaPeJmoZAiiHhIqwnfpZBZCti3CZA7WXARhtqy1qi0DE16b3F0qAyq3d4Lh6BwLspZBTeHmH40VzRGMqik1rFzZB4DU8kOE66GN6kpFtxsKogleSZCQzKn4ddhZAwqK17Ts8gUfGRxuMlW7G9yzJZAHPBn9HL7W0YfqYTvMCNJFw1YejJpUInAZDZD";

  if (!tiktokUrl) {
    return api.sendMessage("Please provide a TikTok URL.", senderId);
  }

  try {
    // Fetch TikTok data
    const response = await axios.get(`https://kaiz-apis.gleeze.com/api/tiktok-dl?url=${encodeURIComponent(tiktokUrl)}`);
    const data = response.data;

    if (data.type === 'photo') {
      const imageUrls = data.url;
      const attachmentIds = [];

      // Upload each photo to Facebook
      for (const url of imageUrls) {
        const filePath = path.join('/tmp' `${Date.now()}.jpg`);
        const writer = fs.createWriteStream(filePath);
        const imageResponse = await axios.get(url, { responseType: 'stream' });
        imageResponse.data.pipe(writer);

        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });

        const form = new FormData();
        form.append('access_token', accessToken);
        form.append('message', JSON.stringify({
          attachment: {
            type: 'image',
            payload: { is_reusable: true }
          }
        }));
        form.append('filedata', fs.createReadStream(filePath));

        const uploadResponse = await axios.post(`https://graph.facebook.com/v22.0/${pageId}/message_attachments`, form, {
          headers: form.getHeaders()
        });

        attachmentIds.push(uploadResponse.data.attachment_id);

        // Clean up downloaded file
        fs.unlinkSync(filePath);
      }

      // Prepare media template payload
      const elements = attachmentIds.map(id => ({
        media_type: 'image',
        attachment_id: id
      }));

      const payload = {
        recipient: { id: senderId },
        message: {
          attachment: {
            type: 'template',
            payload: {
              template_type: 'media',
              elements
            }
          }
        }
      };

      // Send photo response
      api.graph(payload);

    } else if (data.type === 'video') {
      const videoUrl = data.url;
      const videoPath = path.join("/tmp" `${Date.now()}.mp4`);
      const writer = fs.createWriteStream(videoPath);

      const videoResponse = await axios.get(videoUrl, { responseType: 'stream' });
      videoResponse.data.pipe(writer);

      await new Promise((resolve, reject) => {
        writer.on('finish', resolve);
        writer.on('error', reject);
      });

      // Send video
      api.sendAttachment("video", videoPath, senderId);

      // Clean up downloaded file
      fs.unlinkSync(videoPath);

    } else {
      api.sendMessage("Unsupported content type.", senderId);
    }
  } catch (error) {
    console.error(error);
    api.sendMessage("An error occurred while processing the TikTok URL.", senderId);
  }
};