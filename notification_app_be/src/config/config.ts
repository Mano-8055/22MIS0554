import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 5002,
  evaluationBaseUrl: "http://4.224.186.213/evaluation-service",
  clientId: process.env.CLIENT_ID || "",
  clientSecret: process.env.CLIENT_SECRET || "",
  accessToken: process.env.ACCESS_TOKEN || "",
};
