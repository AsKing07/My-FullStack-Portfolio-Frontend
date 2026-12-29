import { getTranslations } from "next-intl/server";
import { Award } from "lucide-react";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { Reveal } from "@/components/ui/motion";
import { CertificationService } from "@/services/certification.service";
import { Certification } from "@/types/Certification/Certification";
import { CertificationsGridClient } from "./CertificationsGridClient";

interface CertificationsPageProps {
  params: Promise<{ locale: string }>;
}

export default async function CertificationsPage({ params }: CertificationsPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Certifications" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });

  let certifications: Certification[] = [];
  let error: string | null = null;

  try {
    const res = await CertificationService.getCertifications({ limit: 1000 });
    certifications = res.data.items;
  } catch (err) {
    error = err instanceof Error ? err.message : "Unknown error";
  }

  if (error) {
    return (
      <ErrorRetryCard
        title={tCommon("errorTitle")}
        message={t("errorPrefix")}
        error={error}
        retryLabel={tCommon("tryAgain")}
      />
    );
  }

  const sorted = [...certifications].sort(
    (a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()
  );

  return (
    <div className="w-full">
      <header className="container pb-12 pt-16 sm:pt-24">
        <Reveal className="max-w-2xl">
          <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Award className="h-4 w-4" aria-hidden="true" />
          </span>
          <h1 className="type-title1 text-foreground">{t("heroTitle")}</h1>
          <p className="type-lead mt-3 text-muted-foreground">{t("heroSubtitle")}</p>
        </Reveal>
      </header>

      <div className="container pb-24 sm:pb-32">
        <CertificationsGridClient certifications={sorted} locale={locale} />
      </div>
    </div>
  );
}
