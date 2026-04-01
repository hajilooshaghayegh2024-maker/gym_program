export const SkeletonCard = () => {
  return <div className="skeleton h-24 w-full rounded-2xl mb-4"></div>
};

export const SkeletonList = ({ count = 3 }: { count?: number }) => {
  return (
    <div>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
};
