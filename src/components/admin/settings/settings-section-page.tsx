"use client";

import { SETTINGS_MODULES } from "@/lib/admin-settings-config";
import { SettingsKeyValuePage } from "@/components/admin/settings/settings-key-value-page";
import { SettingsCrudPage } from "@/components/admin/settings/settings-crud-page";
import { SettingsGatewayPage } from "@/components/admin/settings/settings-gateway-page";
import { SettingsNotificationAlertPage } from "@/components/admin/settings/settings-notification-alert-page";
import { SettingsLocationPage, SettingsAnalyticsPage } from "@/components/admin/settings/settings-custom-pages";
import { ProductCategoriesPage } from "@/components/admin/settings/product-categories-page";
import { OutletsPage } from "@/components/admin/settings/outlets-page";
import { SlidersPage } from "@/components/admin/settings/sliders-page";
import SettingsPlaceholderPage from "@/components/admin/settings/settings-placeholder";

export function SettingsSectionPage({ section }: { section: string }) {
  const config = SETTINGS_MODULES[section];
  if (!config) return <SettingsPlaceholderPage />;

  if (config.type === "key-value") {
    return <SettingsKeyValuePage config={config} />;
  }

  if (config.type === "crud") {
    return <SettingsCrudPage config={config} />;
  }

  switch (config.component) {
    case "gateway-sms":
      return <SettingsGatewayPage type="sms" />;
    case "gateway-payment":
      return <SettingsGatewayPage type="payment" />;
    case "notification-alert":
      return <SettingsNotificationAlertPage />;
    case "location-setup":
      return <SettingsLocationPage />;
    case "analytics":
      return <SettingsAnalyticsPage />;
    case "product-categories":
      return <ProductCategoriesPage />;
    case "outlets":
      return <OutletsPage />;
    case "sliders":
      return <SlidersPage />;
    default:
      return <SettingsPlaceholderPage />;
  }
}
