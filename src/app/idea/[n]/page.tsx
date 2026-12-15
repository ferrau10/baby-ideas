import { notFound } from "next/navigation";
import { IdeaScreen } from "@/components/Idea";

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const position = Number(n);
  if (!Number.isInteger(position) || position < 0 || position > 50) notFound();
  return <IdeaScreen position={position} />;
}
