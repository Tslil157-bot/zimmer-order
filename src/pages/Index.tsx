import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import Features from "@/components/Features";
import SignatureDemo from "@/components/SignatureDemo";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const Index = () => {
  useEffect(() => {
    const existing = document.querySelector('script[data-business-id="37d3d716-04b6-4dc4-8e36-bd41ec393502"]');
    if (existing) return;

    const script = document.createElement("script");
    script.src = "https://chat-buddy-connect-78.lovable.app/widget.js?v=5";
    script.dataset.businessId = "37d3d716-04b6-4dc4-8e36-bd41ec393502";
    script.defer = true;
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <HowItWorks />
      <SignatureDemo />
      <Features />
      <CTA />
      <Footer />
    </div>
  );
};

export default Index;
