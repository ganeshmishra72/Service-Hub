import ProviderLocationCard from "@/components/Provider/ProviderLocationCard";
import ProviderRequests from "@/components/Provider/Providerrequests";
import React from "react";

const page = () => {
  const customerLocation = {
    address: "Kopargaon, Maharashtra, India",
    distance: "2.5 km",
    coordinates: {
      lat: 19.8823,
      lng: 74.4762,
    },
    landmark: "Near Sanjivani College of Engineering",
  };

  return (
    <div className="p-6">
      <ProviderLocationCard location={customerLocation} />
    </div>
  );
}

export default page