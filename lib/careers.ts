export interface ICareerTrack {
  slug: "marketing" | "hr" | "influencers";
  title: string;
  short: string;
  headline: string;
  intro: string;
  scene: "marketing" | "hr" | "creators";
  tone: "ember" | "green" | "mint";
  doing: { title: string; body: string }[];
  lookingFor: string[];
  interest: string;
  heading: string;
  applyIntro: string;
}

export const CAREER_TRACKS: ICareerTrack[] = [
  {
    slug: "marketing",
    title: "Marketing",
    short: "Help shop owners across Ghana find Shikaly.",
    headline: "Help shops find Shikaly.",
    intro: "Tell the story of a till that keeps selling without internet, in words shop owners trust.",
    scene: "marketing",
    tone: "ember",
    doing: [
      { title: "Tell the story", body: "Write and shape the words, pictures and short videos that explain Shikaly to a pharmacist, a boutique owner or a market seller." },
      { title: "Run campaigns", body: "Plan and run campaigns across the channels shop owners actually use, then learn from what works." },
      { title: "Grow the community", body: "Be present where shop owners talk, answer their questions and bring what you hear back to the product team." },
      { title: "Build partnerships", body: "Work with associations, suppliers and creators who already serve the shops we want to help." },
    ],
    lookingFor: [
      "You write clearly and keep it simple.",
      "You understand how shops in Ghana sell and get paid.",
      "You like trying something, measuring it and improving it.",
      "You are comfortable on camera, on WhatsApp and in a shop.",
    ],
    interest: "Marketing",
    heading: "Apply for marketing",
    applyIntro: "Tell us what you have made or grown, and share a link if you can. We reply to every message.",
  },
  {
    slug: "hr",
    title: "People and HR",
    short: "Help us hire well and look after the team.",
    headline: "Look after the people.",
    intro: "A small team does its best work when it is hired carefully, onboarded warmly and treated fairly.",
    scene: "hr",
    tone: "green",
    doing: [
      { title: "Hire well", body: "Write clear role descriptions, run fair interviews and make sure every candidate hears back." },
      { title: "Welcome people", body: "Make a new teammate's first weeks clear and friendly, so they can start contributing quickly." },
      { title: "Keep it fair", body: "Shape simple, honest policies for pay, leave and conduct, and apply them consistently." },
      { title: "Grow the team", body: "Support learning, feedback and the culture that keeps good people with us." },
    ],
    lookingFor: [
      "You communicate with care, clearly and kindly.",
      "You can keep records tidy and confidential.",
      "You understand Ghanaian employment practice, or want to learn it properly.",
      "You enjoy helping a small team work well together.",
    ],
    interest: "People and HR",
    heading: "Apply for people and HR",
    applyIntro: "Tell us about the teams you have supported and what you would improve. We reply to every message.",
  },
  {
    slug: "influencers",
    title: "Influencers and creators",
    short: "Show your audience what a better till looks like.",
    headline: "Show shops a better till.",
    intro: "If your audience runs or dreams of running a shop, we would love to work with you.",
    scene: "creators",
    tone: "mint",
    doing: [
      { title: "Show it working", body: "Try Shikaly in a real shop and show your audience how it sells, takes MoMo and counts stock." },
      { title: "Share honest views", body: "Tell your followers what you like and what could be better. We would rather have an honest review than a polished one." },
      { title: "Teach small sellers", body: "Make short, useful content on stock, payments and selling that shop owners can use the same day." },
      { title: "Work with us", body: "Tell us what you have in mind and we will agree how we work together before anything is published." },
    ],
    lookingFor: [
      "Your audience includes shop owners, traders or people starting a business.",
      "You make content in your own voice and are open about partnerships.",
      "You care about being accurate and useful, not only loud.",
      "You are based in Ghana, or speak to people there.",
    ],
    interest: "Influencer or creator partnership",
    heading: "Tell us about your audience",
    applyIntro: "Share your channels, who follows you and what you would like to make. We will talk through terms with you before anything starts.",
  },
];

export function getCareerTrack(slug: string): ICareerTrack | undefined {
  return CAREER_TRACKS.find((track) => track.slug === slug);
}
