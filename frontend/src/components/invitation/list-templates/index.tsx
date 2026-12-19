"use client";

import TemplateGallery from "./TemplateGallery";
import { Steps, RsvpSection, SwitchSection, Faq, Footer } from "../sections";

export default function ListTemplate() {
  return (
    <main>
      {/* DANH SÁCH MẪU */}
      <TemplateGallery />

      <Steps alt />
      <RsvpSection />
      <SwitchSection alt />
      <Faq />
      <Footer />
    </main>
  );
}