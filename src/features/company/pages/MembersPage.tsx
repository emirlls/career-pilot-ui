import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Copy, Link2, MailPlus, ShieldCheck, Undo2, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { useCompanyPermissions } from '@/features/auth/queries';
import { paths } from '@/shared/config/paths';
import { CompanyRole } from '@/shared/domain/enums';
import { CompanyMembershipPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { formatDate, formatDateTime } from '@/shared/lib/datetime';
import { enumName } from '@/shared/lib/enums';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { PageHeader } from '@/shared/ui/States';
import { CompanyLogoCard } from '../components/CompanyLogoCard';
import { companyLabel } from '../model/companyLabel';
import { useCompanyNames, useCurrentCompany, useInviteMember, useRevokeInvitation } from '../queries';
import type { CompanyInvitation } from '../types';

/** CompanyInvitationConstants in Domain.Shared. */
const VALIDITY = { min: 1, max: 168, default: 72 } as const;
const EMAIL_MAX = 256;
/** Owners are provisioned by the platform; members invite the other roles. */
const INVITABLE_ROLES = [
  CompanyRole.Recruiter,
  CompanyRole.HiringManager,
  CompanyRole.CompanyViewer,
] as const;

const invitationLink = (token: string) =>
  `${window.location.origin}${paths.acceptInvitation}?token=${encodeURIComponent(token)}`;

function InvitationRow({ invitation, onRevoked }: { invitation: CompanyInvitation; onRevoked: () => void }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const revoke = useRevokeInvitation();
  const [copied, setCopied] = useState(false);
  const link = invitation.token ? invitationLink(invitation.token) : null;

  return (
    <li className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{invitation.email}</p>
          <p className="text-xs text-muted">
            {t(`enums.CompanyRole.${enumName(CompanyRole, invitation.role)}`)},{' '}
            {t('company.members.expires', { date: formatDateTime(invitation.expiresAt) })}
          </p>
          {invitation.emailSent != null && (
            <p className={cn('text-xs', invitation.emailSent ? 'text-success' : 'text-warning')}>
              {t(invitation.emailSent ? 'company.members.mailed' : 'company.members.notMailed')}
            </p>
          )}
        </div>
        {invitation.isRevoked ? (
          <Badge>{t('company.members.revoked')}</Badge>
        ) : (
          <Button
            variant="danger-ghost"
            size="sm"
            loading={revoke.isPending}
            onClick={async () => {
              const ok = await confirm({
                title: t('company.members.revokeTitle'),
                description: t('company.members.revokeText', { email: invitation.email }),
                confirmLabel: t('company.members.revoke'),
                tone: 'danger',
              });
              if (ok) revoke.mutate(invitation.id, { onSuccess: onRevoked });
            }}
          >
            <Undo2 /> {t('company.members.revoke')}
          </Button>
        )}
      </div>
      {link && !invitation.isRevoked && (
        <div className="flex gap-2">
          <Input
            readOnly
            value={link}
            aria-label={t('company.members.link')}
            onFocus={(e) => e.target.select()}
          />
          <Button
            variant="secondary"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check /> : <Copy />} {copied ? t('company.members.copied') : t('company.members.copy')}
          </Button>
        </div>
      )}
    </li>
  );
}

export default function MembersPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('nav.companyMembers'));
  const { membership } = useCurrentCompany();
  const names = useCompanyNames();
  const canInvite = useCompanyPermissions().has(CompanyMembershipPermissions.Invite);
  const invite = useInviteMember();
  const [sent, setSent] = useState<CompanyInvitation[]>([]);

  const schema = useMemo(
    () =>
      z.object({
        email: z.email(t('validation.email')).max(EMAIL_MAX, t('validation.maxLength', { count: EMAIL_MAX })),
        role: z.custom<CompanyRole>((v) => typeof v === 'number'),
        validityHours: z
          .number(t('validation.required'))
          .int()
          .min(VALIDITY.min, t('company.members.validityRange', VALIDITY))
          .max(VALIDITY.max, t('company.members.validityRange', VALIDITY)),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', role: CompanyRole.Recruiter, validityHours: VALIDITY.default },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={<Users />}
        title={t('company.members.title')}
        description={t('company.members.subtitle')}
      />

      {membership && (
        <Card>
          <CardHeader
            icon={<ShieldCheck />}
            title={t('company.members.yourRole', {
              role: t(`enums.CompanyRole.${enumName(CompanyRole, membership.role)}`),
            })}
            description={t('company.members.joinedAt', { date: formatDate(membership.joinedAt) })}
          />
          <CardContent className="pt-3 text-sm text-muted">{t('company.members.rolesHint')}</CardContent>
        </Card>
      )}

      {membership?.role === CompanyRole.Owner && (
        <CompanyLogoCard
          tenantId={membership.tenantId}
          name={companyLabel(membership.tenantId, names[membership.tenantId])}
        />
      )}

      {canInvite && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <Card className="h-fit">
            <CardHeader
              icon={<MailPlus />}
              title={t('company.members.inviteTitle')}
              description={t('company.members.inviteText')}
            />
            <CardContent>
              <form
                noValidate
                className="space-y-4"
                onSubmit={handleSubmit((values) =>
                  invite.mutate(
                    { email: values.email.trim(), role: values.role, validityHours: values.validityHours },
                    {
                      onSuccess: (invitation) => {
                        setSent((list) => [invitation, ...list]);
                        reset({ email: '', role: values.role, validityHours: values.validityHours });
                      },
                    },
                  ),
                )}
              >
                <Field label={t('company.members.email')} error={errors.email?.message}>
                  <Input type="email" autoComplete="off" {...register('email')} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t('company.members.role')}>
                    <Select {...register('role', { valueAsNumber: true })}>
                      {INVITABLE_ROLES.map((role) => (
                        <option key={role} value={role}>
                          {t(`enums.CompanyRole.${enumName(CompanyRole, role)}`)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label={t('company.members.validity')} error={errors.validityHours?.message}>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={VALIDITY.min}
                      max={VALIDITY.max}
                      {...register('validityHours', { valueAsNumber: true })}
                    />
                  </Field>
                </div>
                <Button type="submit" loading={invite.isPending}>
                  <MailPlus /> {t('company.members.send')}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader
              icon={<Link2 />}
              title={t('company.members.sentTitle')}
              description={t('company.members.sentText')}
            />
            <CardContent>
              {sent.length === 0 ? (
                <p className="text-sm text-muted">{t('company.members.sentEmpty')}</p>
              ) : (
                <ul className="divide-y divide-border">
                  {sent.map((invitation) => (
                    <InvitationRow
                      key={invitation.id}
                      invitation={invitation}
                      onRevoked={() =>
                        setSent((list) =>
                          list.map((i) => (i.id === invitation.id ? { ...i, isRevoked: true } : i)),
                        )
                      }
                    />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
