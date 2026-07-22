"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { contentApi } from "@/lib/services";
import { PageLoader } from "@/components/ui/spinner";

export default function CmsPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  useEffect(() => {
    contentApi
      .page(slug)
      .then((res) => {
        setTitle(res.data.title);
        setContent(res.data.description);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <PageLoader />;

  return (
    <section className="container py-8 max-w-3xl">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">{title}</h1>
      <div
        className="prose prose-sm max-w-none text-muted"
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </section>
  );
}
