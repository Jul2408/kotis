const capacitorConfig = {
  appId: "cm.kotis.epargne",
  appName: "Kotis Épargne",
  webDir: "out",
  server: {
    url: process.env.NEXT_PUBLIC_APP_URL || "https://kotis.vercel.app",
    cleartext: false,
  },
  android: {
    backgroundColor: "#006446",
    allowMixedContent: false,
  },
};

export default capacitorConfig;
