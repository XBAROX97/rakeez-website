import type { Dict } from "./types";
import ar from "./ar.json";

// The annotation is the point: if ar.json ever loses a key that en.json has,
// this line fails the build.
const dict: Dict = ar;

export default dict;
