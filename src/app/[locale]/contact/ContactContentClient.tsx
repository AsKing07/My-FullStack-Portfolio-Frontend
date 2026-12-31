'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/form/input_component';
import { Textarea } from '@/components/ui/form/textarea_component';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import { PageHeader } from '@/components/layout/page_header';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Github,
  Linkedin,
  Twitter,
  Globe,
  ChevronDown,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { useContacts } from '@/hooks/useContact';
import { ContactRequest } from '@/types/Contact/ContactRequest';
import { User } from '@/types/User/User';

interface ContactContentClientProps {
  user: User | null;
}

type FieldName = 'name' | 'email' | 'phone' | 'company' | 'website' | 'subject' | 'message';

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

  const optionalFilled = Boolean(formData.phone || formData.company || formData.website);
  const primaryEmail = contactInfo.find((info) => info.href.startsWith('mailto:'));
  const otherInfo = contactInfo.filter((info) => info !== primaryEmail);

  return (
    <div className="w-full pb-24 sm:pb-32">
      <PageHeader title={t('pageTitle')} lead={t('pageSubtitle')} />

      <div className="container grid items-start gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        {/* Coordonnées */}
        <Reveal delay={0.04} className="space-y-12 lg:sticky lg:top-24">
          {primaryEmail && (
            <section aria-labelledby="contact-mail-title">
              <h2 id="contact-mail-title" className="type-data text-tertiary-foreground">
                {t('writeDirectly')}
              </h2>
              <a
                href={primaryEmail.href}
                className="mt-3 inline-block break-all font-[family-name:var(--font-display)] text-[clamp(1.5rem,2.6vw,2.125rem)] font-[750] leading-[1.05] tracking-[-0.02em] text-foreground underline decoration-[var(--head)] decoration-2 underline-offset-[0.2em] [font-stretch:108%] hover:decoration-[3px]"
              >
                {primaryEmail.value}
              </a>
            </section>
          )}

          {otherInfo.length > 0 && (
            <section aria-labelledby="contact-info-title">
              <h2 id="contact-info-title" className="sr-only">
                {t('contactInformation')}
              </h2>
              <dl className="divide-y divide-hairline border-y border-hairline">
                {otherInfo.map((info) => (
                  <div key={info.label} className="flex items-baseline justify-between gap-6 py-4">
                    <dt className="type-data text-tertiary-foreground">{info.label}</dt>
                    <dd className="type-callout min-w-0 truncate text-right text-foreground">
                      {info.href && info.href !== '#' ? (
                        <a
                          href={info.href}
                          target={info.href.startsWith('http') ? '_blank' : undefined}
                          rel={info.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="underline-offset-4 hover:underline"
                        >
                          {info.value}
                        </a>
                      ) : (
                        info.value.replace(/\s*\|\s*/g, ', ')
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <section aria-labelledby="contact-social-title">
            <h2 id="contact-social-title" className="type-data text-tertiary-foreground">
              {t('socialNetworks')}
            </h2>
            {socialLinks.length === 0 ? (
              <p className="type-callout mt-3 text-muted-foreground">{t('noSocialNetworks')}</p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline px-4 type-callout font-semibold text-foreground transition-colors duration-200 hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <social.icon className="h-4 w-4" aria-hidden="true" />
                      {social.label}
                      <ArrowUpRight className="h-3.5 w-3.5 text-tertiary-foreground" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="contact-availability-title" className="flex items-start gap-3">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
            <div>
              <h2 id="contact-availability-title" className="type-headline text-foreground">
                {t('availableForProjects')}
              </h2>
              <p className="type-callout mt-1 text-muted-foreground">{t('responseTime')}</p>
            </div>
          </section>
        </Reveal>

        {/* Formulaire */}
        <Reveal delay={0.1}>
          <section className="surface-card p-6 sm:p-10" aria-labelledby="contact-form-title">
            <h2 id="contact-form-title" className="type-title2 text-foreground">
              {t('sendMessage')}
            </h2>
            <p className="type-callout mt-2 text-muted-foreground">{t('requiredHint')}</p>
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                {renderField(
                  'name',
                  <Input {...fieldProps('name')} required autoComplete="name" placeholder={t('form.namePlaceholder')} className="h-12" />
                )}
                {renderField(
                  'email',
                  <Input
                    {...fieldProps('email')}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder={t('form.emailPlaceholder')}
                    className="h-12"
                  />
                )}
              </div>
              {renderField(
                'subject',
                <Input {...fieldProps('subject')} required placeholder={t('form.subjectPlaceholder')} className="h-12" />
              )}
              {renderField(
                'message',
                <Textarea {...fieldProps('message')} required rows={8} placeholder={t('form.messagePlaceholder')} />
              )}

              {/* Champs facultatifs, repliés pour ne pas alourdir le premier message */}
              <details className="group rounded-[var(--radius)] border border-hairline" open={optionalFilled || undefined}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 type-callout font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                  {t('optionalFields')}
                  <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <div className="space-y-5 border-t border-hairline px-4 pb-5 pt-4">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {renderField(
                      'phone',
                      <Input {...fieldProps('phone')} type="tel" autoComplete="tel" placeholder={t('form.phonePlaceholder')} className="h-12" />
                    )}
                    {renderField(
                      'company',
                      <Input {...fieldProps('company')} autoComplete="organization" placeholder={t('form.companyPlaceholder')} className="h-12" />
                    )}
                  </div>
                  {renderField(
                    'website',
                    <Input {...fieldProps('website')} autoComplete="url" placeholder={t('form.websitePlaceholder')} className="h-12" />
                  )}
                </div>
              </details>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isBusy} aria-busy={isBusy || undefined}>
                  {isBusy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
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
