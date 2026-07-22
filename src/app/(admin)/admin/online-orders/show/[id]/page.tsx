"use client";

import { useParams } from "next/navigation";
import { OnlineOrderShowContent } from "@/components/admin/online-order-show-content";

export default function OnlineOrderShowPage() {
  const params = useParams();
  const id = params.id as string;
  return <OnlineOrderShowContent id={id} />;
}
