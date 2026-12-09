import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, MailCheck } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { paths } from '@/shared/config/paths';
import { Button } from '@/shared/ui/Button';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, FormError, Input } from '@/shared/ui/Form';
import { useCreatePlatformCompany } from '../queries';
import type { PlatformCompanyCreated } from '../types';
import { CopyLink } from './CopyLink';

const NAME_MAX = 64;
const EMAIL_MAX = 256;

const invitationLink = (token: string) =>
  `${window.location.origin}${paths.acceptInvitation}?token=${encodeURIComponent(token)}`;

function CreatedCompany({ created, onClose }: { created: PlatformCompanyCreated; onClose: () => void }) {
  const { t } = useTranslation();
  const token = created.ownerInvitation.token;

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-success/30 bg-success-soft px-3.5 py-3 text-sm">
        <MailCheck className="mt-0.5 size-4 shrink-0 text-success" />
        <p>
          {t(
            created.ownerInvitation.emailSent
              ? 'platform.companies.createdMailedText'
              : 'platform.companies.createdText',
            {
              name: created.company.name,
              email: created.ownerInvitation.email,
            },
          )}
        </p>
      </div>
      {token && <CopyLink link={invitationLink(token)} label={t('company.members.link')} />}
      <div className="flex justify-end">
        <Button onClick={onClose}>{t('platform.done')}</Button>
      </div>
    </div>
  );
}

function CreateCompanyForm({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const create = useCreatePlatformCompany();

  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(1, t('validation.required'))
          .max(NAME_MAX, t('validation.maxLength', { count: NAME_MAX })),
        ownerEmail: z
          .email(t('validation.email'))
          .max(EMAIL_MAX, t('validation.maxLength', { count: EMAIL_MAX })),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', ownerEmail: '' } });

  if (create.data) return <CreatedCompany created={create.data} onClose={onClose} />;

  return (
    <form className="space-y-4" noValidate onSubmit={handleSubmit((values) => create.mutate(values))}>
      <FormError message={create.error?.message} />
      <Field label={t('platform.companies.name')} error={errors.name?.message}>
        <Input autoFocus {...register('name')} />
      </Field>
      <Field
        label={t('platform.companies.ownerEmail')}
        hint={t('platform.companies.ownerEmailHint')}
        error={errors.ownerEmail?.message}
      >
        <Input type="email" autoComplete="off" {...register('ownerEmail')} />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" loading={create.isPending}>
          {!create.isPending && <Building2 />} {t('platform.companies.create')}
        </Button>
      </div>
    </form>
  );
}

export function CreateCompanyDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={t('platform.companies.createTitle')}
        description={t('platform.companies.createText')}
      >
        {/* Mounted per opening, so a new dialog starts with an empty form. */}
        {open && <CreateCompanyForm onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
