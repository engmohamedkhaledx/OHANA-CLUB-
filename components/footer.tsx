import Link from "next/link";
import { Instagram, Facebook } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black">
      <div className="container-oh py-12">
        <div className="grid gap-10 md:grid-cols-3">
          
          {/* BRAND */}
          <div>
            <h2 className="text-2xl font-black">
              OHANA
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-white/50">
              One Team. One Vision. One Family.
            </p>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">
              Quick Links
            </h3>

            <div className="mt-4 grid gap-3 text-sm text-white/50">
              <Link
                href="/about"
                className="transition hover:text-white"
              >
                About
              </Link>

              <Link
                href="/board"
                className="transition hover:text-white"
              >
                Board
              </Link>

              <Link
                href="/departments"
                className="transition hover:text-white"
              >
                Departments
              </Link>

              <Link
                href="/events"
                className="transition hover:text-white"
              >
                Events
              </Link>

              <Link
                href="/join-us"
                className="transition hover:text-white"
              >
                Join OHANA
              </Link>
            </div>
          </div>

          {/* SOCIAL */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/70">
              Follow OHANA
            </h3>

            <div className="mt-4 flex gap-3">
              {/* Facebook */}
              <a
                href="https://www.facebook.com/profile.php?id=61550469669181"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="OHANA Facebook"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:border-[#c8a24a]/50 hover:bg-[#c8a24a]/10 hover:text-white"
              >
                <Facebook size={20} />
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/ohana_club_ecu/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="OHANA Instagram"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/60 transition hover:border-[#c8a24a]/50 hover:bg-[#c8a24a]/10 hover:text-white"
              >
                <Instagram size={20} />
              </a>
            </div>
          </div>
        </div>

        {/* BOTTOM */}
        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-white/40">
          © {new Date().getFullYear()} OHANA Club. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

