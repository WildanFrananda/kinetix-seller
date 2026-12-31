module.exports = {
  preset: "@react-native/jest-preset",
  testMatch: ["<rootDir>/tests/native/**/*.native.test.(ts|tsx)"],
  transformIgnorePatterns: [
    "node_modules/(?!(react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens|mobx|mobx-react-lite)/)"
  ]
}
