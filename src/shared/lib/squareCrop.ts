/** The largest centred square of an image: where it starts and how long its edge is, in source pixels. */
export const squareCrop = (width: number, height: number) => {
  const size = Math.min(width, height);
  return { sx: Math.floor((width - size) / 2), sy: Math.floor((height - size) / 2), size };
};
