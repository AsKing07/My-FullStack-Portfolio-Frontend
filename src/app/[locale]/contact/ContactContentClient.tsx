'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Github,
  Linkedin,
  Twitter,
  Globe,
  ChevronRight,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useContacts } from '@/hooks/useContact';
import { ContactRequest } from '@/types/Contact/ContactRequest';
import { User } from '@/types/User/User';
import { cn } from '@/lib/utils';

interface ContactContentClientProps {
  user: User | null;
}

type FieldName = 'name' | 'email' | 'phone' | 'company' | 'website' | 'subject' | 'message';

/** Titre de groupe au-dessus d'une liste groupée (comme dans Réglages). */
function GroupTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-2 px-5 type-footnote font-medium text-muted-foreground">
      {children}
    </h2>
  );
}

/** Ligne de liste groupée : icône teintée, libellé, valeur, indicateur à droite. Le filet commence après l'icône. */
function ListRow({
  icon: Icon,
  label,
  value,
  href,
  first,
}: {
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  label?: string;
  value: string;
  href?: string;
  first: boolean;
}) {
  const external = href?.startsWith('http');
  const content = (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span
        className={cn(
          'flex min-w-0 flex-1 items-center gap-3 py-3.5 pr-5',
          !first && 'border-t border-hairline'
        )}
      >
        <span className="min-w-0 flex-1">
          {label && <span className="block type-footnote text-tertiary-foreground">{label}</span>}
          <span className="block truncate type-callout text-foreground">{value}</span>
        </span>
        {href &&
          (external ? (
            <ArrowUpRight className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-tertiary-foreground" aria-hidden="true" />
          ))}
      </span>
    </>
  );

  if (!href) {
    return <div className="flex items-center gap-4 pl-5">{content}</div>;
  }

  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className="flex items-center gap-4 pl-5 transition-colors duration-150 hover:bg-foreground/[0.04] active:bg-foreground/[0.08] focus-visible:-outline-offset-2"
    >
      {content}
    </a>
  );
}

