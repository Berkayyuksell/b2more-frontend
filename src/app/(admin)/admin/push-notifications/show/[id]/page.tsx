"use client";

import { useParams } from "next/navigation";
import { PushNotificationShowContent } from "@/components/admin/push-notification-show-content";

export default function Page() {
  const params = useParams();
  const id = params.id as string;
  return <PushNotificationShowContent id={id} />;
}
