const baseConfig = require("./index.js");

module.exports = {
  ...baseConfig,
  env: {
    ...baseConfig.env,
    node: true
  },
  rules: {
    ...baseConfig.rules,
    "no-console": ["warn", { allow: ["warn", "error", "info"] }]
  }
};
