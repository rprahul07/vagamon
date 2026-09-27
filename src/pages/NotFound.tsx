import { motion } from "framer-motion";
import { Link } from "react-router-dom";

import { photoUrl } from "../lib/photos";

export default function NotFound() {
  return (
    <section className="relative grid min-h-screen place-items-center overflow-hidden">
      <img src={photoUrl("place-kurisumala")} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-ink/65" />
      <motion.div
        className="relative px-6 text-center text-white"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <p className="font-serif text-8xl text-gold">404</p>
        <h1 className="mt-4 font-serif text-3xl">Lost in the mist.</h1>
        <p className="mt-2 text-white/75">That trail doesn&apos;t lead anywhere. Let&apos;s get you back.</p>
        <Link to="/" className="btn-gold mt-8">
          Back to the hills
        </Link>
      </motion.div>
    </section>
  );
}
