const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for svg and other file types
config.resolver.assetExts.push(
  'db', // Add if using SQLite
  'mp3', // Add if using audio files
  'ttf', // Add if using custom fonts
  'otf' // Add if using custom fonts
);

module.exports = config;