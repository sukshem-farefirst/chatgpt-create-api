import { defineSecret } from "firebase-functions/params";

// Define a TypeScript interface for type safety using the return type of defineSecret
export interface Secrets {
  skyscannerApiKey: ReturnType<typeof defineSecret>;
  internalProxyApiKey: ReturnType<typeof defineSecret>;
  travelpayoutApiKey: ReturnType<typeof defineSecret>;
  travelpayoutMarker: ReturnType<typeof defineSecret>;
  travelpayoutHost: ReturnType<typeof defineSecret>;
}

const secrets: Secrets = {
  skyscannerApiKey: defineSecret("SKYSCANNER_API_KEY"),
  internalProxyApiKey: defineSecret("INTERNAL_PROXY_API_KEY"),
  travelpayoutApiKey: defineSecret("TRAVELPAYOUT_API_KEY"),
  travelpayoutMarker: defineSecret("TRAVELPAYOUT_MARKER"),
  travelpayoutHost: defineSecret("TRAVELPAYOUT_HOST"),
};

export default secrets;