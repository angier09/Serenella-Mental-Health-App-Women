const path = require('path');
const { getDefaultConfig } = require('@expo/metro-config');

// manually set project root to current directory
const projectRoot = path.resolve(__dirname);

// initialize configuration
const config = getDefaultConfig(projectRoot);
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = {
  ...config,
  projectRoot,
};
