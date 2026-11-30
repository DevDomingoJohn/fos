export default function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-ink/[0.07] ${className}`} />
}

export function DishCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <Skeleton className="mt-4 h-5 w-2/3" />
      <Skeleton className="mt-2 h-3.5 w-full" />
      <Skeleton className="mt-1.5 h-3.5 w-4/5" />
      <Skeleton className="mt-4 h-3 w-1/3" />
    </div>
  )
}
