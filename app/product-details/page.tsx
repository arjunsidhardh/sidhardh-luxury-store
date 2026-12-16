
import { Suspense } from "react";
import StitchPage from "../components/StitchPage";

export default function ProductDetails() {
  return (
    <Suspense fallback={<div>Loading product...</div>}>
      <StitchPage
        src="/stitch-pages/product-details.html"
        title="SIDHARDH - Product Details"
      />
    </Suspense>
  );
}
