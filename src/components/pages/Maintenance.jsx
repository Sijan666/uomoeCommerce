import { FiArrowRight, FiLogOut } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import logo from "/logo.png";
import { useShop } from "../../context/ShopContext";

const Maintenance = () => {
  const navigate = useNavigate();
  const { user, logout } = useShop();

  const handleSignOut = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <main className="flex min-h-screen min-w-0 items-center bg-[#F7F5F2] py-10 font-sans text-[#171512] sm:py-16">
      <Container>
        <section className="mx-auto max-w-3xl border-y border-[#E6E1D8] py-10 text-center sm:py-14">
          <div className="mx-auto flex h-20 w-32 items-center justify-center rounded-2xl border border-[#E6E1D8] bg-white px-4">
            <Image
              imgSrc={logo}
              imgAlt="UOMO"
              className="h-auto w-full object-contain"
              style={{ width: "auto" }}
            />
          </div>
          <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#C32929]">
            UOMO Archive
          </p>
          <h1 className="mt-3 text-4xl font-medium tracking-[-0.05em] sm:text-6xl">
            We&apos;ll be back soon.
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed text-[#756F66] sm:text-sm">
            The archive is undergoing a brief period of refinement. Please return shortly to
            continue exploring the collection.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 min-[420px]:flex-row">
            {user ? (
              <Button
                type="button"
                btnText={
                  <>
                    <FiLogOut aria-hidden="true" /> Sign out
                  </>
                }
                onClick={handleSignOut}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171512] transition-colors hover:bg-white"
              />
            ) : (
              <Button
                type="button"
                btnText={
                  <>
                    Client sign in <FiArrowRight aria-hidden="true" />
                  </>
                }
                onClick={() => navigate("/login")}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]"
              />
            )}
          </div>
          {user?.email ? (
            <p className="mt-4 break-words text-[10px] leading-relaxed text-[#756F66]">
              Signed in as {user.email}. Administrator access is required while maintenance mode is
              active.
            </p>
          ) : null}
        </section>
      </Container>
    </main>
  );
};

export default Maintenance;
