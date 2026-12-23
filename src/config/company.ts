/**
 * The one place for company details. The Settings screen starts from these,
 * and changes made there are kept in that browser only. To change them for
 * everyone, edit this file. Leave a field empty ("") if it isn't confirmed:
 * the copy falls back to the office line and never guesses.
 */
export interface Agent {
  id: string;
  name: string;
  title: string;
  phone: string;
  email: string;
}

export const company = {
  name: "Hamilton & Co.",
  /** The square H & Co. mark, used on navy as on the printed flyers. */
  mark: { src: "/hamilton-mark.png", width: 405, height: 404 },
  website: "www.hamiltoncre.com",
  officePhone: "251.375.6677",
};

export const agents: Agent[] = [
  {
    id: "lewis-golden",
    name: "Lewis H. Golden",
    title: "Broker",
    phone: "251.581.3733",
    email: "lewis@hamiltoncre.com",
  },
  {
    // Phone and email aren't on the website. Add them here once confirmed.
    id: "barbara-evatt",
    name: "Barbara Evatt",
    title: "Agent",
    phone: "",
    email: "",
  },
];

/** House style, sent to the writer with every request. */
export const writingRules: string[] = [
  "Write sizes the way Hamilton does, with +/- before approximate figures.",
  "Lead with location and use, then size, then terms.",
  "Plain, specific sentences. No exclamation marks and no hype words.",
];
