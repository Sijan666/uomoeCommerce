import { useEffect, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { FiAlertTriangle, FiX } from "react-icons/fi";
import Button from "../Button";
import Image from "../Image";

export const inputClass =
  "h-10 w-full min-w-0 rounded-xl border border-[#E6E1D8] bg-white px-3 text-sm text-[#171512] outline-none transition-colors placeholder:text-[#A29B91] focus:border-[#171512]";

export const selectClass = `${inputClass} cursor-pointer appearance-none pr-8`;

export const textareaClass =
  "w-full min-w-0 rounded-xl border border-[#E6E1D8] bg-white px-3 py-2.5 text-sm leading-relaxed text-[#171512] outline-none transition-colors placeholder:text-[#A29B91] focus:border-[#171512] resize-y";

export const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]";

export const buttonStyles = {
  primary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#171512] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#C32929] disabled:cursor-not-allowed disabled:opacity-50",
  secondary:
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E6E1D8] bg-white px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#171512] transition-colors hover:border-[#171512]",
  crimson:
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C32929] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#a92020] disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-xs font-medium text-[#5F5A52] transition-colors hover:bg-[#F7F5F2] hover:text-[#171512]",
  icon:
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6E1D8] bg-white text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]",
  iconDark:
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#171512] text-white transition-colors hover:bg-[#C32929]",
  danger:
    "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C32929] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#a92020] disabled:cursor-not-allowed disabled:opacity-50",
};

export const Card = ({ children, className = "" }) => (
  <div className={`min-w-0 rounded-2xl border border-[#E6E1D8] bg-white ${className}`}>{children}</div>
);

export const toneStyles = {
  neutral: "border-[#E6E1D8] bg-[#F7F5F2] text-[#5F5A52]",
  brand: "border-[#C32929]/20 bg-[#C32929]/10 text-[#C32929]",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
  warning: "border-amber-200 bg-amber-50 text-amber-700",
  danger: "border-red-200 bg-red-50 text-red-700",
  info: "border-sky-200 bg-sky-50 text-sky-700",
  dark: "border-[#171512] bg-[#171512] text-white",
};

export const Badge = ({ children, tone = "neutral", className = "" }) => (
  <span
    className={`inline-flex max-w-full items-center gap-1 truncate rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${toneStyles[tone] || toneStyles.neutral} ${className}`}
  >
    {children}
  </span>
);

export const AnimatedNumber = ({ value, prefix = "", suffix = "", decimals = 0, className = "" }) => {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => `${prefix}0${suffix}`);
  const format = (amount) =>
    `${prefix}${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(format(Number(value) || 0));
      return undefined;
    }
    const controls = animate(0, Number(value) || 0, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(format(latest)),
    });
    return () => controls.stop();
  }, [value, decimals, prefix, suffix, shouldReduceMotion]);

  return <span className={className}>{display}</span>;
};

export const PageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C32929]">{eyebrow}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#171512] sm:text-[28px]">
        {title}
      </h1>
      {description ? (
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#756F66]">{description}</p>
      ) : null}
    </div>
    {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
  </div>
);

export const ProductThumb = ({ src, fallbackSrc, alt = "Product", className = "" }) => (
  <div
    className={`shrink-0 overflow-hidden rounded-xl border border-[#E6E1D8] bg-[#F7F5F2] ${className}`}
  >
    <Image imgSrc={src} fallbackSrc={fallbackSrc} alt={alt} className="h-full w-full object-cover" />
  </div>
);

export const Drawer = ({ open, onClose, title, subtitle, children, widthClass = "sm:max-w-lg" }) => {
  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[150] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <Button
              type="button"
              aria-label="Close panel"
              tabIndex={-1}
              onClick={onClose}
              className="h-full w-full bg-[#171512]/45 backdrop-blur-[2px]"
            />
          </motion.div>
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 flex h-full w-full max-w-full flex-col border-l border-[#E6E1D8] bg-white shadow-2xl ${widthClass}`}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-[#E6E1D8] px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <h2 className="truncate text-base font-semibold text-[#171512] sm:text-lg">{title}</h2>
                {subtitle ? (
                  <p className="mt-0.5 truncate text-xs text-[#756F66] sm:text-sm">{subtitle}</p>
                ) : null}
              </div>
              <Button
                type="button"
                aria-label="Close panel"
                onClick={onClose}
                className={buttonStyles.icon}
                btnText={<FiX className="h-4 w-4" />}
              />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
              {children}
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
};

export const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0"
          >
            <Button
              type="button"
              aria-label="Close confirmation"
              tabIndex={-1}
              onClick={onClose}
              className="h-full w-full bg-[#171512]/50 backdrop-blur-[2px]"
            />
          </motion.div>
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative z-10 w-full max-w-sm rounded-2xl border border-[#E6E1D8] bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C32929]/10 text-[#C32929]">
              <FiAlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[#171512]">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#756F66]">{message}</p>
            <div className="mt-5 flex flex-col-reverse gap-2 min-[380px]:flex-row min-[380px]:justify-end">
              <Button
                type="button"
                onClick={onClose}
                className={`${buttonStyles.secondary} w-full min-[380px]:w-auto`}
                btnText={cancelLabel}
              />
              <Button
                type="button"
                onClick={onConfirm}
                className={`${buttonStyles.danger} w-full min-[380px]:w-auto`}
                btnText={confirmLabel}
              />
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex min-w-0 flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8D1C6] bg-[#F7F5F2]/60 px-4 py-10 text-center">
    {Icon ? (
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E6E1D8] bg-white text-[#756F66]">
        <Icon className="h-5 w-5" />
      </div>
    ) : null}
    <h3 className="mt-3 text-sm font-semibold text-[#171512]">{title}</h3>
    {description ? <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#756F66]">{description}</p> : null}
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
);
