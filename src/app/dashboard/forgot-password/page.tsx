'use client';

import { useState } from 'react';
import { useRouter } from "next/navigation";
import { Input } from '@/components/ui/form/input_component';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { AuthService } from '@/services/auth.service';
import Link from 'next/link';

const formSchema = z.object({
  email: z.string().email({ message: 'Adresse email invalide' }),
});

type FormValues = z.infer<typeof formSchema>;

/** Cadre commun des écrans d'authentification : une carte centrée sur le fond groupé. */
function AuthFrame({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-muted px-4 py-12">
      <Reveal immediate className="w-full max-w-sm">
        <div className="surface-card p-8">{children}</div>
        {footer && <div className="mt-6 flex justify-center">{footer}</div>}
      </Reveal>
    </main>
  );
}

function Monogram() {
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-foreground text-[1.0625rem] font-semibold tracking-[-0.01em] text-background"
    >
      CS
    </span>
  );
}

export default function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEmailSent, setIsEmailSent] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
      await AuthService.forgotPassword(values.email);
      setIsEmailSent(true);
      toast.success('Si votre compte existe, vous recevrez un email de réinitialisation.');
    } catch (error: any) {
      console.error('Erreur lors de l\'envoi de l\'email:', error);
      // Même message pour des raisons de sécurité
      setIsEmailSent(true);
      toast.success('Si votre compte existe, vous recevrez un email de réinitialisation.');
    } finally {
      setIsSubmitting(false);
    }
  }

  const backToLogin = (
    <Link
      href="/dashboard/login"
      className="inline-flex items-center gap-1 type-footnote text-primary hover:underline underline-offset-2"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Retour à la connexion
    </Link>
  );

  if (isEmailSent) {
    return (
      <AuthFrame>
        <div className="flex flex-col items-center text-center" role="status">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success dark:bg-success/15">
            <MailCheck className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 type-title2">Email envoyé</h1>
          <p className="mt-2 type-callout text-muted-foreground">
            Si un compte existe avec l&apos;adresse{' '}
            <span className="font-medium text-foreground break-all">{getValues('email')}</span>, vous recevrez
            un email avec un lien pour réinitialiser votre mot de passe.
          </p>
          <p className="mt-3 type-footnote text-tertiary-foreground">
            Vérifiez votre boîte de réception et vos spams. Le lien sera valide pendant 2 heures.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-2">
          <Button asChild size="lg" variant="secondary" className="w-full">
            <Link href="/dashboard/login">
              <ArrowLeft aria-hidden="true" />
              Retour à la connexion
            </Link>
          </Button>
          <Button variant="ghost" onClick={() => setIsEmailSent(false)} className="w-full">
            Renvoyer un email
          </Button>
        </div>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame footer={backToLogin}>
      <div className="flex flex-col items-center text-center">
        <Monogram />
        <h1 className="mt-5 type-title2">Mot de passe oublié</h1>
        <p className="mt-1.5 type-callout text-muted-foreground">
          Entrez votre adresse email : nous vous enverrons un lien pour réinitialiser votre mot de passe.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div>
          <label className="mb-1.5 block type-footnote font-medium" htmlFor="email">
            Adresse email
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="votre@email.com"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register("email")}
            disabled={isSubmitting}
          />
          {errors.email && (
            <p id="email-error" className="mt-1.5 type-footnote text-destructive">{errors.email.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Envoi en cours…' : 'Envoyer le lien'}
        </Button>
      </form>
    </AuthFrame>
  );
}
