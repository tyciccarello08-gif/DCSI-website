import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { CITIES } from "@/lib/constants";

/**
 * The hand-written part of each town page, from content/towns/<slug>.md.
 * Server-only: reads the filesystem at build time.
 *
 * Every town needs facts that are true there and not next door: who answers an
 * alarm, how old the houses are, what floods, what an association allows. Never
 * copy one file to another with the name changed. Google treats that as doorway
 * pages, and `npm run check:guides` fails when two towns read alike.
 */

/** Everything a town page may cite. Keys are used in the Markdown front matter. */
const SOURCES = {
  census: {
    name: "U.S. Census Bureau, ACS 2018–2022 estimates, by census tracts centered in these ZIP codes",
    url: "https://www.census.gov/programs-surveys/acs",
  },
  hcfl: {
    name: "Hillsborough County codes",
    url: "https://hcfl.gov/residents/property-owners-and-renters/code-violations/codes-we-enforce",
  },
  laker: {
    name: "The Laker/Lutz News on Pasco's alarm ordinance (2016)",
    url: "https://lakerlutznews.com/pasco-adopts-fines-for-false-alarms/",
  },
  tampaFalse: {
    name: "City of Tampa False Alarm Program",
    url: "https://www.tampa.gov/police/programs/false-alarm-program",
  },
  tampaWatch: {
    name: "Tampa Police vacation watch",
    url: "https://www.tampa.gov/service/police-vacation-watch-request",
  },
  arc: {
    name: "City of Tampa historic review submission requirements (2026)",
    url: "https://www.tampa.gov/sites/default/files/document/2026/00-arc-blc-appl-submission-2026-03.pdf",
  },
  westchase: {
    name: "Westchase Residential Guidelines, August 13, 2025",
    url: "https://westchasewca.com/wp-content/uploads/2025/10/Westchase-Residential-Guidelines-as-of-08.13.2025.pdf",
  },
  sharp: { name: "Pinellas Sheriff SHARP", url: "https://pinellassheriff.gov/SHARP" },
  pcsoAreas: {
    name: "Pinellas Sheriff service areas",
    url: "https://pinellassheriff.gov/service-areas",
  },
  pcsoWatch: {
    name: "Pinellas Sheriff vacation house checks",
    url: "https://pinellassheriff.gov/vacation-house-checks",
  },
  clwFees: {
    name: "Clearwater false alarm fees",
    url: "https://clearwaterfl.citysupport.org/false-alarm-fees",
  },
  tarponCode: {
    name: "Tarpon Springs heritage preservation code (third-party copy)",
    url: "https://www.zoneomics.com/code/tarpon-springs-FL/chapter_7",
  },
  zhills: {
    name: "Zephyrhills Resolution 852-25 fee schedule",
    url: "https://archives.ci.zephyrhills.fl.us/WebLink/0/edoc/270493/Resolution%20No.%20852-25%20Amended%20City%20Permit%20and%20Safety%20Fee%20Schedule.pdf",
  },
  bvilleNews: {
    name: "Bay News 9 on Brooksville's patrol agreement, December 2026",
    url: "https://baynews9.com/fl/tampa/news/2026/12/08/brooksville-ends-dedicated-sheriffs-patrol-agreement",
  },
  ocalaHistoric: {
    name: "City of Ocala historic preservation",
    url: "https://ocalafl.gov/government/city-departments-a-h/growth-management/development/historic-preservation",
  },
  lakelandFire: {
    name: "Lakeland Fire Department false alarms",
    url: "https://www.lakelandgov.net/departments/lakeland-fire-department/prevention/false-fire-alarms/",
  },
  lakelandDesign: {
    name: "Lakeland historic design review",
    url: "https://lakelandgov.net/departments/community-economic-development/historic-preservation/design-review/",
  },
  whAlarm: {
    name: "City of Winter Haven security alarms",
    url: "https://mywinterhaven.com/255/Security-Alarms",
  },
  manatee: {
    name: "Manatee County Sheriff False Alarm Reduction Unit",
    url: "https://manateeso.azurewebsites.net/Bureaus/FalseAlarmReductionUnit.aspx",
  },
  srqPd: {
    name: "Sarasota Police false alarm reduction",
    url: "https://www.sarasotapd.org/virtual-front-desk/additional-services/false-alarm-reduction",
  },
  srqSheriff: {
    name: "Sarasota County Sheriff alarm forms",
    url: "https://sarasotasheriff.org/programs_and_amp_services/crime_prevention/alarm_forms.php",
  },
  sccPatrol: {
    name: "Osprey Observer on the Sun City Center Security Patrol (2023)",
    url: "https://ospreyobserver.com/2023/07/the-sun-city-center-security-patrol-is-the-eyes-and-ears-of-area-residents",
  },
  nwsHelene: {
    name: "National Weather Service, Hurricane Helene impact report",
    url: "https://www.weather.gov/media/tbw/TropicalEventSummary/PSHTBW_2024AL09_Helene_ImpactNarratives.pdf",
  },
  wusfTnc: {
    name: "WUSF on Helene flooding in Town 'n' Country",
    url: "https://wusf.org/weather/2024-09-28/hurricane-helene-brought-historic-flooding-to-the-hispanic-neighborhood-of-town-n-country",
  },
  foxDavis: {
    name: "Fox 13 on Davis Islands after Helene",
    url: "https://www.fox13news.com/news/dozens-rescued-davis-island-during-hurricane-helene",
  },
  foxPasco: {
    name: "Fox 13 on Pasco flooding after Helene",
    url: "https://fox13news.com/news/hurricane-helene-floods-thousands-pasco-homes-makes-idalia-look-like-inconvenience",
  },
  alafia: {
    name: "Tampa Bay 28 on the Alafia River's record crest forecast",
    url: "https://www.tampabay28.com/news/local-news/alafia-river-reaches-record-flood-stage-dozens-rescued",
  },
} as const;

export interface Town {
  subtitle: string;
  faqs: { q: string; a: string }[];
  /** Slugs of the closest towns with a page. */
  nearby: string[];
  sources: { name: string; url: string }[];
  body: string;
}

const DIR = path.join(process.cwd(), "content", "towns");

export const TOWNS: Record<string, Town> = Object.fromEntries(
  CITIES.map(({ slug }) => {
    const { data, content } = matter(fs.readFileSync(path.join(DIR, `${slug}.md`), "utf8"));
    for (const key of ["subtitle", "faqs", "nearby", "sources"]) {
      if (!data[key]?.length) throw new Error(`content/towns/${slug}.md is missing "${key}"`);
    }
    const sources = data.sources.map((key: string) => {
      const source = SOURCES[key as keyof typeof SOURCES];
      if (!source) throw new Error(`content/towns/${slug}.md cites unknown source "${key}"`);
      return source;
    });
    return [slug, { ...data, sources, body: content } as Town];
  })
);
