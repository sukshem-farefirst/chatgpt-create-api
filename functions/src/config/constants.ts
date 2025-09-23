interface BaseUrls {
  skyscanner: string;
  skyscannerV1: string;
  travelpayout: string;
}

const BASE_URLS: BaseUrls = {
  skyscanner: "https://partners.api.skyscanner.net/apiservices/v3",
  skyscannerV1: "https://partners.api.skyscanner.net/apiservices/v1",
  travelpayout: "https://api.travelpayouts.com/v1",
};

export default BASE_URLS;
