import React, { useMemo, useState } from "react";
import { FiArrowUpRight, FiMapPin, FiSearch, FiX } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import locatorMap from "../../assets/locator.png";

const locations = [
  { city: "London", region: "LONDON", name: "Mayfair Atelier", address: "18 Mount Street, Mayfair, London W1K 2RF", hours: "Mon–Sat, 10:00–19:00", email: "london@uomo-archive.com", flagship: true, coordinates: "51.5108, -0.1472" },
  { city: "Milan", region: "MILAN", name: "Brera Flagship", address: "Via della Moscova 18, 20121 Milano", hours: "Mon–Sat, 10:00–19:30", email: "milan@uomo-archive.com", flagship: true, coordinates: "45.4778, 9.1885" },
  { city: "New York", region: "NEW YORK", name: "SoHo Salon", address: "112 Greene Street, New York, NY 10012", hours: "Mon–Sat, 10:00–18:00", email: "newyork@uomo-archive.com", flagship: false, coordinates: "40.7241, -73.9992" },
  { city: "Tokyo", region: "TOKYO", name: "Aoyama House", address: "5-4-30 Minami-Aoyama, Minato City, Tokyo", hours: "Daily, 11:00–20:00", email: "tokyo@uomo-archive.com", flagship: false, coordinates: "35.6626, 139.7123" },
  { city: "Paris", region: "PARIS", name: "Saint-Honoré Atelier", address: "238 Rue Saint-Honoré, 75001 Paris", hours: "Mon–Sat, 10:00–19:00", email: "paris@uomo-archive.com", flagship: true, coordinates: "48.8661, 2.3260" },
];

const filters = ["ALL LOCATIONS", "LONDON", "MILAN", "NEW YORK", "TOKYO", "PARIS"];

