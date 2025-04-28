const axios = require("axios");

module.exports = function (event) {
  return function graph(form) {
    return axios
      .post(
        `https://graph.facebook.com/v22.0/547111781809784/messages?access_token=${PAGE_ACCESS_TOKEN}`,
        form
      )
      .then((res) => res.data)
      .catch((err) => {
        throw err.response ? err.response.data : err.message;
      });
  };
};