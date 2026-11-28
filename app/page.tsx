import { Navbar } from "@/components/features/navbar";
import Hero from "@/components/features/hero";
import About from "@/components/features/about";
import ProgramsAndLevels from "@/components/features/programs-and-levels";
import Facilities from "@/components/features/facilities";
import ScheduleLocation from "@/components/features/schedule-location";
import Footer from "@/components/features/footer";
import ChatbotWidget from "@/components/features/chatbot-widget";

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
      </main>
      <Footer />
      <ChatbotWidget />
    </div>
  );
}