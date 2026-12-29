'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from '@/components/ui/form/input_component';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Check, CheckCircle2, Circle, Eye, EyeOff, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import { AuthService } from '@/services/auth.service';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const formSchema = z.object({
  password: z.string()
    .min(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
      message: 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre'
    }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Les mots de passe ne correspondent pas",
  path: ["confirmPassword"],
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

export default function ResetPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const password = watch('password');

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (!tokenParam) {
      toast.error('Token manquant. Veuillez utiliser le lien reçu par email.');
      router.push('/dashboard/login');
      return;
    }
    setToken(tokenParam);
  }, [searchParams, router, toast]);

  async function onSubmit(values: FormValues) {
    if (!token) {
      toast.error('Token manquant. Veuillez utiliser le lien reçu par email.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await AuthService.resetPassword(token, values.password);

      if (response.success) {
        setIsSuccess(true);
        toast.success('Votre mot de passe a été réinitialisé avec succès.');
      } else {
        toast.error(response.message || 'Une erreur est survenue lors de la réinitialisation.');
      }
    } catch (error: any) {
      console.error('Erreur lors de la réinitialisation:', error);
      if (error.response?.status === 400) {
        toast.error('Token invalide ou expiré. Veuillez demander un nouveau lien.');
      } else if (error.response?.status === 404) {
        toast.error('Token introuvable. Veuillez demander un nouveau lien.');
      } else {
        toast.error('Une erreur est survenue. Veuillez réessayer.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  // Validation du mot de passe en temps réel
  const getPasswordValidation = () => {
    const checks = [
      { label: 'Au moins 8 caractères', valid: password && password.length >= 8 },
      { label: 'Une majuscule', valid: password && /[A-Z]/.test(password) },
      { label: 'Une minuscule', valid: password && /[a-z]/.test(password) },
      { label: 'Un chiffre', valid: password && /\d/.test(password) },
    ];
    return checks;
  };

  const backToLogin = (
    <Link
      href="/dashboard/login"
      className="inline-flex items-center gap-1 type-footnote text-primary hover:underline underline-offset-2"
    >
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Retour à la connexion
    </Link>
  );

  if (!token) {
    return (
      <AuthFrame footer={backToLogin}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive dark:bg-destructive/15">
            <XCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 type-title2">Lien invalide</h1>
          <p className="mt-1.5 type-callout text-muted-foreground">
            Ce lien de réinitialisation n&apos;est pas valide.
          </p>
        </div>
        <Button asChild size="lg" className="mt-8 w-full">
          <Link href="/dashboard/forgot-password">Demander un nouveau lien</Link>
        </Button>
      </AuthFrame>
    );
  }

  if (isSuccess) {
    return (
      <AuthFrame>
        <div className="flex flex-col items-center text-center" role="status">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success dark:bg-success/15">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 type-title2">Mot de passe réinitialisé</h1>
          <p className="mt-1.5 type-callout text-muted-foreground">
            Votre mot de passe a été modifié avec succès. Vous pouvez maintenant vous connecter avec votre
            nouveau mot de passe.
          </p>
        </div>
        <Button asChild size="lg" className="mt-8 w-full">
          <Link href="/dashboard/login">Se connecter</Link>
        </Button>
      </AuthFrame>
    );
  }

  return (
    <AuthFrame footer={backToLogin}>
      <div className="flex flex-col items-center text-center">
        <Monogram />
        <h1 className="mt-5 type-title2">Nouveau mot de passe</h1>
        <p className="mt-1.5 type-callout text-muted-foreground">
          Choisissez un mot de passe sécurisé pour votre compte.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        {/* Nouveau mot de passe */}
        <div>
          <label className="mb-1.5 block type-footnote font-medium" htmlFor="password">
            Nouveau mot de passe
          </label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Nouveau mot de passe"
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={cn(password && 'password-requirements', errors.password && 'password-error') || undefined}
              {...register("password")}
              className="pr-11"
              disabled={isSubmitting}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowPassword(!showPassword)}
              tabIndex={-1}
              aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Button>
          </div>

          {/* Exigences du mot de passe */}
          {password && (
            <ul id="password-requirements" className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1">
              {getPasswordValidation().map((check, index) => (
                <li
                  key={index}
                  className={cn(
                    'flex items-center gap-1.5 type-footnote transition-colors duration-200',
                    check.valid ? 'text-success' : 'text-muted-foreground'
                  )}
                >
                  {check.valid ? (
                    <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="h-3 w-3 shrink-0 mx-[1px]" aria-hidden="true" />
                  )}
                  <span>{check.label}</span>
                  <span className="sr-only">{check.valid ? ' (respecté)' : ' (manquant)'}</span>
                </li>
              ))}
            </ul>
          )}

          {errors.password && (
            <p id="password-error" className="mt-1.5 type-footnote text-destructive">{errors.password.message}</p>
          )}
        </div>

        {/* Confirmation */}
        <div>
          <label className="mb-1.5 block type-footnote font-medium" htmlFor="confirmPassword">
            Confirmer le mot de passe
          </label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Confirmer le mot de passe"
              aria-invalid={errors.confirmPassword ? true : undefined}
              aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
              {...register("confirmPassword")}
              className="pr-11"
              disabled={isSubmitting}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              tabIndex={-1}
              aria-label={showConfirmPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            >
              {showConfirmPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
            </Button>
          </div>
          {errors.confirmPassword && (
            <p id="confirm-password-error" className="mt-1.5 type-footnote text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Réinitialisation…' : 'Réinitialiser le mot de passe'}
        </Button>
      </form>
    </AuthFrame>
  );
}
