import StudyWorkspace from '@/components/StudyWorkspace';

export const metadata = {
  title: 'Ruang Belajar — StudyBuddy AI',
};

export default async function BelajarPage({ searchParams }) {
  const params = await searchParams;
  const sampleId = typeof params?.contoh === 'string' ? params.contoh : '';

  return <StudyWorkspace key={sampleId || 'blank'} initialSampleId={sampleId} />;
}
