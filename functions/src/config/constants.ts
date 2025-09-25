interface BaseUrls {
  skyscanner: string;
  skyscannerV1: string;
  travelpayout: string;
}

export const BASE_URLS: BaseUrls = {
  skyscanner: "https://partners.api.skyscanner.net/apiservices/v3",
  skyscannerV1: "https://partners.api.skyscanner.net/apiservices/v1",
  travelpayout: "https://api.travelpayouts.com/v1",
};

export const HEADERS = {
  SKYSCANNER_API_KEY: "x-api-key",
  TRAVELPAYOUTS_API_KEY: "x-api-key",
};
