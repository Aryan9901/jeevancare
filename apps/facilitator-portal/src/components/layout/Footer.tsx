'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-secondary-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-8 md:py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            {/* Brand Section */}
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">A</span>
                </div>
                <span className="font-display font-semibold text-lg text-secondary-900">
                  Aarogya Connect
                </span>
              </div>
              <p className="text-sm text-secondary-600 max-w-md">
                Bridging the healthcare gap between urban and rural India through technology-enabled
                telemedicine.
              </p>
              <div className="mt-4 flex items-center gap-1 text-sm text-secondary-600">
                <span>Made with</span>
                <Heart className="h-4 w-4 text-error-500 fill-current" />
                <span>for India</span>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-sm font-semibold text-secondary-900 mb-4">Quick Links</h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/about"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    About Us
                  </Link>
                </li>
                <li>
                  <Link
                    href="/how-it-works"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/doctors"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    Find Doctors
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h3 className="text-sm font-semibold text-secondary-900 mb-4">Support</h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    href="/help"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacy"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                  >
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-8 border-t border-secondary-200 pt-8">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <p className="text-sm text-secondary-600">
                © {currentYear} Aarogya Connect. All rights reserved.
              </p>
              <div className="flex gap-6">
                <Link
                  href="/accessibility"
                  className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  Accessibility
                </Link>
                <Link
                  href="/sitemap"
                  className="text-sm text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  Sitemap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
