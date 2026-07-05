import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
const resumeAsset = { url: "/my_resume.pdf" };

// -------- Fallback data (used when DB empty) --------
export const fallbackProfile = {
  id: "fallback",
  full_name: "Kuruba Veera Manikanta",
  headline: "AI/ML Engineer · Cloud & Frontend Engineer · DSA",
  bio: "Passionate Computer Science student focused on building scalable web applications, solving real-world problems, and continuously learning modern technologies.",
  location: "India",
  email: "veeramanikanta@example.com",
  phone: null as string | null,
  avatar_url: null as string | null,
  resume_url: resumeAsset.url,
  linkedin_url: "https://www.linkedin.com/in/kuruba-veera-manikanta-399973364/",
  github_url: "https://github.com/kurubaveeramanikanta18/",
  leetcode_url: null,
  hackerrank_url: null,
  codechef_url: null,
  portfolio_url: null,
};

export const fallbackSkills = [
  { id: "1", name: "Java", category: "Programming Languages", level: 85, icon_url: null, sort_order: 0 },
  { id: "2", name: "Python", category: "Programming Languages", level: 85, icon_url: null, sort_order: 1 },
  { id: "3", name: "C", category: "Programming Languages", level: 75, icon_url: null, sort_order: 2 },
  { id: "4", name: "HTML", category: "Web Development", level: 88, icon_url: null, sort_order: 3 },
  { id: "5", name: "CSS", category: "Web Development", level: 50, icon_url: null, sort_order: 4 },
  { id: "6", name: "JavaScript", category: "Web Development", level: 75, icon_url: null, sort_order: 5 },
  { id: "7", name: "NumPy", category: "Libraries & Tools", level: 80, icon_url: null, sort_order: 6 },
  { id: "8", name: "Pandas", category: "Libraries & Tools", level: 85, icon_url: null, sort_order: 7 },
  { id: "9", name: "Git", category: "Libraries & Tools", level: 85, icon_url: null, sort_order: 8 },
  { id: "10", name: "Microsoft Azure", category: "Cloud & Concepts", level: 70, icon_url: null, sort_order: 9 },
  { id: "11", name: "DSA", category: "Cloud & Concepts", level: 80, icon_url: null, sort_order: 10 },
];

export const fallbackProjects = [
  { id: "1", title: "Employee Data Analysis using Python & Pandas", description: "Analyzed employee datasets using Python, NumPy, and Pandas. Performed data cleaning, preprocessing, statistical analysis, and generated insights.", tech: ["Python", "NumPy", "Pandas"], category: "Data", image_url: null, github_url: "#", live_url: "#", featured: true, screenshots: [], sort_order: 0 },
  { id: "2", title: "Frontend Web Project", description: "A responsive modern frontend website built using HTML, CSS, and JavaScript with attractive UI.", tech: ["HTML", "CSS", "JavaScript"], category: "Web", image_url: null, github_url: "#", live_url: "#", featured: false, screenshots: [], sort_order: 1 },
];

export const fallbackCerts = [
  { id: "1", title: "Microsoft Azure Fundamentals", issuer: "Microsoft", year: "2025", credential_id: null, credential_url: null, image_url: null, issue_date: null, sort_order: 0 },
  { id: "2", title: "AWS Cloud Foundations", issuer: "Amazon Web Services", year: "2025", credential_id: null, credential_url: null, image_url: null, issue_date: null, sort_order: 1 },
  { id: "3", title: "Python for Data Science", issuer: "Coursera", year: "2024", credential_id: null, credential_url: null, image_url: null, issue_date: null, sort_order: 2 },
  { id: "4", title: "Java Programming", issuer: "NPTEL", year: "2024", credential_id: null, credential_url: null, image_url: null, issue_date: null, sort_order: 3 },
];

export const fallbackEducation = [
  { id: "1", degree: "B.Tech — Computer Science Engineering", institution: "Engineering College, India", period: "2023 — 2027", description: "Studying DSA, OOP, DBMS, Operating Systems, Computer Networks, and exploring web, cloud, and AI.", sort_order: 0 },
  { id: "2", degree: "Intermediate (12th) — MPC", institution: "Junior College, India", period: "2021 — 2023", description: "Built strong analytical and mathematical foundations.", sort_order: 1 },
];

// -------- Hooks --------
function useTable<T>(table: string, fallback: T[], order = "sort_order") {
  return useQuery({
    queryKey: [table],
    queryFn: async () => {
      const { data, error } = await supabase.from(table as any).select("*").order(order, { ascending: true });
      if (error || !data || data.length === 0) return fallback;
      return data as T[];
    },
  });
}

export const useProfile = () =>
  useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data } = await supabase.from("profile").select("*").limit(1).maybeSingle();
      return (data as any) ?? fallbackProfile;
    },
  });

export const useSkills = () => useTable<typeof fallbackSkills[number]>("skills", fallbackSkills);
export const useProjects = () => useTable<typeof fallbackProjects[number]>("projects", fallbackProjects);
export const useCerts = () => useTable<typeof fallbackCerts[number]>("certifications", fallbackCerts);
export const useEducation = () => useTable<typeof fallbackEducation[number]>("education", fallbackEducation);
export const useExperience = () =>
  useQuery({
    queryKey: ["experience"],
    queryFn: async () => {
      const { data } = await supabase.from("experience").select("*").order("sort_order", { ascending: true });
      return data ?? [];
    },
  });

export const useSettings = () =>
  useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await supabase.from("settings").select("*").limit(1).maybeSingle();
      return data;
    },
  });
