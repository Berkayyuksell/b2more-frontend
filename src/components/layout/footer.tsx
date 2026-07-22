"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Mail, Phone } from "lucide-react";
import { contentApi } from "@/lib/services";
import { useSettingsStore } from "@/store/settings-store";
import { useTranslation } from "@/hooks/use-translation";
import { normalizeApiList } from "@/lib/list-utils";
import { MENU_SECTION, PAGE_STATUS } from "@/lib/constants";
import type { MenuSection, Page } from "@/types";

function getSectionName(
  sections: MenuSection[],
  sectionId: number,
  locale: string,
  fallback: string,
): string {
  const section = sections.find((item) => item.id === sectionId);
  if (!section) return fallback;

  if (locale && locale.toLowerCase() !== "tr" && section.translations?.length) {
    const translation = section.translations.find(
      (item) => item.language_code?.toLowerCase() === locale.toLowerCase(),
    );
    if (translation?.name) return translation.name;
  }

  return section.name || fallback;
}

function groupPages(pages: Page[]) {
  const supportPages: Page[] = [];
  const legalPages: Page[] = [];
  const importantInfoPages: Page[] = [];

  for (const page of pages) {
    const sectionId = Number(page.menu_section_id);
    if (sectionId === MENU_SECTION.IMPORTANT_INFO) {
      importantInfoPages.push(page);
    } else if (sectionId === MENU_SECTION.LEGAL) {
      legalPages.push(page);
    } else {
      supportPages.push(page);
    }
  }

  return { supportPages, legalPages, importantInfoPages };
}

function FooterPageLinks({ pages }: { pages: Page[] }) {
  return (
    <nav className="flex flex-col gap-4">
      {pages.map((page) => (
        <Link
          key={page.id}
          href={`/page/${page.slug}`}
          className="w-fit text-sm font-medium capitalize text-white transition-all duration-300 hover:text-primary-light"
        >
          {page.title}
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  const setting = useSettingsStore((s) => s.setting);
  const { t, locale } = useTranslation();
  const [menuSections, setMenuSections] = useState<MenuSection[]>([]);
  const [pages, setPages] = useState<Page[]>([]);

  useEffect(() => {
    Promise.all([
      contentApi
        .menuSections({ paginate: 0, order_column: "id", order_type: "asc" })
        .then((res) => normalizeApiList<MenuSection>(res))
        .catch(() => [] as MenuSection[]),
      contentApi
        .pages({
          paginate: 0,
          order_column: "id",
          order_type: "asc",
          status: PAGE_STATUS.ACTIVE,
        })
        .then((res) => normalizeApiList<Page>(res))
        .catch(() => [] as Page[]),
    ])
      .then(([sections, pageList]) => {
        setMenuSections(sections);
        setPages(pageList);
      });
  }, [locale]);

  const { supportPages, legalPages, importantInfoPages } = useMemo(
    () => groupPages(pages),
    [pages],
  );

  const sectionTitle = (sectionId: number, fallbackKey: string) =>
    getSectionName(menuSections, sectionId, locale, t(fallbackKey));

  return (
      <footer className="hidden lg:block pt-12 bg-black text-white mt-auto">
        <div className="container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <h4 className="text-[22px] font-semibold capitalize mb-6 text-white">
                {t("label.contact")}
              </h4>
              <ul className="flex flex-col gap-5">
                {setting?.company_address && (
                  <li className="flex gap-3">
                    <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-white">{setting.company_address}</span>
                  </li>
                )}
                {setting?.company_email && (
                  <li className="flex gap-3">
                    <Mail className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-white">{setting.company_email}</span>
                  </li>
                )}
                {setting?.company_phone && (
                  <li className="flex gap-3">
                    <Phone className="h-4 w-4 flex-shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-white">
                      {setting.company_calling_code ? `${setting.company_calling_code} ` : ""}
                      {setting.company_phone}
                    </span>
                  </li>
                )}
              </ul>

              {(setting?.site_android_app_link || setting?.site_ios_app_link) && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {setting.site_android_app_link && setting.image_play_store && (
                    <a href={setting.site_android_app_link} target="_blank" rel="noreferrer">
                      <Image
                        src={setting.image_play_store}
                        alt="Google Play"
                        width={120}
                        height={32}
                        className="h-8 w-auto rounded-lg"
                        unoptimized
                      />
                    </a>
                  )}
                  {setting.site_ios_app_link && setting.image_app_store && (
                    <a href={setting.site_ios_app_link} target="_blank" rel="noreferrer">
                      <Image
                        src={setting.image_app_store}
                        alt="App Store"
                        width={120}
                        height={32}
                        className="h-8 w-auto rounded-lg"
                        unoptimized
                      />
                    </a>
                  )}
                </div>
              )}
            </div>

            {supportPages.length > 0 && (
              <div>
                <h4 className="text-[22px] font-semibold capitalize mb-6 text-white">
                  {sectionTitle(MENU_SECTION.SUPPORT, "label.support")}
                </h4>
                <FooterPageLinks pages={supportPages} />
              </div>
            )}

            {legalPages.length > 0 && (
              <div>
                <h4 className="text-[22px] font-semibold capitalize mb-6 text-white">
                  {sectionTitle(MENU_SECTION.LEGAL, "label.legal")}
                </h4>
                <FooterPageLinks pages={legalPages} />
              </div>
            )}

            {importantInfoPages.length > 0 && (
              <div>
                <h4 className="text-[22px] font-semibold capitalize mb-6 text-white">
                  {sectionTitle(MENU_SECTION.IMPORTANT_INFO, "label.important_info")}
                </h4>
                <FooterPageLinks pages={importantInfoPages} />
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 pb-24 lg:py-4 mt-8 text-center border-t border-white/5">
          <p className="text-xs font-medium text-white">
            {setting?.site_copyright || `© ${new Date().getFullYear()}`}
          </p>
        </div>
      </footer>
  );
}
