import { useCallback, useState } from 'react';

/**
 * Whether the photo at `src` has loaded, for offering to remove it. The answer belongs to that address, so moving
 * to another photo (another person, a new version) starts from "not shown" until it loads.
 */
export const usePhotoShown = (src: string | undefined) => {
  const [shown, setShown] = useState<{ src?: string; value: boolean }>({ value: false });
  const onPhotoShown = useCallback((value: boolean) => setShown({ src, value }), [src]);
  return [shown.src === src && shown.value, onPhotoShown] as const;
};
