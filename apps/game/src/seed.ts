/** Only places the commands and picks the questions: it protects nothing, so ordinary randomness is enough. */
export const newSeed = () => Math.floor(Math.random() * 2 ** 32);
