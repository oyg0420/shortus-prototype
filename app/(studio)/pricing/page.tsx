import { PricingView } from "./PricingView";

const UUID = /^[0-9a-f-]{36}$/i;

export default async function PricingPage({ searchParams }: PageProps<"/pricing">) {
  const { job } = await searchParams;
  return <PricingView jobId={typeof job === "string" && UUID.test(job) ? job : null} />;
}
