const twitter = require('./twitterService');
const instagram = require('./instagramService');

const adapters = {
  twitter,
  instagram,
};

function getAdapter(platformName) {
  const adapter = adapters[platformName];
  if (!adapter) {
    throw new Error(`Unsupported platform: ${platformName}`);
  }
  return adapter;
}

module.exports = { getAdapter };
