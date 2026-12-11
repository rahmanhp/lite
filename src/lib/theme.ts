/** Storage key of the theme picked in the header; with none saved, Light and Dark follow the system. */
export const THEME_KEY = "liteds:theme";

/** Runs before the first paint (inline in <head>) so a saved theme never flashes the other one. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
