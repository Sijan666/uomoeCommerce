import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";

const Error = () => {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-[65vh] min-w-0 items-center bg-[#F7F5F2] py-14 text-[#171512] sm:py-20">
      <Container>
        <section className="mx-auto max-w-3xl border-y border-[#E6E1D8] py-10 text-center sm:py-14">
          <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#C32929]">404 • Archive piece not found</p>
          <h1 className="mt-3 text-6xl font-medium tracking-[-0.06em] sm:text-8xl">Not here.</h1>
          <p className="mx-auto mt-4 max-w-md text-xs leading-relaxed text-[#756F66] sm:text-sm">The page you are looking for has moved beyond this collection. Return to the house or explore the current archive.</p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button btnText="Return home" onClick={() => navigate("/")} className="rounded-full bg-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]" />
            <Button btnText="Explore catalog" onClick={() => navigate("/shop")} className="rounded-full border border-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171512] transition-colors hover:bg-white" />
          </div>
        </section>
      </Container>
    </main>
  );
};

export default Error;
