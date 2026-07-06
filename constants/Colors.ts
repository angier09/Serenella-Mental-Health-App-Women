/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
*/

const lightTheme = {
  background: "#94cef7",
  text: "#000000",
  card: "#abc9d6",
  primary: "#75c3fa",
  secondary: "#656669",
  border: "#000000",
  buttonText: "#FFFFFF",
  inputBackground: "#e3e3e3", // Background for input fields
  inputText: "#888888",       // Text color in input fields
  inputBorder: "#99bec4",     // Border color for input fields
};

const darkTheme = {
  background: "#1C1C4D",
  text: "#FFFFFF",
  card: "#2C2C72",
  primary: "#8b9bc4",
  secondary: "#c5c5c7",
  border: "#FFFFFF",
  buttonText: "#1C1C4D",
  inputBackground: "#545454", // Background for input fields
  inputText: "#888888",       // Text color in input fields
  inputBorder: "#545454",
};

export const Themes = { light: lightTheme, dark: darkTheme };