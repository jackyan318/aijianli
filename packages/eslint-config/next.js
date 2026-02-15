const baseConfig = require("./index.js");

module.exports = {
  ...baseConfig,
  extends: [
    "next/core-web-vitals",
    ...baseConfig.extends
  ],
  rules: {
    ...baseConfig.rules,
    "@next/next/no-html-link-for-pages": "off",
    "react/no-unescaped-entities": "off"
  }
};
