// Gazetted holidays for central government offices in Delhi, 2027, plus Ganesh Chaturthi.
// Source: https://hrtailor.com/holiday-list-2027-private-companies-india/
// Eid and some other dates can move with the sighting of the Moon.
const INDIA = {
  2027: [
    ["01-26", "Republic Day"], ["03-10", "Id-ul-Fitr"], ["03-23", "Holi"], ["03-26", "Good Friday"],
    ["04-15", "Ram Navami"], ["04-19", "Mahavir Jayanti"], ["05-17", "Id-ul-Zuha (Bakrid)"],
    ["05-20", "Buddha Purnima"], ["06-16", "Muharram"], ["08-15", "Independence Day"],
    ["08-15", "Milad-un-Nabi"], ["08-25", "Janmashtami"], ["09-04", "Ganesh Chaturthi"],
    ["10-02", "Gandhi Jayanti"], ["10-09", "Dussehra"], ["10-29", "Diwali"],
    ["11-14", "Guru Nanak Jayanti"], ["12-25", "Christmas Day"],
  ],
};

// The holiday library is large, so it is only downloaded when needed
export async function getHolidays(country, year) {
  const { default: Holidays } = await import("date-holidays");
  const list = new Holidays(country, { languages: "en" })
    .getHolidays(year)
    .filter((h) => h.type === "public")
    .map((h) => ({ date: h.date.slice(0, 10), name: h.name }));

  const festivals = country === "IN" ? (INDIA[year] ?? []) : [];
  const extra = festivals.map(([day, name]) => ({ date: `${year}-${day}`, name }));
  const taken = new Set(extra.map((h) => h.date));

  return [...extra, ...list.filter((h) => !taken.has(h.date))].sort((a, b) => a.date.localeCompare(b.date));
}

export async function getCountries() {
  const { default: Holidays } = await import("date-holidays");
  return Object.entries(new Holidays().getCountries("en")).sort((a, b) => a[1].localeCompare(b[1]));
}
