import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { site } from "@/config/site";
import { pageI18n } from "@/lib/i18n/server";
import { getDict, isLocale } from "@/lib/i18n";
import { PageTitle } from "@/components/ui";
import { ContactForm } from "@/components/contact-form";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLocale(lang) ? lang : "es").contact.title };
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { t } = await pageI18n(params);
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-12 sm:px-6 lg:grid-cols-2">
      <div className="flex flex-col gap-8">
        <PageTitle title={t.contact.title} lead={t.contact.lead} />
        <dl className="flex flex-col gap-5 text-[15px]">
          <div>
            <dt className="text-[13px] text-faint">{t.contact.booking}</dt>
            <dd className="mt-1 font-display text-[26px] font-extrabold tabular-nums">
              <a href={`tel:${site.bookingPhone.replace(/\s/g, "")}`} className="hover:text-accent-ink">
                {site.bookingPhone}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-faint">{t.contact.email}</dt>
            <dd className="mt-1">
              <a href={`mailto:${site.email}`} className="hover:text-accent-ink">
                {site.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-[13px] text-faint">{t.contact.social}</dt>
            <dd className="mt-1 flex flex-wrap gap-4">
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline"
              >
                Instagram
              </a>
              <a
                href={site.social.soundcloud}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline"
              >
                SoundCloud
              </a>
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noreferrer"
                className="underline-offset-4 hover:underline"
              >
                Facebook
              </a>
            </dd>
          </div>
        </dl>
        <a
          href={`https://wa.me/${site.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-12 items-center gap-2 self-start rounded-full border border-line-strong px-5 text-[14px] font-semibold hover:border-ink"
        >
          <MessageCircle size={17} aria-hidden />
          {t.contact.whatsapp}
        </a>
      </div>
      <div className="lg:pt-24">
        <ContactForm />
      </div>
    </div>
  );
}
