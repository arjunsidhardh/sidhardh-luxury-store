import { Suspense } from "react";
import StitchPage from "../components/StitchPage";

export default function ProductDetails() {
  return (
    <Suspense fallback={<div>Loading product...</div>}>
      <StitchPage page="product-details" />
    </Suspense>
  );
}