import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import { useShop } from "../../context/ShopContext";

const privileges = [
  "01. Priority seasonal access",
  "02. Saved bag & multi-device sync",
  "03. Instant order concierge & tracking",
];

const Register = () => {
  const { register } = useShop();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = String(values.get("password") || "");
    const confirmation = String(values.get("confirmPassword") || "");
    if (password !== confirmation) {
      setError("Your passwords do not match. Please try again.");
      return;
    }
    const account = register({
      name: String(values.get("name") || "").trim(),
      email: String(values.get("email") || "").trim().toLowerCase(),
      phone: String(values.get("phone") || "").trim(),
      password,
    });
    if (!account) {
      setError("An account with this email already exists.");
      return;
    }
    navigate("/profile", { replace: true });
  };

  return (
    <main className="min-h-[82vh] min-w-0 overflow-x-clip bg-[#F8F9FA] py-8 sm:py-12">
      <Container>
        <div className="grid min-w-0 grid-cols-1 gap-4 lg:min-h-[72vh] lg:grid-cols-12">
          <aside className="hidden flex-col justify-between rounded-2xl bg-[#171512] p-10 text-white lg:col-span-5 lg:flex">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">UOMO Private Client</p>
              <h1 className="mt-5 text-3xl font-medium leading-tight tracking-tight">A more personal archive.</h1>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#B8B3AA]">Create your account for a considered edit of saved pieces, order details, and client services.</p>
            </div>
            <div className="space-y-4 border-t border-white/15 pt-5">
              {privileges.map((privilege) => <p key={privilege} className="text-[10px] font-medium uppercase tracking-[0.13em] text-[#E5E0D8]">{privilege}</p>)}
            </div>
          </aside>

          <section className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8 lg:col-span-7 lg:p-10">
            <div className="inline-flex max-w-full rounded-full border border-[#E6E1D8] bg-[#F7F5F2] p-1">
              <Link to="/login" className="cursor-pointer rounded-full px-4 py-2 text-[9px] font-medium uppercase tracking-[0.14em] text-[#57524B] transition-colors hover:text-[#171512] sm:px-5 sm:text-[10px]">Sign in</Link>
              <Link to="/register" aria-current="page" className="cursor-pointer rounded-full bg-[#171512] px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-white sm:px-5 sm:text-[10px]">Create account</Link>
            </div>

            <div className="mt-7">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Become a private client</p>
              <h2 className="mt-1.5 text-2xl font-medium tracking-tight sm:text-3xl">Create your account</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#756F66]">A personal place for your saved archive and future orders.</p>
            </div>

            {error && <p role="alert" className="mt-5 border border-[#E8C9C9] bg-[#FFF8F7] px-3.5 py-3 text-xs leading-relaxed text-[#9F1D2B]">{error}</p>}

            <form onSubmit={submit} className="mt-6 space-y-4">
              <label className="block text-[10px] font-medium uppercase tracking-[0.14em] text-[#57524B]">
                Full name
                <input type="text" name="name" required autoComplete="name" className="mt-1.5 w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3.5 text-xs normal-case outline-none transition-colors focus:border-[#171512]" />
              </label>
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block min-w-0 text-[10px] font-medium uppercase tracking-[0.14em] text-[#57524B]">
                  Email address
                  <input type="email" name="email" required autoComplete="email" className="mt-1.5 w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3.5 text-xs normal-case outline-none transition-colors focus:border-[#171512]" />
                </label>
                <label className="block min-w-0 text-[10px] font-medium uppercase tracking-[0.14em] text-[#57524B]">
                  Phone <span className="font-normal normal-case tracking-normal text-[#9A948B]">(optional)</span>
                  <input type="tel" name="phone" autoComplete="tel" className="mt-1.5 w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3.5 text-xs normal-case outline-none transition-colors focus:border-[#171512]" />
                </label>
              </div>
              <label className="block text-[10px] font-medium uppercase tracking-[0.14em] text-[#57524B]">
                Password
                <span className="mt-1.5 flex min-w-0 items-center border border-[#DCD7CF] pr-2 focus-within:border-[#171512]">
                  <input type={showPassword ? "text" : "password"} name="password" required minLength={8} autoComplete="new-password" className="w-full min-w-0 bg-transparent px-3.5 py-3.5 text-xs normal-case outline-none" />
                  <Button btnText={showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />} aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="shrink-0 p-2 text-[#756F66]" />
                </span>
              </label>
              <label className="block text-[10px] font-medium uppercase tracking-[0.14em] text-[#57524B]">
                Confirm password
                <span className="mt-1.5 flex min-w-0 items-center border border-[#DCD7CF] pr-2 focus-within:border-[#171512]">
                  <input type={showConfirmation ? "text" : "password"} name="confirmPassword" required minLength={8} autoComplete="new-password" className="w-full min-w-0 bg-transparent px-3.5 py-3.5 text-xs normal-case outline-none" />
                  <Button btnText={showConfirmation ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />} aria-label={showConfirmation ? "Hide confirmation password" : "Show confirmation password"} onClick={() => setShowConfirmation((visible) => !visible)} className="shrink-0 p-2 text-[#756F66]" />
                </span>
              </label>
              <p className="text-[11px] leading-relaxed text-[#8A8A8A]">Your account details are stored in this browser and used to support your UOMO client experience.</p>
              <Button type="submit" btnText={<><FiLock aria-hidden="true" /> Create private account</>} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171512] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors duration-200 hover:bg-[#C32929]" />
            </form>
            <p className="mt-5 text-center text-xs text-[#756F66]">Already a client? <Link to="/login" className="cursor-pointer font-medium text-[#171512] underline underline-offset-4">Sign in</Link></p>
          </section>
        </div>
      </Container>
    </main>
  );
};

export default Register;
