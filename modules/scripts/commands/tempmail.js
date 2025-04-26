const axios = require('axios');

module.exports.config = {
  name: "tempmail",
  version: "1.0",
  author: "Jay Devs",
  description: "Temporary email",
  category: "Utility",
  adminOnly: false,
  cooldowns: 30,
  usePrefix: false
};

module.exports.run = async function ({ event, args }) {
  if (event.type === "message") {
  const apiUrl = "https://jaysapi.netlify.app/.netlify/functions";
  
  if (args.length === 0) {
    return api.sendMessage("Please provide valid arguments. Usage: tempmail [create/inbox] [email]", event.sender.id);
  }
  
  const subCommand = args[0].toLowerCase();
  if (subCommand === "create") {
    try {
      const response = await axios.get(`${apiUrl}/genmails`);
      const { email, token } = response.data;
      const message = `✅Successful email creation!\nHere's your email: ${email}\nToken: ${token}\n\nTo view the inbox do \ntempmail inbox (email)`;
      return api.sendMessage(message, event.sender.id);
    } catch (error) {
      console.error(error);
      return api.sendMessage("❌An error occurred while generating the email.", event.sender.id);
    }
  } else if (subCommand === "inbox" && args.length === 2) {
    const emailToCheck = args[1];
    
    try {
      const response = await axios.get(`${apiUrl}/emails?email=${emailToCheck}`);
      if (Array.isArray(response.data) && response.data.length > 0) {
        const emailDetails = response.data[0];
        
        const message = `From: ${emailDetails.from}\nTo: ${emailDetails.to}\nSubject: ${emailDetails.subject}\nBody: ${emailDetails.body_text}`;
        return api.sendMessage(message, event.sender.id);
      } else {
        return api.sendMessage("Email not found in the inbox.", event.sender.id);
      }
    } catch (error) {
      console.error(error);
      return api.sendMessage("An error occurred while fetching the email details.", event.sender.id);
    }
  } else {
    return api.sendMessage(`Invalid command. Usage: tempmail [create/inbox] [email]`, event.sender.id);
  }
 }
};
