const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");

module.exports = function (event) {
  return function sendAttachment(attachmentType, attachment, senderID) {
    const recipientID = senderID || event.sender.id;
    const supportedTypes = ['audio', 'file', 'image', 'video', 'url'];

    if (supportedTypes.includes(attachmentType)) {
      if (attachmentType === 'file') {
        const fileData = new FormData();
        fileData.append('file', fs.createReadStream(attachment));

        return axios
          .post(
            `https://graph.facebook.com/v20.0/me/message_attachments?access_token=${PAGE_ACCESS_TOKEN}`,
            fileData,
            { headers: fileData.getHeaders() }
          )
          .then((uploadResponse) => {
            const attachmentId = uploadResponse.data.attachment_id;
            const attachmentPayload = {
              type: 'file',
              payload: { attachment_id: attachmentId },
            };
            return sendMessage(attachmentPayload, recipientID);
          })
          .catch((err) => {
            throw err.response ? new Error(JSON.stringify(err.response.data)) : new Error(err.message);
          });
      } else if (attachmentType === 'url') {
        const attachmentPayload = {
          type: attachmentType,
          payload: { url: attachment, is_reusable: true },
        };
        return sendMessage(attachmentPayload, recipientID);
      } else {
        return Promise.reject(new Error("Invalid attachment type."));
      }
    } else {
      return Promise.reject(new Error("Unsupported attachment type."));
    }
  };

  function sendMessage(attachmentPayload, recipientID) {
    const form = {
      recipient: { id: recipientID },
      message: { attachment: attachmentPayload },
      messaging_type: "RESPONSE",
    };

    return axios
      .post(
        `https://graph.facebook.com/v20.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`,
        form
      )
      .then((res) => res.data)
      .catch((err) => {
        throw err.response ? new Error(JSON.stringify(err.response.data)) : new Error(err.message);
      });
  }
};