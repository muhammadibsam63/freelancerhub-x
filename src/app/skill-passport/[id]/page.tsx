import { PassportView } from "@/components/skill-passport/PassportView";

export const metadata = { title: "Skill Passport" };

export default async function PublicPassportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PassportView userId={id} />;
}
