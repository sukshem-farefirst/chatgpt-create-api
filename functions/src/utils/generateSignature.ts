import crypto from "crypto";

// Define type for generic object with string keys
type GenericObject = { [key: string]: any };

/**
 * Flattens the values of an object in alphabetical order of keys.
 * Handles nested objects and arrays.
 */
function flattenValuesInOrder(data: GenericObject): string[] {
  const orderedValues: string[] = [];

  // Step 1: Get all top-level keys sorted alphabetically
  const topKeys = Object.keys(data).sort();

  for (const key of topKeys) {
    const value = data[key];

    if (Array.isArray(value)) {
      // Step 2: Flatten each object inside the array
      for (const item of value) {
        if (typeof item === "object" && item !== null) {
          const sortedKeys = Object.keys(item).sort();
          for (const k of sortedKeys) {
            orderedValues.push(String(item[k]));
          }
        } else {
          orderedValues.push(String(item));
        }
      }
    } else if (typeof value === "object" && value !== null) {
      // Step 3: Nested object
      const sortedKeys = Object.keys(value).sort();
      for (const k of sortedKeys) {
        orderedValues.push(String(value[k]));
      }
    } else {
      // Step 4: Primitive value
      orderedValues.push(String(value));
    }
  }

  return orderedValues;
}

/**
 * Generates an MD5 signature string using a private token and data object
 */
function generateSignature(data: GenericObject, privateToken: string): string {
  const flattenedValues = flattenValuesInOrder(data);  
  const joinedString = [privateToken, ...flattenedValues].join(":");  
  const hash = crypto.createHash("md5").update(joinedString).digest("hex");  
  return hash;
}

export default generateSignature;
