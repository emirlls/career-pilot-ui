import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { onTokenRenewed, selectIsAuthenticated, useSessionStore } from '@/shared/auth/sessionStore';
import { tokenManager } from '@/shared/auth/tokenManager';
import { env } from '@/shared/config/env';
import { LiveEventKind } from '@/shared/domain/enums';
import { useLiveStore } from '@/shared/live/liveStore';
import { startLiveConnection } from '@/shared/live/liveSession';
import { invalidationKeys } from './invalidation';

const LIVE_URL = `${env.apiBaseUrl}/api/career-pilot/live`;
const WORK_FINISHED = 'work-finished';

/** A piece of background AI work of the user finished (as `LiveEventDto` on the server). */
export interface LiveEvent {
  kind: LiveEventKind;
  subjectId: string;
  subject: string | null;
  succeeded: boolean;
  failureCode: string | null;
  tenantId: string | null;
}

const invalidate = (queryClient: QueryClient, kinds: LiveEventKind[]) =>
  new Set(kinds.flatMap(invalidationKeys).map((key) => JSON.stringify(key))).forEach(
    (key) => void queryClient.invalidateQueries({ queryKey: JSON.parse(key) as unknown[] }),
  );

/**
 * Keeps the live stream open while signed in. The token goes in the Authorization header (fetch, not EventSource).
 * Each event reloads the queries it changes and is passed to `onEvent`. While the stream is down, `pollWhile`
 * polls again.
 */
export function useLiveUpdates(onEvent?: (event: LiveEvent) => void) {
  const queryClient = useQueryClient();
  const signedIn = useSessionStore(selectIsAuthenticated);
  const onEventRef = useRef(onEvent);

  useEffect(() => {
    onEventRef.current = onEvent;
  });

  useEffect(() => {
    if (!signedIn) return;

    const everyKind = Object.values(LiveEventKind);
    const stop = startLiveConnection({
      url: LIVE_URL,
      getToken: () => tokenManager.getValidAccessToken(),
      refreshToken: (staleToken) => tokenManager.refresh(staleToken),
      onTokenRenewed,
      onEvent: (name, data) => {
        if (name !== WORK_FINISHED) return;
        const event = JSON.parse(data) as LiveEvent;
        invalidate(queryClient, [event.kind]);
        onEventRef.current?.(event);
      },
      // Both ways everything is reloaded: on connect what finished in the gap; on a drop, so the screens'
      // `pollWhile` intervals are evaluated again and polling takes over.
      onConnectedChange: (connected) => {
        useLiveStore.getState().setConnected(connected);
        invalidate(queryClient, everyKind);
      },
    });
    return () => {
      stop();
      useLiveStore.getState().setConnected(false);
    };
  }, [signedIn, queryClient]);
}
