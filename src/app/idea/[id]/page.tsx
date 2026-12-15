import { notFound } from "next/navigation";
import { IdeaView } from "@/components/idea-view";
import { findIdea, ideas } from "@/lib/sample-data";

export function generateStaticParams() {
  return ideas.map((i) => ({ id: i.id }));
}

export default async function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const idea = findIdea(id);
  if (!idea) notFound();
  return <IdeaView idea={idea} index={ideas.indexOf(idea)} />;
}
