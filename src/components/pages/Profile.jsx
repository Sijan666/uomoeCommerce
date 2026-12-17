import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FiArrowRight, FiCheck, FiHeart, FiLogOut, FiPackage, FiShoppingBag } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import { useShop } from "../../context/ShopContext";

const fieldClass = "mt-1.5 w-full min-w-0 border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case text-[#171512] outline-none transition-colors focus:border-[#171512]";

const Profile = () => {
  const navigate = useNavigate();
  const {
    user,
    logout,
    cartCount,
    wishlist,
    orders,
    updateProfile,
    updatePassword,
  } = useShop();
  const [personal, setPersonal] = useState({ name: "", email: "", phone: "" });
  const [address, setAddress] = useState({ street: "", city: "", postalCode: "", country: "" });
  const [profileMessage, setProfileMessage] = useState("");
  const [addressMessage, setAddressMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    setPersonal({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
    setAddress({
      street: user?.address || "",
      city: user?.city || "",
      postalCode: user?.postalCode || "",
      country: user?.country || "",
    });
  }, [user]);

  if (!user) return <Navigate to="/login" replace state={{ from: "/profile" }} />;

  const initials = String(user.name || user.email || "U")
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

  const handlePersonalSave = (event) => {
    event.preventDefault();
    const saved = updateProfile({
      name: personal.name.trim(),
      email: personal.email.trim().toLowerCase(),
      phone: personal.phone.trim(),
    });
    setProfileMessage(saved ? "Profile updated ✓" : "That email address is already associated with another account.");
  };

  const handleAddressSave = (event) => {
    event.preventDefault();
    const saved = updateProfile({
      address: address.street.trim(),
      city: address.city.trim(),
      postalCode: address.postalCode.trim(),
      country: address.country.trim(),
    });
    setAddressMessage(
      saved
        ? "Delivery address saved ✓"
        : "We could not save your delivery address. Please try again.",
    );
  };

  const handlePasswordSave = (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const currentPassword = String(values.get("currentPassword") || "");
    const newPassword = String(values.get("newPassword") || "");
    const confirmation = String(values.get("confirmPassword") || "");
    setPasswordMessage("");
    setPasswordError("");
    if (newPassword.length < 8) {
      setPasswordError("Choose a new password with at least 8 characters.");
      return;
    }
    if (newPassword !== confirmation) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    if (!updatePassword(currentPassword, newPassword)) {
      setPasswordError("The current password could not be verified.");
      return;
    }
    event.currentTarget.reset();
    setPasswordMessage("Password updated ✓");
  };

  const signOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-7 sm:py-10">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#171512] text-base font-medium tracking-[0.08em] text-white">{initials}</div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C32929]">Private client member</p>
                <h1 className="mt-1 truncate text-xl font-medium sm:text-2xl">{user.name || "UOMO Client"}</h1>
                <p className="mt-0.5 break-all text-xs text-[#756F66]">{user.email}</p>
              </div>
            </div>
            <Button btnText={<><FiLogOut aria-hidden="true" /> Sign out</>} onClick={signOut} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DCD7CF] bg-white px-4 py-2 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors hover:border-[#171512]" />
          </div>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 items-start gap-6 py-8 sm:py-12 lg:grid-cols-12 lg:gap-8">
        <aside className="space-y-4 lg:col-span-4">
          <section className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em]">Your account at a glance</p>
            <div className="mt-4 divide-y divide-[#E6E1D8]">
              {[
                ["Saved pieces", wishlist.length, <FiHeart aria-hidden="true" />],
                ["Bag items", cartCount, <FiShoppingBag aria-hidden="true" />],
                ["Placed orders", orders.length, <FiPackage aria-hidden="true" />],
              ].map(([label, value, icon]) => (
                <div key={label} className="flex items-center justify-between py-3 text-xs">
                  <span className="flex items-center gap-2 text-[#756F66]">{icon}{label}</span>
                  <span className="font-semibold tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          </section>
          <nav aria-label="Account shortcuts" className="rounded-2xl border border-[#E6E1D8] bg-white p-2">
            {[
              ["Saved archive", "/wishlist"],
              ["Shopping bag", "/cart"],
              ["Track an order", "/tracking"],
            ].map(([label, to]) => (
              <Link key={to} to={to} className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-3 text-xs transition-colors hover:bg-[#F7F5F2]">
                {label}<FiArrowRight aria-hidden="true" className="shrink-0 text-[#756F66]" />
              </Link>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-5 lg:col-span-8">
          <section className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C32929]">Client record</p><h2 className="mt-1 text-base font-medium">Personal details</h2></div>
              {profileMessage && <p role="status" className={`rounded-full px-3 py-1.5 text-[10px] ${profileMessage.includes("✓") ? "bg-[#F7F5F2] text-[#171512]" : "bg-[#FFF8F7] text-[#9F1D2B]"}`}>{profileMessage}</p>}
            </div>
            <form onSubmit={handlePersonalSave} className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">Full name<input required value={personal.name} onChange={(event) => setPersonal({ ...personal, name: event.target.value })} className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">Email address<input required type="email" value={personal.email} onChange={(event) => setPersonal({ ...personal, email: event.target.value })} className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">Phone number<input type="tel" value={personal.phone} onChange={(event) => setPersonal({ ...personal, phone: event.target.value })} className={`${fieldClass} block`} /></label>
              <div className="sm:col-span-2"><Button type="submit" btnText="Save personal details" className="rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#C32929]" /></div>
            </form>
          </section>

          <section className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C32929]">Delivery preference</p><h2 className="mt-1 text-base font-medium">Default delivery address</h2></div>
              {addressMessage && <p role="status" className="rounded-full bg-[#F7F5F2] px-3 py-1.5 text-[10px]">{addressMessage}</p>}
            </div>
            <form onSubmit={handleAddressSave} className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">Street address<input required value={address.street} onChange={(event) => setAddress({ ...address, street: event.target.value })} className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">City<input required value={address.city} onChange={(event) => setAddress({ ...address, city: event.target.value })} className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">Postal code<input required value={address.postalCode} onChange={(event) => setAddress({ ...address, postalCode: event.target.value })} className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">Country<input required value={address.country} onChange={(event) => setAddress({ ...address, country: event.target.value })} className={`${fieldClass} block`} /></label>
              <div className="sm:col-span-2"><Button type="submit" btnText="Save delivery address" className="rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#C32929]" /></div>
            </form>
          </section>

          <section className="rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
            <div><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#C32929]">Account security</p><h2 className="mt-1 text-base font-medium">Update password</h2></div>
            {passwordMessage && <p role="status" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F7F5F2] px-3 py-1.5 text-[10px]"><FiCheck aria-hidden="true" />{passwordMessage}</p>}
            {passwordError && <p role="alert" className="mt-3 text-xs text-[#9F1D2B]">{passwordError}</p>}
            <form onSubmit={handlePasswordSave} className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">Current password<input name="currentPassword" required type="password" autoComplete="current-password" className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">New password<input name="newPassword" required minLength={8} type="password" autoComplete="new-password" className={`${fieldClass} block`} /></label>
              <label className="min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66]">Confirm new password<input name="confirmPassword" required minLength={8} type="password" autoComplete="new-password" className={`${fieldClass} block`} /></label>
              <div className="sm:col-span-2"><Button type="submit" btnText="Update password" className="rounded-full border border-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#171512] transition-colors hover:bg-[#171512] hover:text-white" /></div>
            </form>
          </section>
        </div>
      </Container>
    </main>
  );
};

export default Profile;
