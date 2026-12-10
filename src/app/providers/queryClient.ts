import { MutationCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { toApiError } from '@/shared/api/errors';
import { consentLink } from '@/shared/domain/consents';
import i18n from '@/shared/i18n';
import { router } from '../router/router';

/** A failed request reports its error; one refused for a missing consent also offers the way to give it. */
const announceError = (error: unknown) => {
  const message = toApiError(error).message;
  const link = consentLink(error);
  if (!link) {
    toast.error(message);
    return;
  }
  toast.error(message, {
    duration: 10_000,
    action: { label: i18n.t('errors.giveConsent'), onClick: () => void router.navigate(link) },
  });
};

/**
 * - Client errors (4xx) are not retried: they will not fix themselves.
 * - Mutations announce success/failure centrally through `meta` (see react-query.d.ts); a refusal for a missing
 *   consent links to where the user gives it.
 */
export const createQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _result, mutation) => {
        const message = mutation.meta?.successMessage;
        if (message) toast.success(message);
      },
      onError: (error, _variables, _result, mutation) => {
        if (!mutation.meta?.silentError) announceError(error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: (failureCount, error) => {
          const status = toApiError(error).status;
          if (status != null && status >= 400 && status < 500) return false;
          return failureCount < 2;
        },
      },
      mutations: { retry: false },
    },
  });
