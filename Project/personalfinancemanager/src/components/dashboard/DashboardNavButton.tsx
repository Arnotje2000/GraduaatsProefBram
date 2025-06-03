'use client';

import { Button } from '@/components/ui/button';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Link from 'next/link';

export default function DashboardNavButton({ href, title }: { href: string, title: string }) {
  return (
    <Button className="bg-[var(--color-1)] hover:bg-[var(--color-2)] text-white rounded-full h-10 w-10" asChild>
      <Link href={href} title={title}>
        <ArrowForwardIcon />
      </Link>
    </Button>
  );
} 