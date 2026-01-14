import { useParams } from 'react-router-dom';

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="text-muted-foreground">Viewing profile: {id}</p>
    </div>
  );
}

export default ProfilePage;
