"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { accountApi } from "@/lib/services";
import { AccountSidebar } from "@/components/account/account-sidebar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getApiErrorMessage } from "@/lib/api";

export default function WriteReviewPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const [submitting, setSubmitting] = useState(false);
  const [star, setStar] = useState(5);
  const [review, setReview] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("product_slug", slug);
      formData.append("star", String(star));
      formData.append("review", review);
      await accountApi.createReview(formData);
      toast.success("Değerlendirme gönderildi");
      router.push("/account/overview");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="container py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <AccountSidebar />
        <div className="flex-1 max-w-lg">
          <h1 className="text-xl font-bold mb-6">Değerlendirme Yaz</h1>
          <Card>
            <CardHeader>
              <CardTitle>Ürün Değerlendirmesi</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="mb-2 block">Puan</Label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setStar(s)}
                        className="p-1"
                      >
                        <Star
                          className={`h-6 w-6 ${s <= star ? "fill-yellow-400 text-yellow-400" : "text-border"}`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Yorum</Label>
                  <textarea
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    className="w-full min-h-[120px] rounded-lg border border-border p-3 text-sm focus:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/10"
                    required
                  />
                </div>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Gönderiliyor..." : "Değerlendirmeyi Gönder"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
