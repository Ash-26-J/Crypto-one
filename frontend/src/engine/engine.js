import { operationRegistry } from "./registry";

export async function runRecipe(input, recipe) {
  let data = input;

  for (const step of recipe) {
    const operation = operationRegistry[step.type];

    if (!operation) {
      throw new Error(`Unknown operation: ${step.type}`);
    }

    try {
      data = await operation.run(data, step.args || {});
    } catch (error) {
      throw new Error(`Error in ${step.type}: ${error.message}`);
    }
  }

  return data;
}
