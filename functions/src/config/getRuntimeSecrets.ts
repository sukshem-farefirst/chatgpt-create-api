import secrets from "./secret";

// Define the runtime secret values interface
export interface RuntimeSecrets {
  skyscannerApiKey: string;
  internalProxyApiKey: string;
  travelpayoutApiKey: string;
  travelpayoutMarker: string;
  travelpayoutHost: string;
}

const getRuntimeSecrets = (): RuntimeSecrets => {
  return {
    skyscannerApiKey: secrets.skyscannerApiKey.value(),
    internalProxyApiKey: secrets.internalProxyApiKey.value(),
    travelpayoutApiKey: secrets.travelpayoutApiKey.value(),
    travelpayoutMarker: secrets.travelpayoutMarker.value(),
    travelpayoutHost: secrets.travelpayoutHost.value(),
  };
};

export default getRuntimeSecrets;