const Locator = () => {
  const [activeRegion, setActiveRegion] = useState(filters[0]);
  const [search, setSearch] = useState("");
  const [selectedLocation, setSelectedLocation] = useState(locations[0]);
  const [appointmentLocation, setAppointmentLocation] = useState(null);
  const [appointmentMessage, setAppointmentMessage] = useState("");
  const filteredLocations = useMemo(() => locations.filter((location) => {
    const matchesRegion = activeRegion === filters[0] || location.region === activeRegion;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${location.city} ${location.name} ${location.address}`.toLowerCase().includes(query);
    return matchesRegion && matchesSearch;
  }), [activeRegion, search]);

  const submitAppointment = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const booking = {
      id: `UOMO-VISIT-${Date.now().toString(36).toUpperCase()}`,
      location: appointmentLocation.name,
      city: appointmentLocation.city,
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      date: String(data.get("date") || ""),
      createdAt: new Date().toISOString(),
    };
    try {
      const saved = JSON.parse(localStorage.getItem("uomo_appointments") || "[]");
      localStorage.setItem("uomo_appointments", JSON.stringify([booking, ...(Array.isArray(saved) ? saved : [])]));
      setAppointmentMessage(`Request ${booking.id} received. The ${booking.city} atelier will be in touch.`);
      event.currentTarget.reset();
    } catch {
      setAppointmentMessage("We could not save your request. Please try again.");
    }
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-9 sm:py-14">
        <Container>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">UOMO around the world</p>
          <h1 className="mt-1.5 text-3xl font-medium tracking-tight sm:text-4xl">Our boutiques</h1>
          <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#57524B] sm:text-sm">Visit the house for a considered fitting, personal styling, or a closer look at the archive.</p>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <div className="flex w-full max-w-full gap-2 overflow-x-auto pb-2">
          {filters.map((filter) => (
            <Button key={filter} btnText={filter} aria-pressed={activeRegion === filter} onClick={() => setActiveRegion(filter)} className={`shrink-0 rounded-full border px-3.5 py-2 text-[9px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 ${activeRegion === filter ? "border-[#171512] bg-[#171512] text-white" : "border-[#E4DFD7] text-[#57524B] hover:border-[#171512]"}`} />
          ))}
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-7">
          <section className="min-w-0 lg:col-span-7">
            <label className="flex min-w-0 items-center gap-2 border-b border-[#DCD7CF] pb-2 focus-within:border-[#171512]">
              <FiSearch aria-hidden="true" className="shrink-0 text-[#756F66]" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search city, atelier, or address" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#9A948B]" />
            </label>

            {filteredLocations.length ? (
              <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredLocations.map((location) => (
                  <article key={location.name} className={`min-w-0 border bg-white p-4 sm:p-5 ${selectedLocation.name === location.name ? "border-[#171512]" : "border-[#E6E1D8]"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#C32929]">{location.city}</p>
                        <h2 className="mt-1 truncate text-sm font-medium">{location.name}</h2>
                      </div>
                      {location.flagship && <span className="shrink-0 border border-[#E6E1D8] px-2 py-1 text-[8px] font-medium uppercase tracking-[0.12em]">Flagship</span>}
                    </div>
                    <p className="mt-3 flex gap-2 text-xs leading-relaxed text-[#57524B]"><FiMapPin aria-hidden="true" className="mt-0.5 shrink-0" />{location.address}</p>
                    <p className="mt-2 text-[11px] text-[#756F66]">{location.hours}</p>
                    <a href={`mailto:${location.email}`} className="mt-1 block break-all text-[11px] text-[#756F66] hover:text-[#171512]">{location.email}</a>
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#E8E4DD] pt-3">
                      <Button btnText="View on map" onClick={() => setSelectedLocation(location)} className="text-[9px] font-semibold uppercase tracking-[0.13em] underline underline-offset-4 hover:text-[#C32929]" />
                      <Button btnText="Book an appointment" onClick={() => { setAppointmentLocation(location); setAppointmentMessage(""); }} className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#756F66] hover:text-[#C32929]" />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-6 border border-[#E6E1D8] bg-[#FAF8F5] p-6 text-xs text-[#756F66]">No boutiques match this search.</p>
            )}
          </section>

          <aside className="min-w-0 lg:col-span-5">
            <div className="relative min-h-[300px] overflow-hidden border border-[#E6E1D8] bg-[#EFECE6] sm:min-h-[380px]">
              <Image imgSrc={locatorMap} imgAlt="Map preview for UOMO boutiques" className="absolute inset-0 h-full w-full object-cover opacity-60" style={{ width: "100%" }} />
              <div className="absolute left-3 top-3 flex items-center gap-2 border border-[#E6E1D8] bg-white/95 px-3 py-2 text-[9px] font-medium uppercase tracking-[0.14em]">
                <FiMapPin aria-hidden="true" className="text-[#C32929]" /> {selectedLocation.city} · {selectedLocation.name}
              </div>
              <div className="absolute bottom-3 left-3 right-3 border border-[#E6E1D8] bg-white p-4 sm:p-5">
                <p className="text-[9px] font-medium uppercase tracking-[0.16em] text-[#C32929]">Selected destination</p>
                <h2 className="mt-1 text-sm font-medium">{selectedLocation.name}</h2>
                <p className="mt-1 text-xs leading-relaxed text-[#756F66]">{selectedLocation.address}</p>
                <a href={`https://maps.google.com/?q=${encodeURIComponent(selectedLocation.coordinates)}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 border-b border-[#171512] pb-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] hover:border-[#C32929] hover:text-[#C32929]">Open directions <FiArrowUpRight /></a>
              </div>
            </div>
          </aside>
        </div>
      </Container>

      {appointmentLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171512]/50 p-4" role="presentation" onClick={() => setAppointmentLocation(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="appointment-title" onClick={(event) => event.stopPropagation()} className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 sm:p-7">
            <Button btnText={<FiX aria-hidden="true" />} aria-label="Close appointment form" onClick={() => setAppointmentLocation(null)} className="absolute right-4 top-4 p-2 text-[#756F66]" />
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#C32929]">Private client service</p>
            <h2 id="appointment-title" className="mt-2 pr-8 text-xl font-medium">Visit {appointmentLocation.name}</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#756F66]">Request a personal appointment at our {appointmentLocation.city} boutique.</p>
            {appointmentMessage ? (
              <p role="status" className="mt-5 border border-[#E6E1D8] bg-[#FAF8F5] p-4 text-xs leading-relaxed">{appointmentMessage}</p>
            ) : (
              <form onSubmit={submitAppointment} className="mt-5 space-y-3">
                <input name="name" required placeholder="Your name" className="w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3 text-xs outline-none focus:border-[#171512]" />
                <input name="email" required type="email" placeholder="Email address" className="w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3 text-xs outline-none focus:border-[#171512]" />
                <label className="block text-[9px] uppercase tracking-[0.13em] text-[#756F66]">Preferred date<input name="date" required type="date" className="mt-1.5 w-full min-w-0 border border-[#DCD7CF] px-3.5 py-3 text-xs normal-case outline-none focus:border-[#171512]" /></label>
                <Button type="submit" btnText="Request appointment" className="w-full rounded-full bg-[#171512] py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#C32929]" />
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
};

export default Locator;
