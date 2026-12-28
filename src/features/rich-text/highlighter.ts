import { common, createLowlight } from "lowlight"

/** Large, so only load this once there is code to color. */
export const highlighter = createLowlight(common)
