import secrets from "./secret";

// Define the runtime secret values interface
export interface RuntimeSecrets {
  skyscannerApiKey: string;
  internalProxyApiKey: string;
}

const getRuntimeSecrets = (): RuntimeSecrets => {
  return {
    skyscannerApiKey: secrets.skyscannerApiKey.value(),
    internalProxyApiKey: secrets.internalProxyApiKey.value(),
  };
};

export default getRuntimeSecrets;
