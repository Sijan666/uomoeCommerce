import { useEffect, useState } from "react";
import { FiAlertTriangle, FiCheck, FiRotateCcw } from "react-icons/fi";
import Button from "../Button";
import {
  Badge,
  Card,
  ConfirmDialog,
  PageHeader,
  buttonStyles,
  inputClass,
  labelClass,
  textareaClass,
} from "./DashboardUi";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  appendActivity,
  formatMoney,
  useStoredState,
} from "./dashboardUtils";

const toForm = (settings) => ({
  storeName: settings.storeName || "",
  supportEmail: settings.supportEmail || "",
  freeShippingThreshold: String(settings.freeShippingThreshold ?? 0),
  taxRate: String(settings.taxRate ?? 0),
  maintenanceMode: Boolean(settings.maintenanceMode),
  announcementEnabled: Boolean(settings.announcementEnabled),
  announcementText: settings.announcementText || "",
});

const ToggleSwitch = ({ checked, onChange, label }) => (
  <Button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    onClick={onChange}
    className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full border p-0.5 transition-colors ${
      checked
        ? "justify-end border-[#171512] bg-[#171512]"
        : "justify-start border-[#E6E1D8] bg-[#F7F5F2]"
    }`}
    btnText={
      <span
        className={`h-4 w-4 rounded-full transition-colors ${
          checked ? "bg-white" : "bg-[#A29B91]"
        }`}
      />
    }
  />
);

const StoreSettings = () => {
  const [settings, setSettings] = useStoredState(SETTINGS_KEY, () => ({ ...DEFAULT_SETTINGS }));
  const [form, setForm] = useState(() => toForm(settings));
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      maintenanceMode: Boolean(settings.maintenanceMode),
    }));
  }, [settings.maintenanceMode]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const persistSettings = (nextSettings) => {
    setSettings(nextSettings);
    window.dispatchEvent(new Event("uomo-settings-updated"));
  };

  const handleMaintenanceToggle = (checked) => {
    updateField("maintenanceMode", checked);
    persistSettings({ ...settings, maintenanceMode: checked });
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.storeName.trim()) nextErrors.storeName = "Store name is required.";
    if (!form.supportEmail.trim()) {
      nextErrors.supportEmail = "Support email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(form.supportEmail.trim())) {
      nextErrors.supportEmail = "Enter a valid email address.";
    }
    const threshold = Number(form.freeShippingThreshold);
    if (!Number.isFinite(threshold) || threshold < 0) {
      nextErrors.freeShippingThreshold = "Threshold must be zero or more.";
    }
    const tax = Number(form.taxRate);
    if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
      nextErrors.taxRate = "Tax rate must be between 0 and 100.";
    }
    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const values = {
      storeName: form.storeName.trim(),
      supportEmail: form.supportEmail.trim(),
      freeShippingThreshold: Number(form.freeShippingThreshold) || 0,
      taxRate: Number(form.taxRate) || 0,
      maintenanceMode: Boolean(form.maintenanceMode),
      announcementEnabled: Boolean(form.announcementEnabled),
      announcementText: form.announcementText.trim(),
    };
    persistSettings(values);
    appendActivity(
      "Store settings updated",
      `${values.storeName} · ${values.maintenanceMode ? "maintenance mode" : "live storefront"}`,
    );
    setNotice("Store settings saved.");
  };

  const confirmReset = () => {
    const defaults = { ...DEFAULT_SETTINGS };
    persistSettings(defaults);
    setForm(toForm(defaults));
    setErrors({});
    appendActivity("Store settings reset", "Storefront configuration restored to house defaults");
    setNotice("Store settings restored to defaults.");
    setResetOpen(false);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Store Settings"
        description="Shape the storefront identity, commerce rules, announcement bar and operating status."
        actions={
          <>
            <Badge tone={form.maintenanceMode ? "warning" : "success"} className="h-8 px-3">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  form.maintenanceMode ? "bg-amber-500" : "bg-emerald-500"
                }`}
              />
              {form.maintenanceMode ? "Maintenance mode" : "Store live"}
            </Badge>
            <Button
              type="submit"
              form="store-settings-form"
              className={buttonStyles.primary}
              btnText="Save changes"
            />
          </>
        }
      />

      {notice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800"
        >
          <FiCheck className="h-4 w-4 shrink-0" />
          <span className="break-words">{notice}</span>
        </div>
      ) : null}

      <form
        id="store-settings-form"
        onSubmit={handleSubmit}
        noValidate
        className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3"
      >
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-2">
          <Card className="min-w-0 p-4 sm:p-5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Identity
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Store profile</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#756F66]">
                Shown across the admin command center and customer support touchpoints.
              </p>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="settings-store-name" className={labelClass}>
                  Store name
                </label>
                <input
                  id="settings-store-name"
                  type="text"
                  value={form.storeName}
                  aria-invalid={Boolean(errors.storeName)}
                  onChange={(event) => updateField("storeName", event.target.value)}
                  placeholder="UOMO Archive"
                  className={inputClass}
                />
                {errors.storeName ? (
                  <p className="mt-1 text-[11px] text-[#C32929]">{errors.storeName}</p>
                ) : null}
              </div>

              <div className="min-w-0">
                <label htmlFor="settings-support-email" className={labelClass}>
                  Support email
                </label>
                <input
                  id="settings-support-email"
                  type="email"
                  value={form.supportEmail}
                  aria-invalid={Boolean(errors.supportEmail)}
                  onChange={(event) => updateField("supportEmail", event.target.value)}
                  placeholder="concierge@uomo-archive.com"
                  className={inputClass}
                />
                {errors.supportEmail ? (
                  <p className="mt-1 text-[11px] text-[#C32929]">{errors.supportEmail}</p>
                ) : null}
              </div>
            </div>
          </Card>

          <Card className="min-w-0 p-4 sm:p-5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Commerce
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Checkout rules</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#756F66]">
                Set delivery incentives and how tax is estimated at checkout.
              </p>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="settings-free-shipping" className={labelClass}>
                  Free shipping threshold (USD)
                </label>
                <input
                  id="settings-free-shipping"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.freeShippingThreshold}
                  aria-invalid={Boolean(errors.freeShippingThreshold)}
                  onChange={(event) =>
                    updateField("freeShippingThreshold", event.target.value)
                  }
                  className={inputClass}
                />
                {errors.freeShippingThreshold ? (
                  <p className="mt-1 text-[11px] text-[#C32929]">
                    {errors.freeShippingThreshold}
                  </p>
                ) : (
                  <p className="mt-1 text-[10px] text-[#A29B91]">
                    Orders at or above{" "}
                    {formatMoney(Number(form.freeShippingThreshold) || 0)} unlock complimentary
                    delivery.
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label htmlFor="settings-tax-rate" className={labelClass}>
                  Estimated tax rate (%)
                </label>
                <input
                  id="settings-tax-rate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={form.taxRate}
                  aria-invalid={Boolean(errors.taxRate)}
                  onChange={(event) => updateField("taxRate", event.target.value)}
                  className={inputClass}
                />
                {errors.taxRate ? (
                  <p className="mt-1 text-[11px] text-[#C32929]">{errors.taxRate}</p>
                ) : (
                  <p className="mt-1 text-[10px] text-[#A29B91]">
                    Applied as an estimate in the checkout summary.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-2 gap-2.5 border-t border-[#F0ECE5] pt-4 text-[11px] sm:grid-cols-3">
              <div className="min-w-0 rounded-xl bg-[#F7F5F2] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A29B91]">
                  Shipping
                </p>
                <p className="mt-1 truncate font-semibold text-[#171512]">
                  {Number(form.freeShippingThreshold) > 0
                    ? `Free over ${formatMoney(Number(form.freeShippingThreshold) || 0)}`
                    : "Always complimentary"}
                </p>
              </div>
              <div className="min-w-0 rounded-xl bg-[#F7F5F2] px-3 py-2.5">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A29B91]">
                  Tax estimate
                </p>
                <p className="mt-1 truncate font-semibold text-[#171512]">
                  {Number(form.taxRate) || 0}%
                </p>
              </div>
              <div className="col-span-2 min-w-0 rounded-xl bg-[#F7F5F2] px-3 py-2.5 sm:col-span-1">
                <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#A29B91]">
                  Persistence
                </p>
                <p className="mt-1 truncate font-semibold text-[#171512]">Local browser</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card className="min-w-0 p-4 sm:p-5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Operations
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Storefront status</h2>
            </div>

            <div className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-[#E6E1D8] bg-[#F7F5F2]/60 p-3.5">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#171512]">Maintenance mode</p>
                <p className="mt-1 text-[10px] leading-relaxed text-[#756F66]">
                  Pause the storefront while the archive is being refined.
                </p>
              </div>
              <ToggleSwitch
                checked={Boolean(form.maintenanceMode)}
                label="Toggle maintenance mode"
                onChange={() => handleMaintenanceToggle(!form.maintenanceMode)}
              />
            </div>

            <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[10px] leading-relaxed text-amber-800">
              <FiAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                When active, logged-out visitors and non-admin users see the Maintenance page. Test
                in an Incognito window or sign out to preview.
              </span>
            </p>

            <div className="mt-5 border-t border-[#F0ECE5] pt-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#171512]">Announcement bar</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-[#756F66]">
                    Highlight delivery offers and seasonal notes above the header.
                  </p>
                </div>
                <ToggleSwitch
                  checked={Boolean(form.announcementEnabled)}
                  label="Toggle announcement bar"
                  onChange={() => updateField("announcementEnabled", !form.announcementEnabled)}
                />
              </div>

              <div className="mt-4 min-w-0">
                <label htmlFor="settings-announcement" className={labelClass}>
                  Announcement text
                </label>
                <textarea
                  id="settings-announcement"
                  rows={3}
                  value={form.announcementText}
                  onChange={(event) => updateField("announcementText", event.target.value)}
                  placeholder="Complimentary express delivery on orders over $150."
                  className={textareaClass}
                />
              </div>

              <div className="mt-3">
                {form.announcementEnabled ? (
                  <div className="rounded-xl bg-[#171512] px-3 py-2.5 text-center text-[11px] leading-relaxed text-white">
                    {form.announcementText.trim() || "Your announcement will appear here."}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#D8D1C6] px-3 py-2.5 text-center text-[11px] text-[#756F66]">
                    Announcement bar is hidden.
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="min-w-0 p-4 sm:p-5">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Snapshot
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Current profile</h2>
            </div>
            <div className="mt-4 space-y-2.5 text-[11px]">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#756F66]">Store</span>
                <span className="min-w-0 break-words text-right font-medium text-[#171512]">
                  {settings.storeName || "—"}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#756F66]">Support</span>
                <span className="min-w-0 break-words text-right font-medium text-[#171512]">
                  {settings.supportEmail || "—"}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#756F66]">Free shipping</span>
                <span className="text-right font-medium text-[#171512]">
                  {formatMoney(Number(settings.freeShippingThreshold) || 0)}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#756F66]">Tax rate</span>
                <span className="text-right font-medium text-[#171512]">
                  {Number(settings.taxRate) || 0}%
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#756F66]">Announcement</span>
                <span className="text-right font-medium text-[#171512]">
                  {settings.announcementEnabled ? "Visible" : "Hidden"}
                </span>
              </div>
            </div>
            <p className="mt-4 border-t border-[#F0ECE5] pt-3 text-[10px] leading-relaxed text-[#A29B91]">
              Settings are persisted locally in this browser so changes survive a refresh.
            </p>
          </Card>
        </div>

        <div className="flex flex-col-reverse gap-2 xl:col-span-3 min-[420px]:flex-row min-[420px]:justify-end">
          <Button
            type="button"
            onClick={() => setResetOpen(true)}
            className={`${buttonStyles.secondary} w-full min-[420px]:w-auto`}
            btnText={
              <>
                <FiRotateCcw className="h-3.5 w-3.5" />
                Restore defaults
              </>
            }
          />
          <Button
            type="submit"
            className={`${buttonStyles.primary} w-full min-[420px]:w-auto`}
            btnText="Save changes"
          />
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        title="Restore default settings?"
        message="Store identity, checkout rules and storefront toggles will return to the UOMO house defaults."
        confirmLabel="Restore defaults"
        cancelLabel="Keep current"
        onConfirm={confirmReset}
        onClose={() => setResetOpen(false)}
      />
    </div>
  );
};

export default StoreSettings;
