"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { OrderDetailsContent } from "@/components/account/order-details-content";
import { PageLoader } from "@/components/ui/spinner";

function OrderDetailsPageInner() {
  const params = useParams();
  const id = Number(params.id);

  return <OrderDetailsContent orderId={id} />;
}

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <OrderDetailsPageInner />
    </Suspense>
  );
}