export function ContactContentClient({ user }: ContactContentClientProps) {
  const t = useTranslations('Contact');
  const { createContact, loading } = useContacts();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    website: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  // Messages de validation affichés sous les champs (texte fourni par la validation native du navigateur)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const focusedInvalid = useRef(false);

  // Contact info dynamique depuis user
  type ContactInfo = { icon: typeof Mail; label: string; value: string; href: string };
  const contactInfo: ContactInfo[] = [
    user?.email ? { icon: Mail, label: t('infoLabels.email'), value: user.email, href: `mailto:${user.email}` } : null,
    user?.phone ? { icon: Phone, label: t('infoLabels.phone'), value: user.phone, href: `tel:${user.phone}` } : null,
    user?.location ? { icon: MapPin, label: t('infoLabels.location'), value: user.location, href: '#' } : null,
    user?.website ? { icon: Globe, label: t('infoLabels.website'), value: user.website, href: user.website } : null
  ].filter(Boolean) as ContactInfo[];

  // Socials dynamiques depuis user
  type SocialLink = { icon: typeof Github; label: string; href: string };
  const socialLinks: SocialLink[] = [
    user?.github ? { icon: Github, label: 'GitHub', href: user.github } : null,
    user?.linkedin ? { icon: Linkedin, label: 'LinkedIn', href: user.linkedin } : null,
    user?.twitter ? { icon: Twitter, label: 'Twitter', href: user.twitter } : null
  ].filter((link): link is SocialLink => Boolean(link));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const data: ContactRequest = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        website: formData.website,
        subject: formData.subject,
        message: formData.message,
      }
      await createContact(data);
      toast.success(t('form.successToast'));
      setFormData({
        name: '',
        email: '',
        phone: '',
        company: '',
        website: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      toast.error(t('form.errorToast'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Présentation de la validation native : message en ligne au lieu de l'infobulle du navigateur
  const handleInvalid = (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    setFieldErrors((prev) => ({ ...prev, [target.name]: target.validationMessage }));
    if (!focusedInvalid.current) {
      focusedInvalid.current = true;
      target.focus();
      requestAnimationFrame(() => {
        focusedInvalid.current = false;
      });
    }
  };

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    handleChange(e);
    const name = e.target.name as FieldName;
    if (fieldErrors[name] && e.target.validity.valid) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const fieldProps = (name: FieldName) => ({
    id: name,
    name,
    value: formData[name],
    onChange: handleFieldChange,
    onInvalid: handleInvalid,
    'aria-invalid': fieldErrors[name] ? true : undefined,
    'aria-describedby': fieldErrors[name] ? `${name}-error` : undefined,
  });

  const renderField = (name: FieldName, control: React.ReactNode) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block type-footnote font-medium text-foreground">
        {t(`form.${name}`)}
      </label>
      {control}
      {fieldErrors[name] && (
        <p id={`${name}-error`} className="mt-1.5 type-footnote text-destructive">
          {fieldErrors[name]}
        </p>
      )}
    </div>
  );

  const isBusy = isSubmitting || loading;

  return (
    <div className="container pb-24 sm:pb-32">
      {/* En-tête de page */}
      <header className="pt-16 pb-12 sm:pt-24">
        <Reveal>
          <h1 className="type-title1 text-foreground">{t('pageTitle')}</h1>
          <p className="type-lead mt-4 max-w-2xl text-muted-foreground">{t('pageSubtitle')}</p>
        </Reveal>
      </header>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        {/* Coordonnées : listes groupées */}
        <Reveal delay={0.06} className="space-y-8">
          <section aria-labelledby="contact-info-title">
            <GroupTitle id="contact-info-title">{t('contactInformation')}</GroupTitle>
            {contactInfo.length === 0 ? (
              <p className="surface-card px-5 py-4 type-callout text-muted-foreground">{t('noContactInfo')}</p>
            ) : (
              <ul className="surface-card overflow-hidden">
                {contactInfo.map((info, index) => (
                  <li key={info.label}>
                    <ListRow
                      icon={info.icon}
                      label={info.label}
                      value={info.value}
                      href={info.href === '#' ? undefined : info.href}
                      first={index === 0}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="contact-social-title">
            <GroupTitle id="contact-social-title">{t('socialNetworks')}</GroupTitle>
            {socialLinks.length === 0 ? (
              <p className="surface-card px-5 py-4 type-callout text-muted-foreground">{t('noSocialNetworks')}</p>
            ) : (
              <ul className="surface-card overflow-hidden">
                {socialLinks.map((social, index) => (
                  <li key={social.label}>
                    <ListRow icon={social.icon} value={social.label} href={social.href} first={index === 0} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="contact-availability-title">
            <GroupTitle id="contact-availability-title">{t('availability')}</GroupTitle>
            <div className="surface-card px-5 py-4">
              <p className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 type-footnote font-medium text-success">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
                {t('availableForProjects')}
              </p>
              <p className="mt-3 type-footnote text-muted-foreground">{t('responseTime')}</p>
            </div>
          </section>
        </Reveal>

        {/* Formulaire */}
        <Reveal delay={0.12}>
          <section className="surface-card p-6 sm:p-8" aria-labelledby="contact-form-title">
            <h2 id="contact-form-title" className="type-title3 text-foreground">
              {t('sendMessage')}
            </h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {renderField(
                  'name',
                  <Input {...fieldProps('name')} required autoComplete="name" placeholder={t('form.namePlaceholder')} className="h-11" />
                )}
                {renderField(
                  'email',
                  <Input
                    {...fieldProps('email')}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t('form.emailPlaceholder')}
                    className="h-11"
                  />
                )}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                {renderField(
                  'phone',
                  <Input {...fieldProps('phone')} type="tel" autoComplete="tel" placeholder={t('form.phonePlaceholder')} className="h-11" />
                )}
                {renderField(
                  'company',
                  <Input {...fieldProps('company')} autoComplete="organization" placeholder={t('form.companyPlaceholder')} className="h-11" />
                )}
              </div>
              {renderField(
                'website',
                <Input {...fieldProps('website')} autoComplete="url" placeholder={t('form.websitePlaceholder')} className="h-11" />
              )}
              {renderField(
                'subject',
                <Input {...fieldProps('subject')} required placeholder={t('form.subjectPlaceholder')} className="h-11" />
              )}
              {renderField(
                'message',
                <Textarea {...fieldProps('message')} required rows={7} placeholder={t('form.messagePlaceholder')} />
              )}
              <div className="pt-2">
                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isBusy} aria-busy={isBusy || undefined}>
                  {isBusy ? (
                    <Loader2 className="animate-spin" aria-hidden="true" />
                  ) : (
                    <Send aria-hidden="true" />
                  )}
                  {isBusy ? t('form.sending') : t('form.send')}
                </Button>
              </div>
            </form>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
