// import StitchPage from "../../components/StitchPage";
// import { notFound } from "next/navigation";

// const PRODUCTS = new Set([
//   "bordeaux-calfskin",
//   "obsidian-aramid",
//   "alabaster-ceramic",
//   "crimson-stitch",
//   "noir-suede",
//   "oxblood-folio",
// ]);

// type PageProps = {
//   params: Promise<{ slug: string }>;
// };

// export default async function Page({ params }: PageProps) {
//   const { slug } = await params;
//   if (!PRODUCTS.has(slug)) notFound();

//   const titleMap: Record<string, string> = {
//     "bordeaux-calfskin": "Bordeaux Calfskin Case — SIDHARDH",
//     "obsidian-aramid": "Obsidian Aramid Case — SIDHARDH",
//     "alabaster-ceramic": "Alabaster Ceramic Case — SIDHARDH",
//     "crimson-stitch": "Crimson Stitch Case — SIDHARDH",
//     "noir-suede": "Noir Suede Case — SIDHARDH",
//     "oxblood-folio": "Oxblood Folio Case — SIDHARDH",
//   };

//   return <StitchPage src={`/stitch-pages/product-${slug}.html`} title={titleMap[slug]} />;
// }



import StitchPage from "../../components/StitchPage";
import { notFound } from "next/navigation";

const PRODUCTS = new Set([
  "bordeaux-calfskin",
  "obsidian-aramid",
  "alabaster-ceramic",
  "crimson-stitch",
  "noir-suede",
  "oxblood-folio",
]);

// Generate all product pages during build
export function generateStaticParams() {
  return Array.from(PRODUCTS).map((slug) => ({
    slug,
  }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function Page({ params }: PageProps) {
  const { slug } = await params;

  if (!PRODUCTS.has(slug)) notFound();

  const titleMap: Record<string, string> = {
    "bordeaux-calfskin": "Bordeaux Calfskin Case — SIDHARDH",
    "obsidian-aramid": "Obsidian Aramid Case — SIDHARDH",
    "alabaster-ceramic": "Alabaster Ceramic Case — SIDHARDH",
    "crimson-stitch": "Crimson Stitch Case — SIDHARDH",
    "noir-suede": "Noir Suede Case — SIDHARDH",
    "oxblood-folio": "Oxblood Folio Case — SIDHARDH",
  };

  return (
    <StitchPage
      src={`/stitch-pages/product-${slug}.html`}
      title={titleMap[slug]}
    />
  );
}
