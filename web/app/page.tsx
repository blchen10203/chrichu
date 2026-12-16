import Link from "next/link";
import { HomeModes } from "@/components/HomeModes";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  return (
    <div className="home">
      <header>
        <h1><Wordmark /></h1>
        <p>Guess the numbers behind UFC fighters.</p>
      </header>
      <HomeModes />
      <nav className="home-help" aria-label="Help">
        <Link href="/how-to-play">How to play</Link>
        <Link href="/faq">FAQ</Link>
      </nav>
    </div>
  );
}
