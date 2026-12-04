import {
  Geist,
  Geist_Mono,
  Space_Grotesk,
  DM_Sans,
  Playfair_Display,
  Nunito,
  Lora,
  Manrope,
  DM_Serif_Display,
  Quicksand,
  Bricolage_Grotesque,
  Archivo,
  JetBrains_Mono,
  IBM_Plex_Mono,
  Inter,
  Plus_Jakarta_Sans,
  Outfit,
  Sora,
  Poppins,
  Cormorant_Garamond,
  Merriweather,
  Fraunces,
  Syne,
  Oswald,
  Fredoka,
  Fira_Code,
} from "next/font/google";

export const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
export const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });
const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["normal", "italic"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const dmSerif = DM_Serif_Display({ variable: "--font-dm-serif", subsets: ["latin"], weight: "400" });
const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"] });
const bricolage = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });
const sora = Sora({ variable: "--font-sora", subsets: ["latin"] });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
const merriweather = Merriweather({ variable: "--font-merriweather", subsets: ["latin"], weight: ["400", "700"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const syne = Syne({ variable: "--font-syne", subsets: ["latin"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"] });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
const firaCode = Fira_Code({ variable: "--font-fira-code", subsets: ["latin"] });

/** All font CSS variables, applied to <html> and again inside the Puck preview iframe. */
export const fontVariables = [
  geistSans,
  geistMono,
  spaceGrotesk,
  dmSans,
  playfair,
  nunito,
  lora,
  manrope,
  dmSerif,
  quicksand,
  bricolage,
  archivo,
  jetbrains,
  plexMono,
  inter,
  jakarta,
  outfit,
  sora,
  poppins,
  cormorant,
  merriweather,
  fraunces,
  syne,
  oswald,
  fredoka,
  firaCode,
]
  .map((f) => f.variable)
  .join(" ");
