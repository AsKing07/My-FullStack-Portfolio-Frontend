import { getTranslations } from "next-intl/server";
import { ErrorRetryCard } from "@/components/ui/error_retry_card";
import { PageHeader } from "@/components/layout/page_header";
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
      <PageHeader title={t("heroTitle")} lead={t("heroSubtitle")} />

      <div className="container pb-24 sm:pb-32">
        <CertificationsGridClient certifications={sorted} locale={locale} />
      </div>
    </div>
  );
}
