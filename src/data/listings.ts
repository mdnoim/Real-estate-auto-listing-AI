import type { Listing, ListingFacts, Photo } from "@/lib/types";

/**
 * Current Hamilton & Co. listings, taken from hamiltoncre.com and the
 * marketing flyers linked there. Anything the site doesn't state is blank.
 */
const blank: ListingFacts = {
  type: "office",
  deal: "sale",
  address: "",
  buildingSf: "",
  acres: "",
  approximate: true,
  price: "",
  rate: "",
  rateUnit: "sf-year",
  leaseTerm: "",
  zoning: "",
  parking: "",
  yearBuilt: "",
  highlights: "",
  agentId: "lewis-golden",
};

const photos = (prefix: string, names: string[]): Photo[] =>
  names.map((name, i) => ({
    id: `${prefix}-${i + 1}`,
    src: `/listings/${prefix}-${i + 1}.jpg`,
    name,
  }));

function sample(
  id: string,
  facts: Partial<ListingFacts>,
  pictures: Photo[],
): Listing {
  return {
    id,
    facts: { ...blank, ...facts },
    photos: pictures,
    features: [],
    checkedPhotoIds: [],
    content: {},
    updatedAt: 0,
  };
}

export const sampleListings: Listing[] = [
  sample(
    "210-dauphin-street",
    {
      type: "retail",
      deal: "lease",
      address: "210 Dauphin Street, Mobile, AL 36602",
      buildingSf: "6500",
      rate: "15",
      leaseTerm: "NNN",
      zoning: "DDD T-5.1, Mixed Use Medium Intensity 2",
      highlights: [
        "Can be demised",
        "Build-to-suit opportunity",
        "Direct Dauphin Street frontage",
        "Located in the Entertainment District",
        "Parking / side lot available",
        "T/I available",
      ].join("\n"),
    },
    photos("dauphin", ["Street front", "Upper level", "Main floor"]),
  ),
  sample(
    "6151-airport-boulevard",
    {
      type: "retail",
      deal: "both",
      address: "6151 Airport Boulevard, Mobile, AL 36608",
      buildingSf: "3220",
      acres: "0.44",
      price: "950000",
      rate: "22",
      leaseTerm: "NNN",
      zoning: "B-2, Neighborhood Business",
      highlights: [
        "Renovated",
        "Multi-lane drive-thru",
        "2025 AADT 41,002",
      ].join("\n"),
    },
    photos("airport", ["Front", "Drive-thru side"]),
  ),
  sample(
    "3250-hillcrest-road",
    {
      type: "office",
      deal: "sale",
      address: "3250 Hillcrest Road, Mobile, AL",
      buildingSf: "3594",
      // The website says $625,000 and the flyer says $725,000.
      // Blank until Hamilton confirms which is right.
      price: "",
      zoning: "B-2, Neighborhood Business",
      parking: "14 spaces",
      highlights: [
        "Veterinary clinic",
        "+/- 36,900 SF lot",
        "+/- 2,640 SF main level and +/- 954 SF lower level",
        "Currently operated as a veterinary and boarding facility",
        "Excess land",
        "Between Cottage Hill Road and Nevius Road",
        "2024 traffic count 21,658",
        "Equipment to remain",
      ].join("\n"),
    },
    photos("hillcrest", ["Entrance", "Building from the drive"]),
  ),
  sample(
    "6255-rangeline-road",
    {
      type: "industrial",
      deal: "sale",
      address: "6255 Rangeline Road, Theodore, AL 36582",
      buildingSf: "5900",
      acres: "4.5",
      price: "725000",
      zoning: "B-5, Office Distribution",
      highlights: [
        "+/- 3,500 SF main building",
        "+/- 2,400 SF secondary warehouse",
        "+/- 0.98 acres of the site is wet",
      ].join("\n"),
    },
    photos("rangeline", ["Main building", "Front and side"]),
  ),
  sample(
    "schillinger-road-lot",
    {
      type: "land",
      deal: "sale",
      address: "Schillinger Road S, Mobile, AL 36608",
      acres: "1.46",
      price: "599000",
      zoning: "B-3, Community Business",
      highlights: [
        "Development lot, +/- 63,345 SF",
        "+/- 205' of frontage on Schillinger Road",
        "+/- 310' depth",
        "2025 AADT 30,376",
        "Just north of Airport Blvd (2025 AADT 26,744)",
        "Possible build-to-suit",
        "Income-producing billboard",
      ].join("\n"),
    },
    photos("schillinger", ["From Schillinger Road"]),
  ),
  sample(
    "st-emanuel-place",
    {
      type: "multifamily",
      deal: "lease",
      address: "7 St Emanuel Street, Mobile, AL",
      parking: "Private, secured garage space within the building for each unit",
      rateUnit: "month",
      highlights: [
        "St Emanuel Place, an 11-unit loft apartment building",
        "Directly on Bienville Square in historic downtown Mobile",
        "Exposed brick walls and wooden beams",
        "Modern appliances",
        "Washer/dryer hookups",
        "Garage storage unit",
      ].join("\n"),
    },
    photos("emanuel", ["Corner of the building"]),
  ),
  sample(
    "executive-motorcoach-storage",
    {
      type: "storage",
      deal: "lease",
      address: "Rangeline Road and Rabbit Creek Drive",
      buildingSf: "37500",
      approximate: false,
      rateUnit: "month",
      highlights: [
        "Executive Motorcoach Storage, 49 units for boats and RVs",
        "2 miles south of I-10",
        "Units 15' wide by 50' long",
        "Automatic 14' high doors",
        "Climate-controlled",
        "Keypad-controlled electronic gate",
        "Sprinkled for fire protection",
      ].join("\n"),
    },
    photos("motorcoach", ["Gate and units"]),
  ),
];

export const emptyFacts: ListingFacts = { ...blank, approximate: false };
