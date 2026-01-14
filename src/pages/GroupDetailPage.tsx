import { useParams } from 'react-router-dom';

export function GroupDetailPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <h1 className="text-2xl font-bold">Group Detail</h1>
      <p className="text-muted-foreground">Viewing group: {id}</p>
    </div>
  );
}

export default GroupDetailPage;
