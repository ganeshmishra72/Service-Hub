import ProviderMediaViewer from "@/components/Provider/ProviderMediaViewer";
import React from "react";

const Page = () => {
  const media = [
    {
      id: "1",
      kind: "image" as const,
      src: "/images/customer-problem.jpg",
      label: "Customer problem image",
    },
    {
      id: "2",
      kind: "video" as const,
      src: "/videos/customer-problem.mp4",
      label: "Customer problem video",
    },
  ];

  return (
    <div className="p-6">
      <ProviderMediaViewer
        problem="AC not working properly"
        description="The customer reported that the air conditioner is not cooling properly and requires inspection."
        media={media}
      />
    </div>
  );
}

export default Page