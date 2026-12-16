import StitchPage from "../components/StitchPage";

type PageProps = {
  searchParams: Promise<{ id?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const id = params.id || "bordeaux-calfskin";
  return (
    <StitchPage
      src={`/stitch-pages/product-details.html?id=${encodeURIComponent(id)}`}
      title="Product details — SIDHARDH"
    />
  );
}
