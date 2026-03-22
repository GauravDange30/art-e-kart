import type { SiteSettings } from "@/lib/types";
import {
  SHOP_CONTACT_EMAIL,
  SHOP_INSTAGRAM_HANDLE,
  SHOP_INSTAGRAM_URL,
} from "@/lib/site-contact";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const shopName = settings?.shopName ?? "Art-E-Kart";
  const note = settings?.shippingNote;

  return (
    <footer className="mt-auto border-t border-border bg-card/80">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="font-heading text-lg text-primary">{shopName}</p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Artisan pieces and small-batch homewares. Thank you for supporting handmade work.
            </p>
          </div>
          <div
            id="contact"
            className="scroll-mt-24 space-y-4 text-sm"
            aria-labelledby="footer-contact-heading"
          >
            <h2 id="footer-contact-heading" className="font-heading text-base text-primary">
              Contact us
            </h2>
            <p>
              <span className="text-muted-foreground">Email </span>
              <a
                className="text-primary underline-offset-4 hover:underline"
                href={`mailto:${SHOP_CONTACT_EMAIL}`}
              >
                {SHOP_CONTACT_EMAIL}
              </a>
            </p>
            <p>
              <span className="text-muted-foreground">Instagram </span>
              <a
                href={SHOP_INSTAGRAM_URL}
                className="text-primary underline-offset-4 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                {SHOP_INSTAGRAM_HANDLE}
              </a>
            </p>
          </div>
          <div className="space-y-3 text-sm lg:col-span-1">
            {note ? (
              <div>
                <h2 className="font-heading text-base text-primary">Shipping</h2>
                <p className="mt-2 whitespace-pre-line border-l-2 border-accent/60 pl-4 text-muted-foreground">
                  {note}
                </p>
              </div>
            ) : null}
          </div>
        </div>
        <p className="mt-10 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {shopName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
