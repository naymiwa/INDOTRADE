import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { RfqForm, type RfqFormValues } from "@/components/forms/rfq-form";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { PageHeader } from "@/components/ui/page-header";
import { requireBuyer } from "@/lib/auth/guards";
import { CATEGORY_SEED } from "@/lib/catalog/categories";
import { sortedCountries } from "@/lib/catalog/regions";
import { db } from "@/lib/db";
import { formCategories } from "@/lib/services/product-form-data";
import { briefToRfqValues, getAgentRun } from "@/lib/services/agent";
import { invitableSuppliers } from "@/lib/services/rfqs";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("RfqForm"))("newTitle") };
}

export default async function NewRfqPage(props: PageProps<"/[locale]/buyer/rfqs/new">) {
  const user = await requireBuyer();
  const sp = await props.searchParams;
  const [t, tn, tc, locale, suppliers, buyer] = await Promise.all([
    getTranslations("RfqForm"),
    getTranslations("AppNav"),
    getTranslations("Common"),
    getLocale(),
    invitableSuppliers(user.buyerProfile.id),
    db.buyerProfile.findUniqueOrThrow({ where: { id: user.buyerProfile.id }, select: { country: true } }),
  ]);
  // "Request quote" on a supplier profile pre-selects that supplier.
  const target = typeof sp.supplier === "string" ? suppliers.find((s) => s.slug === sp.supplier) : undefined;
  // "Edit before sending" from a Sourcing Agent proposal pre-fills everything the agent understood.
  const agent = typeof sp.agent === "string" ? await getAgentRun(user.buyerProfile.id, sp.agent) : null;
  const fromAgent = agent && !agent.rfq ? agent : null;
  const picked = typeof sp.s === "string" ? sp.s.split(",") : (fromAgent?.matches.filter((m) => m.preselected).map((m) => m.supplierId) ?? []);
  const agentValues = fromAgent
    ? briefToRfqValues(fromAgent.proposal.brief, buyer.country, picked.filter((id) => fromAgent.matches.some((m) => m.supplierId === id)).slice(0, 10))
    : null;

  const initial: RfqFormValues = agentValues
    ? { id: null, ...agentValues, visibility: agentValues.supplierIds.length ? "INVITED" : "CATEGORY" }
    : {
        id: null,
        category: target?.categories[0] ?? CATEGORY_SEED[0].slug,
        title: "",
        productName: "",
        specifications: "",
        quantity: "",
        unit: "kg",
        destinationCountry: buyer.country,
        deliveryDate: "",
        packaging: "",
        requiredCertifications: [],
        notes: "",
        visibility: target ? "INVITED" : "CATEGORY",
        supplierIds: target ? [target.id] : [],
      };

  return (
    <div className="space-y-6">
      <Breadcrumbs label={tc("breadcrumb")} items={[{ label: tn("rfqs"), href: "/buyer/rfqs" }, { label: t("newTitle") }]} />
      <PageHeader title={t("newTitle")} description={fromAgent ? t("newFromAgent") : target ? t("newTextTo", { supplier: target.companyName }) : t("newText")} />
      <RfqForm
        categories={formCategories(locale)}
        countries={sortedCountries(locale)}
        suppliers={suppliers}
        agentRunId={fromAgent?.run.id}
        initial={initial}
      />
    </div>
  );
}
