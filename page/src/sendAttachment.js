const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

module.exports = function (event) {
  return function sendAttachment(attachmentType, attachment, senderID) {
    const recipientID = senderID || event.sender.id;
    const supportedTypes = ['audio', 'file', 'image', 'video', 'url'];

    if (!supportedTypes.includes(attachmentType)) {
      return Promise.reject(new Error("Unsupported attachment type."));
    }

    if (attachmentType === 'file' || attachmentType === 'audio' || attachmentType === 'video' || attachmentType === 'image') {
      const form = new FormData();
      form.append('access_token', PAGE_ACCESS_TOKEN);
      form.append('message', JSON.stringify({
        attachment: {
          type: attachmentType,
          payload: { is_reusable: true }
        }
      }));
      form.append('filedata', fs.createReadStream(attachment));

      const uploadUrl = `https://graph.facebook.com/v22.0/547111781809784/message_attachments`;

      return axios.post(uploadUrl, form, {
        headers: form.getHeaders(),
      })
      .then((uploadResponse) => {
        const attachmentId = uploadResponse.data.attachment_id;

        const sendPayload = {
          recipient: { id: recipientID },
          message: {
            attachment: {
              type: attachmentType,
              payload: {
                attachment_id: attachmentId
              }
            }
          },
          messaging_type: "RESPONSE"
        };

        const sendUrl = `https://graph.facebook.com/v22.0/547111781809784/messages?access_token=${PAGE_ACCESS_TOKEN}`;

        return axios.post(sendUrl, sendPayload, {
          headers: {
            'Content-Type': 'application/json'
          }
        }).then((res) => res.data);
      })
      .catch((err) => {
        throw err.response ? new Error(JSON.stringify(err.response.data)) : new Error(err.message);
      });

    } else if (attachmentType === 'url') {
      const attachmentPayload = {
        type: 'image',
        payload: { url: attachment, is_reusable: true }
      };

      const sendPayload = {
        recipient: { id: recipientID },
        message: { attachment: attachmentPayload },
        messaging_type: "RESPONSE"
      };

      const sendUrl = `https://graph.facebook.com/v22.0/547111781809784/messages?access_token=${PAGE_ACCESS_TOKEN}`;

      return axios.post(sendUrl, sendPayload, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
      .then((res) => res.data)
      .catch((err) => {
        throw err.response ? new Error(JSON.stringify(err.response.data)) : new Error(err.message);
      });
    }
  };
};
