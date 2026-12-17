import ExamInterface from "@/components/innovation/ExamInterface";

type ExamPageProps = {
  params: Promise<{
    attemptId: string;
  }>;
};

export default async function ExamPage({ params }: ExamPageProps) {
  const { attemptId } = await params;

  return <ExamInterface attemptId={attemptId} />;
}
