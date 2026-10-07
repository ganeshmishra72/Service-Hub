import ProviderReviews from "@/components/Provider/Reviews/ProviderReviews";
import React from "react";

export const metadata = {
  title: "Reviews & Ratings | ServiceHub Provider",
  description: "View customer feedback, rating breakdown, and reply to client testimonials.",
};

export default function ReviewsPage() {
  return <ProviderReviews />;
}
