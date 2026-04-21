import * as encoding from "../operations/encoding";
import * as crypto from "../operations/crypto";
import * as classical from "../operations/classical";

export const operationRegistry = {
  ...encoding,
  ...crypto,
  ...classical
};
