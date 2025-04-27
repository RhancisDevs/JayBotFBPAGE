const axios = require("axios");
const fs = require("fs");

module.exports = function (event) {
  // The sendAttachment function is returned and takes the necessary arguments
  return function sendAttachment(attachmentType, attachment, senderID) {
    const recipientID = senderID || event.sender.id;
    let attachmentId = null;
    const pageId = '547111781809784'; // Your Page ID

    // Supported attachment types
    const supportedTypes = ['audio', 'file', 'image', 'video', 'url']; // Add other types as needed

    if (supportedTypes.includes(attachmentType)) {
      if (attachmentType === 'file') {
        // For file attachments, upload it to Facebook
        const fileUrl = attachment; // attachment is expected to be a URL for the file here

        // Use the upload URL directly
        const uploadPayload = {
          access_token: PAGE_ACCESS_TOKEN, // Use the global PAGE_ACCESS_TOKEN
          message: {
            attachment: {
              type: 'file',
              payload: {
                url: fileUrl,
                is_reusable: true,
              }
            }
          }
        };

        // Upload the file to Facebook Messenger API
        return axios
          .post(`https://graph.facebook.com/v22.0/547111781809784/message_attachments`, uploadPayload, {
            headers: {
              'Content-Type': 'application/json',
            }
          })
          .then((uploadResponse) => {
            attachmentId = uploadResponse.data.attachment_id; // Get the attachment ID

            // Send the attachment with the attachment ID using the structure you provided
            const sendPayload = {
              recipient: { id: recipientID },
              message: {
                attachment: {
                  type: attachmentType,
                  payload: { attachment_id: attachmentId },
                }
              }
            };

            return sendMessage(sendPayload);
          })
          .catch((err) => {
            throw err.response ? err.response.data : err.message;
          });

      } else if (attachmentType === 'url') {
        // If it's a URL, use it directly in the payload
        attachmentId = attachment;

        const sendPayload = {
          recipient: { id: recipientID },
          message: {
            attachment: {
              type: attachmentType,
              payload: { url: attachmentId, is_reusable: true },
            }
          }
        };

        return sendMessage(sendPayload);

      } else {
        // For other types (audio, image, etc.), use the URL directly
        const sendPayload = {
          recipient: { id: recipientID },
          message: {
            attachment: {
              type: attachmentType,
              payload: { url: attachment, is_reusable: true },
            }
          }
        };

        return sendMessage(sendPayload);
      }

    } else {
      return Promise.reject({ error: "Unsupported attachment type." });
    }
  };

  // Helper function to send the message with the attachment
  function sendMessage(sendPayload) {
    return axios
      .post(
        `https://graph.facebook.com/v22.0/547111781809784/messages?access_token=${PAGE_ACCESS_TOKEN}`,
        sendPayload
      )
      .then((res) => res.data)
      .catch((err) => {
        throw err.response ? err.response.data : err.message;
      });
  }
};