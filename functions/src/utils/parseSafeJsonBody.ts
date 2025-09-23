function parseSafeJsonBody(rawBody: any): object | null {
  if (typeof rawBody === "string") {
    try {
      const jsonStart = rawBody.indexOf("{");
      if (jsonStart === -1) return null;
      return JSON.parse(rawBody.slice(jsonStart));
    } catch {
      return null;
    }
  }

  if (typeof rawBody === "object" && rawBody !== null) {
    return rawBody;
  }

  return null;
}

export default parseSafeJsonBody;
