'use client';

import { useState } from 'react';
import { getPostLoginRedirect } from "@/lib/postLoginRedirect";
import { useAuthStore } from "@/stores/auth_store";
import { useRouter } from "next/navigation";
import { Input } from '@/components/ui/form/input_component';
import { Button } from '@/components/ui/button_component';
import { Reveal } from '@/components/ui/motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import Link from 'next/link';

const formSchema = z.object({
  email: z.string().email({ message: 'Adresse email invalide' }),
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
});

type FormValues = z.infer<typeof formSchema>;

export default function DashboardLoginPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuthStore();
  const { toast } = useToast();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
      const result = await login(values.email, values.password);
      if (result) router.push(getPostLoginRedirect());
      else toast.error('Échec de la connexion. Veuillez vérifier vos identifiants.');
    } catch (error) {
      toast.error('Échec de la connexion. Veuillez vérifier vos identifiants.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-muted px-4 py-12">
      <Reveal immediate className="w-full max-w-sm">
        <div className="surface-card p-8">
          <div className="flex flex-col items-center text-center">
            <span
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-[0.75rem] bg-foreground text-[1.0625rem] font-semibold tracking-[-0.01em] text-background"
            >
              CS
            </span>
            <h1 className="mt-5 type-title2">Connexion</h1>
            <p className="mt-1.5 type-callout text-muted-foreground">
              Entrez vos identifiants pour accéder au tableau de bord.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
            <div>
              <label className="mb-1.5 block type-footnote font-medium" htmlFor="email">
                Email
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

            <div>
              <div className="mb-1.5 flex items-baseline justify-between gap-3">
                <label className="block type-footnote font-medium" htmlFor="password">
                  Mot de passe
                </label>
                <Link
                  href="/dashboard/forgot-password"
                  className="type-footnote text-primary hover:underline underline-offset-2"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Mot de passe"
                  aria-invalid={errors.password ? true : undefined}
                  aria-describedby={errors.password ? 'password-error' : undefined}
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
              {errors.password && (
                <p id="password-error" className="mt-1.5 type-footnote text-destructive">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" size="lg" className="mt-2 w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Connexion en cours…' : 'Se connecter'}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center type-footnote text-muted-foreground">
          Retourner au{' '}
          <Link href="/" className="text-primary hover:underline underline-offset-2">site principal</Link>
        </p>
      </Reveal>
    </main>
  );
}
