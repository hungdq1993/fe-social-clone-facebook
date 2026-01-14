import { useSearchParams } from 'react-router-dom';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <h1 className="text-2xl font-bold">Search Results</h1>
      <p className="text-muted-foreground">
        {query ? `Searching for: "${query}"` : 'Enter a search query'}
      </p>
    </div>
  );
}

export default SearchPage;
