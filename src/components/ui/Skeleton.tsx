type Props = { className?: string };

export default function Skeleton({ className = "" }: Props) {
  return <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-white/[0.06] ${className}`} />;
}
