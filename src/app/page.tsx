import { Navbar } from "~/components/navbar";
import { Wallet } from "~/components/wallet";

export default function HomePage() {
  return (
    <main className="flex flex-col items-center h-screen bg-background">
      <Navbar />
      <Wallet />
    </main>
  );
}
