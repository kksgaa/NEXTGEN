import { Navbar } from "@/components/features/navbar";
import Hero from "@/components/features/hero";
import About from "@/components/features/about";
import ProgramsAndLevels from "@/components/features/programs-and-levels";
import Facilities from "@/components/features/facilities";
import ScheduleLocation from "@/components/features/schedule-location";
import { FAQ } from "@/components/ui/faq-tabs";
import Footer from "@/components/features/footer";
import ChatbotWidget from "@/components/features/chatbot-widget";
import BotpressWebchat from "@/components/features/botpress-webchat";
import { CHATBOT_PROVIDER } from "@/lib/chatbot";
import { FAQ_CATEGORIES, FAQ_DATA } from "@/lib/constants/faq";

export default function Page() {
  return (
    <div className="min-h-screen bg-bg-muted">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <ProgramsAndLevels />
        <Facilities />
        <ScheduleLocation />
        <FAQ
          title="Pertanyaan yang Sering Diajukan"
          subtitle=""
          categories={FAQ_CATEGORIES}
          faqData={FAQ_DATA}
        />
      </main>
      <Footer />
      {CHATBOT_PROVIDER === "botpress" ? <BotpressWebchat /> : <ChatbotWidget />}
    </div>
  );
}