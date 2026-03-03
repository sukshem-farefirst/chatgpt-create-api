import { defineSecret } from "firebase-functions/params";

export interface Secrets {
  skyscannerApiKey: ReturnType<typeof defineSecret>;
  internalProxyApiKey: ReturnType<typeof defineSecret>;
}

const secrets: Secrets = {
  skyscannerApiKey: defineSecret("SKYSCANNER_API_KEY"),
  internalProxyApiKey: defineSecret("INTERNAL_PROXY_API_KEY"),
};

export default secrets;