"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
  ["About", "/about"],
  ["Board", "/board"],
  ["Departments", "/departments"],
  ["Events", "/events"],
  ["Gallery", "/gallery"],
  ["Achievements", "/achievements"],
  ["Season Recap", "/season-recap"],
  ["Contact", "/contact"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black/75 backdrop-blur-xl">
      <div className="container-oh flex h-18 items-center justify-between">
        <Link href="/" className="focus-ring">
          <Image
            src="/ohana.new.jpg"
            alt="OHANA Club"
            width={132}
            height={38}
          />
        </Link>

        <nav className="hidden items-center gap-5 lg:flex">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className="text-sm text-white/70 transition hover:text-white"
            >
              {label}
            </Link>
          ))}

          <Link
            href="/join-us"
            className="rounded-full red-gradient px-5 py-2.5 text-sm font-bold"
          >
            Join OHANA
          </Link>
        </nav>

        <button
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
          className="focus-ring rounded-lg p-2 lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-white/10 bg-black px-4 pb-5 lg:hidden">
          {links
            .concat([["Join OHANA", "/join-us"]])
            .map(([label, href]) => (
              <Link
                onClick={() => setOpen(false)}
                key={href}
                href={href}
                className="block border-b border-white/5 py-4 text-white/80"
              >
                {label}
              </Link>
            ))}
        </nav>
      )}
    </header>
  );
}