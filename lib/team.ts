export interface IAvatar {
  skin?: string;
  hair?: "short" | "afro" | "bun" | "curls" | "long" | "cap" | "bald";
  hairColor?: string;
  shirt?: string;
  glasses?: boolean;
}

export interface ITeamMember {
  name: string;
  role: string;
  about?: string;
  skills?: string[];
  photo?: string;
  avatar?: IAvatar;
  link?: { label: string; href: string };
}

/** The people shown on /team. Add a member here and the page picks them up. */
export const TEAM: ITeamMember[] = [
  {
    name: "Michael Perry Nii Dromo Tettey",
    role: "Systems Engineer",
    about: "Designs the distributed systems behind Shikaly, from data structures to the offline sync that keeps tills selling. A software engineer and Computer Science graduate of the University of Ghana.",
    skills: ["Systems engineering", "System design", "Distributed systems", "Data structures", "Software engineering"],
    link: { label: "theniidromo.me", href: "https://theniidromo.me" },
    photo: "/team/michael-perry.png",
    avatar: { skin: "#8d5524", hair: "short", hairColor: "#14110f", shirt: "#0f5132" },
  },
];
